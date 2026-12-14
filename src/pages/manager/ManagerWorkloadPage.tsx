import {
    Alert,
    Badge,
    Button,
    Center,
    Loader,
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
import { useMemo, useState } from 'react';

import { queryKeys } from '@/queries/keys';
import { useManagerWorkload } from '@/queries/useManagerWorkload';
import { bookingService } from '@/services/bookingService';
import type { BookingParticipant, BookingSlot } from '@/types/booking';
import type { ManagerWorkload, WorkloadBooking } from '@/types/workload';
import {
    bookingStatusLabel,
    formatBookingSlotRange,
    formatBookingSlotTime,
    isBookingDateInputValue,
    toBookingDateInputValue,
} from '@/utils/bookingFormat';
import { intervalPlacement, workloadHourMarks } from '@/utils/workloadFormat';

import styles from './ManagerWorkloadPage.module.css';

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

function statusColor(status: WorkloadBooking['status']): string {
    return status === 'confirmed' ? 'mist' : 'clay';
}

function TimelineBands({
    window,
    freeIntervals,
    busyIntervals,
}: {
    window: BookingSlot;
    freeIntervals: BookingSlot[];
    busyIntervals: BookingSlot[];
}) {
    return (
        <>
            {freeIntervals.map((interval) => {
                const placement = intervalPlacement(interval.starts_at, interval.ends_at, window);
                if (!placement) {
                    return null;
                }
                return (
                    <div
                        key={`free-${interval.starts_at}-${interval.ends_at}`}
                        className={styles.freeBand}
                        style={{ left: `${placement.leftPct}%`, width: `${placement.widthPct}%` }}
                    />
                );
            })}
            {busyIntervals.map((interval) => {
                const placement = intervalPlacement(interval.starts_at, interval.ends_at, window);
                if (!placement) {
                    return null;
                }
                return (
                    <div
                        key={`busy-${interval.starts_at}-${interval.ends_at}`}
                        className={styles.busyBand}
                        style={{ left: `${placement.leftPct}%`, width: `${placement.widthPct}%` }}
                    />
                );
            })}
        </>
    );
}

function BookingBlock({
    booking,
    window,
    selected,
    onSelect,
}: {
    booking: WorkloadBooking;
    window: BookingSlot;
    selected: boolean;
    onSelect: (booking: WorkloadBooking) => void;
}) {
    const placement = intervalPlacement(booking.starts_at, booking.ends_at, window);
    if (!placement) {
        return null;
    }

    return (
        <button
            type="button"
            className={`${styles.block} ${booking.status === 'pending' ? styles.blockPending : ''}`}
            style={{
                left: `${placement.leftPct}%`,
                width: `${placement.widthPct}%`,
                outline: selected ? '2px solid var(--mantine-color-mist-6)' : undefined,
            }}
            onClick={() => onSelect(booking)}
            title={`${booking.service.name} · ${formatBookingSlotRange(booking.starts_at, booking.ends_at)}`}
        >
            <span className={styles.blockTitle}>{booking.service.name}</span>
            <span className={styles.blockMeta}>
                {formatBookingSlotRange(booking.starts_at, booking.ends_at)}
            </span>
        </button>
    );
}

function MechanicLane({
    mechanic,
    bookings,
    workload,
    selectedId,
    onSelect,
}: {
    mechanic: BookingParticipant | null;
    bookings: WorkloadBooking[];
    workload: ManagerWorkload;
    selectedId: string | null;
    onSelect: (booking: WorkloadBooking) => void;
}) {
    const window = workload.working_hours;
    if (!window) {
        return null;
    }

    const label = mechanic ? participantLabel(mechanic.name, mechanic.email) : 'Без механика';

    return (
        <div className={styles.lane}>
            <div className={styles.laneLabel}>
                <Text size="sm" fw={600}>
                    {label}
                </Text>
                <Text size="xs" c="dimmed">
                    {bookings.length === 0 ? 'свободная смена' : `${bookings.length} записей`}
                </Text>
            </div>
            <div className={styles.track}>
                <TimelineBands
                    window={window}
                    freeIntervals={workload.free_intervals}
                    busyIntervals={workload.busy_intervals}
                />
                {bookings.map((booking) => (
                    <BookingBlock
                        key={booking.id}
                        booking={booking}
                        window={window}
                        selected={selectedId === booking.id}
                        onSelect={onSelect}
                    />
                ))}
            </div>
        </div>
    );
}

export function ManagerWorkloadPage() {
    const queryClient = useQueryClient();
    const [date, setDate] = useState(toBookingDateInputValue());
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [actionError, setActionError] = useState<string | null>(null);

    const workloadQuery = useManagerWorkload(date);
    const workload = workloadQuery.data;

    const selectedBooking = useMemo(
        () => workload?.bookings.find((booking) => booking.id === selectedId) ?? null,
        [workload, selectedId],
    );

    const mechanicOptions =
        workload?.mechanics.map((mechanic) => ({
            value: mechanic.id,
            label: participantLabel(mechanic.name, mechanic.email),
        })) ?? [];

    const assignMutation = useMutation({
        mutationFn: ({ bookingId, mechanicId }: { bookingId: string; mechanicId: string }) =>
            bookingService.assignManagerMechanic(bookingId, mechanicId),
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ['manager', 'workload'] }),
                queryClient.invalidateQueries({ queryKey: queryKeys.managerBookingsRoot }),
            ]);
            notifications.show({
                color: 'mist',
                title: 'Механик назначен',
                message: 'Назначение сохранено',
                icon: <IconCheck size={16} />,
            });
        },
        onError: (err) => {
            if (axios.isAxiosError(err) && err.response?.status === 409) {
                setActionError(
                    axiosDetail(err) === 'Mechanic already has an overlapping booking'
                        ? 'У механика уже есть пересекающаяся запись. Прежнее назначение сохранено.'
                        : 'Конфликт назначения. Прежнее значение сохранено.',
                );
                void workloadQuery.refetch();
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
    });

    const hourMarks =
        workload?.working_hours && workload.slot_step_minutes
            ? workloadHourMarks(
                  workload.working_hours,
                  Math.max(60, workload.slot_step_minutes),
              ).filter(
                  (_, index, arr) => index === 0 || index === arr.length - 1 || index % 2 === 0,
              )
            : [];

    const bookingsByMechanic = useMemo(() => {
        const map = new Map<string | 'unassigned', WorkloadBooking[]>();
        for (const mechanic of workload?.mechanics ?? []) {
            map.set(mechanic.id, []);
        }
        map.set('unassigned', []);
        for (const booking of workload?.bookings ?? []) {
            const key = booking.mechanic_id ?? 'unassigned';
            const list = map.get(key) ?? [];
            list.push(booking);
            map.set(key, list);
        }
        return map;
    }, [workload]);

    return (
        <div className={styles.page}>
            <Stack className={styles.layout} gap="lg">
                <div>
                    <Title order={2}>Загрузка</Title>
                    <Text c="dimmed" size="sm" mt={4}>
                        Дневная шкала механиков по времени СТО.
                    </Text>
                </div>

                <div className={styles.toolbar}>
                    <TextInput
                        type="date"
                        label="Дата"
                        description={workload?.timezone ?? 'Europe/Moscow'}
                        value={date}
                        onChange={(event) => {
                            setDate(event.currentTarget.value);
                            setSelectedId(null);
                            setActionError(null);
                        }}
                        required
                    />
                </div>

                <div className={styles.legend}>
                    <span>
                        <span className={`${styles.legendSwatch} ${styles.legendFree}`} />
                        свободно
                    </span>
                    <span>
                        <span className={`${styles.legendSwatch} ${styles.legendBusy}`} />
                        занято по СТО
                    </span>
                </div>

                {actionError ? (
                    <Alert color="red" variant="light" icon={<IconAlertCircle size={16} />}>
                        {actionError}
                    </Alert>
                ) : null}

                {!isBookingDateInputValue(date) ? (
                    <Text c="dimmed" size="sm">
                        Выберите дату.
                    </Text>
                ) : null}

                {workloadQuery.isLoading ? (
                    <Center py="xl">
                        <Loader color="mist" />
                    </Center>
                ) : null}

                {workloadQuery.isError ? (
                    <Stack gap="sm">
                        <Alert color="yellow" variant="light" icon={<IconAlertCircle size={16} />}>
                            Не удалось загрузить загрузку СТО.
                        </Alert>
                        <Button
                            variant="light"
                            color="mist"
                            leftSection={<IconRefresh size={16} />}
                            onClick={() => {
                                void workloadQuery.refetch();
                            }}
                            w={{ base: '100%', xs: 'auto' }}
                        >
                            Повторить
                        </Button>
                    </Stack>
                ) : null}

                {workload && !workload.working_hours ? (
                    <Text c="dimmed" size="sm">
                        На эту дату нет рабочего окна СТО.
                    </Text>
                ) : null}

                {workload?.working_hours ? (
                    <div className={styles.board}>
                        <div className={styles.axisRow}>
                            <div />
                            <div className={styles.axis}>
                                {hourMarks.map((mark) => {
                                    const start = new Date(mark).getTime();
                                    const winStart = new Date(
                                        workload.working_hours!.starts_at,
                                    ).getTime();
                                    const winEnd = new Date(
                                        workload.working_hours!.ends_at,
                                    ).getTime();
                                    if (
                                        Number.isNaN(start) ||
                                        Number.isNaN(winStart) ||
                                        Number.isNaN(winEnd) ||
                                        winEnd <= winStart
                                    ) {
                                        return null;
                                    }
                                    const leftPct =
                                        ((start - winStart) / (winEnd - winStart)) * 100;
                                    return (
                                        <span
                                            key={mark}
                                            className={styles.tick}
                                            style={{
                                                left: `${Math.max(0, Math.min(100, leftPct))}%`,
                                            }}
                                        >
                                            {formatBookingSlotTime(mark)}
                                        </span>
                                    );
                                })}
                            </div>
                        </div>

                        {workload.mechanics.map((mechanic) => (
                            <MechanicLane
                                key={mechanic.id}
                                mechanic={mechanic}
                                bookings={bookingsByMechanic.get(mechanic.id) ?? []}
                                workload={workload}
                                selectedId={selectedId}
                                onSelect={(booking) => {
                                    setSelectedId(booking.id);
                                    setActionError(null);
                                }}
                            />
                        ))}

                        {(bookingsByMechanic.get('unassigned')?.length ?? 0) > 0 ? (
                            <MechanicLane
                                mechanic={null}
                                bookings={bookingsByMechanic.get('unassigned') ?? []}
                                workload={workload}
                                selectedId={selectedId}
                                onSelect={(booking) => {
                                    setSelectedId(booking.id);
                                    setActionError(null);
                                }}
                            />
                        ) : null}
                    </div>
                ) : null}

                {workload &&
                isBookingDateInputValue(date) &&
                !workloadQuery.isLoading &&
                !workloadQuery.isError &&
                workload.bookings.length === 0 &&
                workload.working_hours ? (
                    <Text c="dimmed" size="sm">
                        На выбранный день активных записей нет. Полосы показывают свободное и
                        занятое время СТО.
                    </Text>
                ) : null}

                {selectedBooking ? (
                    <div className={styles.detail}>
                        <Stack gap="sm">
                            <div>
                                <Text fw={600}>{selectedBooking.service.name}</Text>
                                <Text size="sm" c="dimmed">
                                    {formatBookingSlotRange(
                                        selectedBooking.starts_at,
                                        selectedBooking.ends_at,
                                    )}
                                </Text>
                            </div>
                            <Badge
                                color={statusColor(selectedBooking.status)}
                                variant="light"
                                w="fit-content"
                            >
                                {bookingStatusLabel(selectedBooking.status)}
                            </Badge>
                            <Text size="sm">
                                Клиент:{' '}
                                {participantLabel(
                                    selectedBooking.client.name,
                                    selectedBooking.client.email,
                                )}
                            </Text>
                            <Text size="sm">
                                {selectedBooking.vehicle.make} {selectedBooking.vehicle.model} ·{' '}
                                {selectedBooking.vehicle.plate}
                            </Text>
                            <Select
                                label="Механик"
                                placeholder={
                                    mechanicOptions.length > 0
                                        ? 'Выберите механика'
                                        : 'Нет механиков'
                                }
                                data={mechanicOptions}
                                value={selectedBooking.mechanic_id}
                                onChange={(value) => {
                                    if (!value || value === selectedBooking.mechanic_id) {
                                        return;
                                    }
                                    if (assignMutation.isPending) {
                                        return;
                                    }
                                    setActionError(null);
                                    assignMutation.mutate({
                                        bookingId: selectedBooking.id,
                                        mechanicId: value,
                                    });
                                }}
                                disabled={assignMutation.isPending || mechanicOptions.length === 0}
                                searchable
                                clearable={false}
                            />
                        </Stack>
                    </div>
                ) : null}
            </Stack>
        </div>
    );
}
