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
import { IconAlertCircle, IconRefresh } from '@tabler/icons-react';
import { useState } from 'react';

import { useMechanicWorkOrders } from '@/queries/useMechanicWorkOrders';
import type { WorkOrder } from '@/types/workOrder';
import {
    formatBookingDateTime,
    formatBookingSlotRange,
    isBookingDateInputValue,
    toBookingDateInputValue,
} from '@/utils/bookingFormat';
import { formatServiceDuration, formatServicePrice } from '@/utils/serviceFormat';
import { formatManagerComment, workOrderStatusLabel } from '@/utils/workOrderFormat';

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

function WorkOrderCard({ workOrder }: { workOrder: WorkOrder }) {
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
            </Stack>
        </Paper>
    );
}

export function MechanicWorkOrdersPage() {
    const [date, setDate] = useState(toBookingDateInputValue());
    const workOrdersQuery = useMechanicWorkOrders(date);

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
                    }}
                    required
                />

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
                            <WorkOrderCard key={workOrder.id} workOrder={workOrder} />
                        ))}
                    </div>
                ) : null}
            </Stack>
        </div>
    );
}
