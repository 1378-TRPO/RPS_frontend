import {
    Alert,
    Badge,
    Button,
    Center,
    Loader,
    Paper,
    Stack,
    Text,
    TextInput,
    Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconAlertCircle, IconCheck, IconPlayerPlay, IconRefresh } from '@tabler/icons-react';
import axios from 'axios';
import { useState } from 'react';

import { useCompleteWorkOrder } from '@/queries/useCompleteWorkOrder';
import { useMechanicWorkOrders } from '@/queries/useMechanicWorkOrders';
import { useStartWorkOrder } from '@/queries/useStartWorkOrder';
import type { WorkOrder } from '@/types/workOrder';
import {
    formatBookingDateTime,
    formatBookingSlotRange,
    isBookingDateInputValue,
    toBookingDateInputValue,
} from '@/utils/bookingFormat';
import { formatServiceDuration, formatServicePrice } from '@/utils/serviceFormat';
import {
    canCompleteWorkOrder,
    canStartWorkOrder,
    formatManagerComment,
    workOrderStatusLabel,
} from '@/utils/workOrderFormat';

import styles from './MechanicWorkOrdersPage.module.css';

function clientLabel(name: string | null): string {
    const trimmed = name?.trim();
    return trimmed ? trimmed : 'Клиент без имени';
}

function statusColor(status: WorkOrder['status']): string {
    switch (status) {
        case 'done':
            return 'mist';
        case 'scheduled':
            return 'gray';
        case 'in_progress':
        default:
            return 'clay';
    }
}

function axiosDetail(err: unknown): string | null {
    if (!axios.isAxiosError(err)) {
        return null;
    }
    const detail = err.response?.data?.detail;
    return typeof detail === 'string' ? detail : null;
}

function WorkOrderCard({
    workOrder,
    busy,
    onStart,
    onComplete,
}: {
    workOrder: WorkOrder;
    busy: boolean;
    onStart: (workOrder: WorkOrder) => void;
    onComplete: (workOrder: WorkOrder) => void;
}) {
    const canStart = canStartWorkOrder(workOrder.status);
    const canComplete = canCompleteWorkOrder(workOrder.status);

    return (
        <Paper className={styles.card} p="lg" radius="lg">
            <Stack gap="xs">
                <div>
                    <Text fw={600}>{workOrder.service.name}</Text>
                    <Text className={styles.meta}>
                        {formatServicePrice(workOrder.service.price)} ·{' '}
                        {formatServiceDuration(workOrder.service.duration_minutes)}
                    </Text>
                </div>
                <Text size="sm">{formatBookingDateTime(workOrder.starts_at)}</Text>
                <Text size="sm" c="dimmed">
                    Интервал: {formatBookingSlotRange(workOrder.starts_at, workOrder.ends_at)}
                </Text>
                <Text size="sm">
                    {workOrder.vehicle.make} {workOrder.vehicle.model} · {workOrder.vehicle.year} ·{' '}
                    {workOrder.vehicle.plate}
                </Text>
                <Text size="sm">Клиент: {clientLabel(workOrder.client.name)}</Text>
                <Badge color={statusColor(workOrder.status)} variant="light" w="fit-content">
                    {workOrderStatusLabel(workOrder.status)}
                </Badge>
                <Text size="sm" className={styles.comment}>
                    {formatManagerComment(workOrder.manager_comment)}
                </Text>
                {canStart || canComplete ? (
                    <div className={styles.actions}>
                        {canStart ? (
                            <Button
                                color="mist"
                                leftSection={<IconPlayerPlay size={16} />}
                                loading={busy}
                                disabled={busy}
                                onClick={() => onStart(workOrder)}
                            >
                                Начать работу
                            </Button>
                        ) : null}
                        {canComplete ? (
                            <Button
                                color="mist"
                                leftSection={<IconCheck size={16} />}
                                loading={busy}
                                disabled={busy}
                                onClick={() => onComplete(workOrder)}
                            >
                                Готово
                            </Button>
                        ) : null}
                    </div>
                ) : null}
            </Stack>
        </Paper>
    );
}

export function MechanicWorkOrdersPage() {
    const [date, setDate] = useState(toBookingDateInputValue());
    const [actionError, setActionError] = useState<string | null>(null);
    const [busyId, setBusyId] = useState<string | null>(null);
    const workOrdersQuery = useMechanicWorkOrders(date);
    const startMutation = useStartWorkOrder();
    const completeMutation = useCompleteWorkOrder();
    const actionPending = startMutation.isPending || completeMutation.isPending;

    return (
        <div className={styles.page}>
            <Stack className={styles.layout} gap="lg">
                <div>
                    <Title order={2}>Мои работы</Title>
                    <Text c="dimmed" size="sm" mt={4}>
                        Назначенные работы на выбранный день по времени СТО.
                    </Text>
                </div>

                <TextInput
                    type="date"
                    label="Дата"
                    description="Календарный день Europe/Moscow"
                    value={date}
                    onChange={(event) => {
                        setDate(event.currentTarget.value);
                        setActionError(null);
                    }}
                    required
                />

                {actionError ? (
                    <Alert color="red" variant="light" icon={<IconAlertCircle size={16} />}>
                        {actionError}
                    </Alert>
                ) : null}

                {workOrdersQuery.isLoading ? (
                    <Center py="xl">
                        <Loader color="mist" />
                    </Center>
                ) : null}

                {workOrdersQuery.isError ? (
                    <Stack gap="sm">
                        <Alert color="yellow" variant="light" icon={<IconAlertCircle size={16} />}>
                            Не удалось загрузить список работ.
                        </Alert>
                        <Button
                            variant="light"
                            color="mist"
                            leftSection={<IconRefresh size={16} />}
                            onClick={() => {
                                void workOrdersQuery.refetch();
                            }}
                            w={{ base: '100%', xs: 'auto' }}
                        >
                            Повторить
                        </Button>
                    </Stack>
                ) : null}

                {!isBookingDateInputValue(date) ? (
                    <Text c="dimmed" size="sm">
                        Выберите дату.
                    </Text>
                ) : null}

                {isBookingDateInputValue(date) &&
                !workOrdersQuery.isLoading &&
                !workOrdersQuery.isError &&
                (workOrdersQuery.data?.length ?? 0) === 0 ? (
                    <Text c="dimmed" size="sm">
                        На эту дату назначенных работ нет.
                    </Text>
                ) : null}

                {workOrdersQuery.data && workOrdersQuery.data.length > 0 ? (
                    <div className={styles.list}>
                        {workOrdersQuery.data.map((workOrder) => (
                            <WorkOrderCard
                                key={`${workOrder.id}-${workOrder.status}`}
                                workOrder={workOrder}
                                busy={actionPending && busyId === workOrder.id}
                                onStart={(item) => {
                                    if (actionPending) {
                                        return;
                                    }
                                    setActionError(null);
                                    setBusyId(item.id);
                                    startMutation.mutate(item.id, {
                                        onSuccess: () => {
                                            notifications.show({
                                                color: 'mist',
                                                title: 'Работа начата',
                                                message: 'Статус: В работе',
                                                icon: <IconCheck size={16} />,
                                            });
                                        },
                                        onError: (err) => {
                                            if (
                                                axios.isAxiosError(err) &&
                                                err.response?.status === 409
                                            ) {
                                                setActionError(
                                                    axiosDetail(err) ??
                                                        'Работу нельзя начать в текущем статусе. Список обновлен.',
                                                );
                                                void workOrdersQuery.refetch();
                                                return;
                                            }
                                            if (
                                                axios.isAxiosError(err) &&
                                                err.response?.status === 404
                                            ) {
                                                setActionError('Работа не найдена.');
                                                void workOrdersQuery.refetch();
                                                return;
                                            }
                                            if (
                                                axios.isAxiosError(err) &&
                                                err.response?.status === 403
                                            ) {
                                                setActionError(
                                                    'Начать работу может только назначенный механик.',
                                                );
                                                return;
                                            }
                                            setActionError(
                                                'Не удалось начать работу. Попробуйте позже.',
                                            );
                                        },
                                        onSettled: () => {
                                            setBusyId(null);
                                        },
                                    });
                                }}
                                onComplete={(item) => {
                                    if (actionPending) {
                                        return;
                                    }
                                    setActionError(null);
                                    setBusyId(item.id);
                                    completeMutation.mutate(item.id, {
                                        onSuccess: () => {
                                            notifications.show({
                                                color: 'mist',
                                                title: 'Работа завершена',
                                                message: 'Статус: Готово',
                                                icon: <IconCheck size={16} />,
                                            });
                                        },
                                        onError: (err) => {
                                            if (
                                                axios.isAxiosError(err) &&
                                                err.response?.status === 409
                                            ) {
                                                setActionError(
                                                    axiosDetail(err) ??
                                                        'Работу нельзя завершить в текущем статусе. Список обновлен.',
                                                );
                                                void workOrdersQuery.refetch();
                                                return;
                                            }
                                            if (
                                                axios.isAxiosError(err) &&
                                                err.response?.status === 404
                                            ) {
                                                setActionError('Работа не найдена.');
                                                void workOrdersQuery.refetch();
                                                return;
                                            }
                                            if (
                                                axios.isAxiosError(err) &&
                                                err.response?.status === 403
                                            ) {
                                                setActionError(
                                                    'Завершить работу может только назначенный механик.',
                                                );
                                                return;
                                            }
                                            setActionError(
                                                'Не удалось завершить работу. Попробуйте позже.',
                                            );
                                        },
                                        onSettled: () => {
                                            setBusyId(null);
                                        },
                                    });
                                }}
                            />
                        ))}
                    </div>
                ) : null}
            </Stack>
        </div>
    );
}
