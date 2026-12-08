import {
    Alert,
    Badge,
    Button,
    Center,
    Loader,
    Modal,
    Paper,
    Select,
    Stack,
    Text,
    TextInput,
    Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconAlertCircle, IconCheck, IconRefresh } from '@tabler/icons-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useState } from 'react';

import { InvoiceSummary } from '@/components/InvoiceSummary';
import { queryKeys } from '@/queries/keys';
import { useManagerBookings, useManagerMechanics } from '@/queries/useManagerBookings';
import { billingService } from '@/services/billingService';
import { bookingService } from '@/services/bookingService';
import type { BookingStatus, ManagerBooking } from '@/types/booking';
import type { Invoice } from '@/types/invoice';
import {
    bookingStatusLabel,
    formatBookingDateTime,
    formatBookingSlotRange,
} from '@/utils/bookingFormat';
import { formatInvoiceAmount } from '@/utils/invoiceFormat';
import { formatServiceDuration, formatServicePrice } from '@/utils/serviceFormat';

import styles from './ManagerBookingsPage.module.css';

const STATUS_FILTER_OPTIONS = [
    { value: '', label: 'Все статусы' },
    { value: 'pending', label: bookingStatusLabel('pending') },
    { value: 'confirmed', label: bookingStatusLabel('confirmed') },
    { value: 'cancelled', label: bookingStatusLabel('cancelled') },
];

function statusColor(status: BookingStatus): string {
    switch (status) {
        case 'confirmed':
            return 'mist';
        case 'cancelled':
            return 'gray';
        case 'pending':
        default:
            return 'clay';
    }
}

function participantLabel(name: string | null, email: string): string {
    const trimmed = name?.trim();
    return trimmed ? `${trimmed} (${email})` : email;
}

function axiosDetail(err: unknown): string | null {
    if (!axios.isAxiosError(err)) {
        return null;
    }
    const detail = err.response?.data?.detail;
    return typeof detail === 'string' ? detail : null;
}

function ManagerBookingCard({
    booking,
    mechanicOptions,
    busy,
    markPaidBusy,
    onConfirm,
    onAssign,
    onMarkPaid,
}: {
    booking: ManagerBooking;
    mechanicOptions: { value: string; label: string }[];
    busy: boolean;
    markPaidBusy: boolean;
    onConfirm: (booking: ManagerBooking) => void;
    onAssign: (booking: ManagerBooking, mechanicId: string) => void;
    onMarkPaid: (invoice: Invoice) => void;
}) {
    const canAssign = booking.status === 'pending' || booking.status === 'confirmed';
    const canConfirm = booking.status === 'pending';

    return (
        <Paper className={styles.bookingCard} p="lg" radius="lg">
            <Stack gap="sm">
                <div>
                    <Text fw={600}>{booking.service.name}</Text>
                    <Text className={styles.meta}>
                        {formatServicePrice(booking.service.price)} ·{' '}
                        {formatServiceDuration(booking.service.duration_minutes)}
                    </Text>
                </div>
                <Text size="sm">
                    Клиент: {participantLabel(booking.client.name, booking.client.email)}
                </Text>
                <Text size="sm">
                    {booking.vehicle.make} {booking.vehicle.model} · {booking.vehicle.plate}
                </Text>
                <Text size="sm">{formatBookingDateTime(booking.starts_at)}</Text>
                <Text size="sm" c="dimmed">
                    Интервал: {formatBookingSlotRange(booking.starts_at, booking.ends_at)}
                </Text>
                <Text size="sm">
                    Механик:{' '}
                    {booking.mechanic
                        ? participantLabel(booking.mechanic.name, booking.mechanic.email)
                        : 'не назначен'}
                </Text>
                <Badge color={statusColor(booking.status)} variant="light" w="fit-content">
                    {bookingStatusLabel(booking.status)}
                </Badge>

                <InvoiceSummary
                    invoice={booking.invoice}
                    onMarkPaid={onMarkPaid}
                    markPaidBusy={markPaidBusy}
                />

                {canConfirm || canAssign ? (
                    <div className={styles.actions}>
                        {canConfirm ? (
                            <Button
                                color="mist"
                                leftSection={<IconCheck size={16} />}
                                loading={busy}
                                disabled={busy}
                                onClick={() => onConfirm(booking)}
                            >
                                Подтвердить
                            </Button>
                        ) : null}
                        {canAssign ? (
                            <Select
                                className={styles.mechanicSelect}
                                label="Механик"
                                placeholder={
                                    mechanicOptions.length > 0
                                        ? 'Выберите механика'
                                        : 'Нет механиков'
                                }
                                data={mechanicOptions}
                                value={booking.mechanic?.id ?? null}
                                onChange={(value) => {
                                    if (value && value !== booking.mechanic?.id) {
                                        onAssign(booking, value);
                                    }
                                }}
                                disabled={busy || mechanicOptions.length === 0}
                                searchable
                                clearable={false}
                            />
                        ) : null}
                    </div>
                ) : null}
            </Stack>
        </Paper>
    );
}

export function ManagerBookingsPage() {
    const queryClient = useQueryClient();
    const [date, setDate] = useState('');
    const [status, setStatus] = useState<BookingStatus | ''>('');
    const [actionError, setActionError] = useState<string | null>(null);
    const [busyBookingId, setBusyBookingId] = useState<string | null>(null);
    const [pendingPaid, setPendingPaid] = useState<Invoice | null>(null);
    const [markPaidError, setMarkPaidError] = useState<string | null>(null);

    const bookingsQuery = useManagerBookings(date, status);
    const mechanicsQuery = useManagerMechanics();

    const invalidateLists = async () => {
        await Promise.all([
            queryClient.invalidateQueries({ queryKey: ['manager', 'bookings'] }),
            queryClient.invalidateQueries({ queryKey: queryKeys.myBookings }),
            queryClient.invalidateQueries({ queryKey: queryKeys.myInvoices }),
        ]);
    };

    const confirmMutation = useMutation({
        mutationFn: (bookingId: string) => bookingService.confirmManagerBooking(bookingId),
        onMutate: (bookingId) => {
            setBusyBookingId(bookingId);
            setActionError(null);
        },
        onSuccess: async () => {
            await invalidateLists();
            notifications.show({
                color: 'mist',
                title: 'Запись подтверждена',
                message: 'Статус обновлен',
                icon: <IconCheck size={16} />,
            });
        },
        onError: (err) => {
            if (axios.isAxiosError(err) && err.response?.status === 409) {
                setActionError(
                    axiosDetail(err) === 'Only pending bookings can be confirmed'
                        ? 'Подтвердить можно только запись в статусе «Ожидает подтверждения».'
                        : 'Не удалось подтвердить запись.',
                );
                void bookingsQuery.refetch();
                return;
            }
            if (axios.isAxiosError(err) && err.response?.status === 404) {
                setActionError('Запись не найдена.');
                return;
            }
            if (axios.isAxiosError(err) && err.response?.status === 403) {
                setActionError('Действие доступно только менеджеру.');
                return;
            }
            setActionError('Не удалось подтвердить запись. Попробуйте позже.');
        },
        onSettled: () => {
            setBusyBookingId(null);
        },
    });

    const assignMutation = useMutation({
        mutationFn: ({ bookingId, mechanicId }: { bookingId: string; mechanicId: string }) =>
            bookingService.assignManagerMechanic(bookingId, mechanicId),
        onMutate: ({ bookingId }) => {
            setBusyBookingId(bookingId);
            setActionError(null);
        },
        onSuccess: async () => {
            await invalidateLists();
            notifications.show({
                color: 'mist',
                title: 'Механик назначен',
                message: 'Назначение сохранено',
                icon: <IconCheck size={16} />,
            });
        },
        onError: (err) => {
            if (axios.isAxiosError(err) && err.response?.status === 409) {
                const detail = axiosDetail(err);
                if (detail === 'Mechanic already has an overlapping booking') {
                    setActionError(
                        'У механика уже есть пересекающаяся запись. Прежнее назначение сохранено.',
                    );
                } else if (detail === 'Only pending or confirmed bookings can be assigned') {
                    setActionError('Назначить механика можно только для pending или confirmed.');
                } else {
                    setActionError('Конфликт назначения. Прежнее значение сохранено.');
                }
                void bookingsQuery.refetch();
                return;
            }
            if (axios.isAxiosError(err) && err.response?.status === 404) {
                setActionError('Запись или механик не найдены.');
                return;
            }
            if (axios.isAxiosError(err) && err.response?.status === 403) {
                setActionError('Действие доступно только менеджеру.');
                return;
            }
            setActionError('Не удалось назначить механика. Попробуйте позже.');
        },
        onSettled: () => {
            setBusyBookingId(null);
        },
    });

    const markPaidMutation = useMutation({
        mutationFn: (invoiceId: string) => billingService.markInvoicePaid(invoiceId),
        onSuccess: async () => {
            await invalidateLists();
            setPendingPaid(null);
            setMarkPaidError(null);
            notifications.show({
                color: 'mist',
                title: 'Счет оплачен',
                message: 'Статус обновлен',
                icon: <IconCheck size={16} />,
            });
        },
        onError: (err) => {
            if (axios.isAxiosError(err) && err.response?.status === 409) {
                setMarkPaidError(
                    axiosDetail(err) ?? 'Счет уже оплачен или его нельзя отметить.',
                );
                void bookingsQuery.refetch();
                return;
            }
            if (axios.isAxiosError(err) && err.response?.status === 404) {
                setMarkPaidError('Счет не найден.');
                return;
            }
            if (axios.isAxiosError(err) && err.response?.status === 403) {
                setMarkPaidError('Действие доступно только менеджеру.');
                return;
            }
            setMarkPaidError('Не удалось отметить оплату. Попробуйте позже.');
        },
    });

    const closeMarkPaidDialog = () => {
        if (markPaidMutation.isPending) {
            return;
        }
        setPendingPaid(null);
        setMarkPaidError(null);
    };

    const confirmMarkPaid = () => {
        if (!pendingPaid || markPaidMutation.isPending) {
            return;
        }
        markPaidMutation.mutate(pendingPaid.id);
    };

    const mechanicOptions =
        mechanicsQuery.data?.map((mechanic) => ({
            value: mechanic.id,
            label: participantLabel(mechanic.name, mechanic.email),
        })) ?? [];

    const busy = confirmMutation.isPending || assignMutation.isPending;

    return (
        <div className={styles.page}>
            <Stack className={styles.layout} gap="lg">
                <div>
                    <Title order={2}>Записи</Title>
                    <Text c="dimmed" size="sm" mt={4}>
                        Подтверждение и назначение механика.
                    </Text>
                </div>

                <div className={styles.filters}>
                    <TextInput
                        type="date"
                        label="Дата начала"
                        description="По времени СТО, необязательно"
                        value={date}
                        onChange={(event) => {
                            setDate(event.currentTarget.value);
                            setActionError(null);
                        }}
                    />
                    <Select
                        label="Статус"
                        data={STATUS_FILTER_OPTIONS}
                        value={status}
                        onChange={(value) => {
                            setStatus((value as BookingStatus | '') ?? '');
                            setActionError(null);
                        }}
                        clearable={false}
                    />
                    {date ? (
                        <Button
                            variant="light"
                            color="mist"
                            onClick={() => {
                                setDate('');
                                setActionError(null);
                            }}
                        >
                            Сбросить дату
                        </Button>
                    ) : null}
                </div>

                {mechanicsQuery.isError ? (
                    <Alert color="yellow" variant="light" icon={<IconAlertCircle size={16} />}>
                        Не удалось загрузить список механиков. Назначение временно недоступно.
                    </Alert>
                ) : null}

                {actionError ? (
                    <Alert color="red" variant="light" icon={<IconAlertCircle size={16} />}>
                        {actionError}
                    </Alert>
                ) : null}

                {bookingsQuery.isLoading ? (
                    <Center py="xl">
                        <Loader color="mist" />
                    </Center>
                ) : null}

                {bookingsQuery.isError ? (
                    <Stack gap="sm">
                        <Alert color="yellow" variant="light" icon={<IconAlertCircle size={16} />}>
                            Не удалось загрузить записи.
                        </Alert>
                        <Button
                            variant="light"
                            color="mist"
                            leftSection={<IconRefresh size={16} />}
                            onClick={() => {
                                void bookingsQuery.refetch();
                            }}
                            w={{ base: '100%', xs: 'auto' }}
                        >
                            Повторить
                        </Button>
                    </Stack>
                ) : null}

                {!bookingsQuery.isLoading &&
                !bookingsQuery.isError &&
                (bookingsQuery.data?.length ?? 0) === 0 ? (
                    <Text c="dimmed" size="sm">
                        Записей по выбранным фильтрам нет.
                    </Text>
                ) : null}

                {bookingsQuery.data && bookingsQuery.data.length > 0 ? (
                    <Stack gap="md">
                        {bookingsQuery.data.map((booking) => (
                            <ManagerBookingCard
                                key={`${booking.id}-${booking.status}-${booking.mechanic?.id ?? 'none'}-${booking.invoice?.status ?? 'no-invoice'}`}
                                booking={booking}
                                mechanicOptions={mechanicOptions}
                                busy={busy && busyBookingId === booking.id}
                                markPaidBusy={
                                    markPaidMutation.isPending &&
                                    pendingPaid?.id === booking.invoice?.id
                                }
                                onConfirm={(item) => {
                                    if (busy) {
                                        return;
                                    }
                                    confirmMutation.mutate(item.id);
                                }}
                                onAssign={(item, mechanicId) => {
                                    if (busy) {
                                        return;
                                    }
                                    if (item.mechanic?.id === mechanicId) {
                                        return;
                                    }
                                    assignMutation.mutate({
                                        bookingId: item.id,
                                        mechanicId,
                                    });
                                }}
                                onMarkPaid={(invoice) => {
                                    if (markPaidMutation.isPending) {
                                        return;
                                    }
                                    setMarkPaidError(null);
                                    setPendingPaid(invoice);
                                }}
                            />
                        ))}
                    </Stack>
                ) : null}
            </Stack>

            <Modal
                opened={pendingPaid !== null}
                onClose={closeMarkPaidDialog}
                title="Отметить счет оплаченным?"
                centered
            >
                {pendingPaid ? (
                    <Stack gap="md">
                        <Text size="sm">{pendingPaid.service_name}</Text>
                        <Text size="sm">{formatInvoiceAmount(pendingPaid.amount)}</Text>
                        <Text size="sm" c="dimmed">
                            Данные карты не запрашиваются. Сумма и состав счета не изменятся.
                        </Text>

                        {markPaidError ? (
                            <Alert color="red" variant="light" icon={<IconAlertCircle size={16} />}>
                                {markPaidError}
                            </Alert>
                        ) : null}

                        <div className={styles.actions}>
                            <Button
                                variant="default"
                                onClick={closeMarkPaidDialog}
                                disabled={markPaidMutation.isPending}
                            >
                                Назад
                            </Button>
                            <Button
                                color="mist"
                                loading={markPaidMutation.isPending}
                                onClick={confirmMarkPaid}
                            >
                                Оплачено
                            </Button>
                        </div>
                    </Stack>
                ) : null}
            </Modal>
        </div>
    );
}
