import {
    Alert,
    Anchor,
    Badge,
    Button,
    Center,
    Loader,
    Modal,
    Paper,
    Stack,
    Text,
    Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconAlertCircle, IconCalendarEvent, IconRefresh } from '@tabler/icons-react';
import axios from 'axios';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import { useCancelBooking } from '@/queries/useCancelBooking';
import { useMyBookings } from '@/queries/useMyBookings';
import type { Booking } from '@/types/booking';
import { bookingStatusLabel, canCancelBooking, formatBookingDateTime } from '@/utils/bookingFormat';
import { formatServiceDuration, formatServicePrice } from '@/utils/serviceFormat';

import styles from './MyBookingsPage.module.css';

function statusColor(status: Booking['status']): string {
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

function BookingRow({
    booking,
    onCancel,
}: {
    booking: Booking;
    onCancel: (booking: Booking) => void;
}) {
    const showCancel = canCancelBooking(booking);

    return (
        <Paper className={styles.bookingCard} p="lg" radius="lg">
            <Stack gap="xs">
                <div>
                    <Text fw={600}>{booking.service.name}</Text>
                    <Text className={styles.bookingMeta}>
                        {formatServicePrice(booking.service.price)} ·{' '}
                        {formatServiceDuration(booking.service.duration_minutes)}
                    </Text>
                </div>
                <Text size="sm">
                    {booking.vehicle.make} {booking.vehicle.model} · {booking.vehicle.plate}
                </Text>
                <Text size="sm">{formatBookingDateTime(booking.starts_at)}</Text>
                <Badge color={statusColor(booking.status)} variant="light" w="fit-content">
                    {bookingStatusLabel(booking.status)}
                </Badge>
                {showCancel ? (
                    <div className={styles.actions}>
                        <Button
                            variant="light"
                            color="red"
                            size="compact-sm"
                            onClick={() => onCancel(booking)}
                        >
                            Отменить
                        </Button>
                    </div>
                ) : null}
            </Stack>
        </Paper>
    );
}

export function MyBookingsPage() {
    const bookingsQuery = useMyBookings();
    const cancelMutation = useCancelBooking();
    const [pendingCancel, setPendingCancel] = useState<Booking | null>(null);
    const [cancelError, setCancelError] = useState<string | null>(null);

    const closeCancelDialog = () => {
        if (cancelMutation.isPending) {
            return;
        }
        setPendingCancel(null);
        setCancelError(null);
    };

    const confirmCancel = () => {
        if (!pendingCancel || cancelMutation.isPending) {
            return;
        }
        setCancelError(null);
        cancelMutation.mutate(pendingCancel.id, {
            onSuccess: () => {
                setPendingCancel(null);
                notifications.show({
                    color: 'mist',
                    title: 'Запись отменена',
                    message: 'Время снова доступно при выборе слота.',
                });
            },
            onError: (err) => {
                if (axios.isAxiosError(err) && err.response?.status === 409) {
                    setCancelError('Запись уже началась, отменить ее нельзя.');
                    void bookingsQuery.refetch();
                    return;
                }
                if (axios.isAxiosError(err) && err.response?.status === 404) {
                    setCancelError('Запись не найдена. Обновите список.');
                    void bookingsQuery.refetch();
                    return;
                }
                setCancelError('Не удалось отменить запись. Попробуйте позже.');
            },
        });
    };

    return (
        <div className={styles.page}>
            <Stack className={styles.layout} gap="lg">
                <div>
                    <Title order={2}>Мои записи</Title>
                    <Text c="dimmed" size="sm" mt={4}>
                        История и отмена будущих записей.
                    </Text>
                </div>

                {bookingsQuery.isLoading ? (
                    <Center py="md">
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
                    <Alert color="mist" variant="light" icon={<IconCalendarEvent size={16} />}>
                        Пока нет записей.{' '}
                        <Anchor component={Link} to="/services">
                            Выберите услугу
                        </Anchor>{' '}
                        и запишитесь.
                    </Alert>
                ) : null}

                {!bookingsQuery.isLoading &&
                !bookingsQuery.isError &&
                (bookingsQuery.data?.length ?? 0) > 0 ? (
                    <div className={styles.list}>
                        {bookingsQuery.data?.map((booking) => (
                            <BookingRow
                                key={booking.id}
                                booking={booking}
                                onCancel={(item) => {
                                    setCancelError(null);
                                    setPendingCancel(item);
                                }}
                            />
                        ))}
                    </div>
                ) : null}
            </Stack>

            <Modal
                opened={pendingCancel !== null}
                onClose={closeCancelDialog}
                title="Отменить запись?"
                centered
            >
                {pendingCancel ? (
                    <Stack gap="md">
                        <Text size="sm">
                            {pendingCancel.service.name} ·{' '}
                            {formatServicePrice(pendingCancel.service.price)}
                        </Text>
                        <Text size="sm">
                            {pendingCancel.vehicle.make} {pendingCancel.vehicle.model} ·{' '}
                            {pendingCancel.vehicle.plate}
                        </Text>
                        <Text size="sm">{formatBookingDateTime(pendingCancel.starts_at)}</Text>
                        <Text size="sm" c="dimmed">
                            Запись останется в истории со статусом «Отменена».
                        </Text>

                        {cancelError ? (
                            <Alert color="red" variant="light" icon={<IconAlertCircle size={16} />}>
                                {cancelError}
                            </Alert>
                        ) : null}

                        <div className={styles.actions}>
                            <Button
                                variant="default"
                                onClick={closeCancelDialog}
                                disabled={cancelMutation.isPending}
                            >
                                Назад
                            </Button>
                            <Button
                                color="red"
                                loading={cancelMutation.isPending}
                                onClick={confirmCancel}
                            >
                                Отменить запись
                            </Button>
                        </div>
                    </Stack>
                ) : null}
            </Modal>
        </div>
    );
}
