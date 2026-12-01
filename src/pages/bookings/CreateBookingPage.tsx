import {
    Alert,
    Anchor,
    Button,
    Center,
    Loader,
    Paper,
    Select,
    Stack,
    Text,
    TextInput,
    Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconAlertCircle, IconCalendarEvent, IconCheck, IconRefresh } from '@tabler/icons-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import { queryKeys } from '@/queries/keys';
import { useBookingSlots } from '@/queries/useBookingSlots';
import { useServices } from '@/queries/useServices';
import { useVehicles } from '@/queries/useVehicles';
import { bookingService } from '@/services/bookingService';
import type { Booking } from '@/types/booking';
import {
    bookingStatusLabel,
    formatBookingDateTime,
    formatBookingSlotTime,
    toBookingDateInputValue,
} from '@/utils/bookingFormat';
import { formatServiceDuration, formatServicePrice } from '@/utils/serviceFormat';

import styles from './CreateBookingPage.module.css';

function CreateBookingForm({ serviceId }: { serviceId: string }) {
    const queryClient = useQueryClient();
    const servicesQuery = useServices();
    const vehiclesQuery = useVehicles();

    const [vehicleId, setVehicleId] = useState<string | null>(null);
    const [slotDate, setSlotDate] = useState(toBookingDateInputValue());
    const [selectedStartsAt, setSelectedStartsAt] = useState<string | null>(null);
    const [formError, setFormError] = useState<string | null>(null);
    const [created, setCreated] = useState<Booking | null>(null);

    const service = useMemo(
        () => servicesQuery.data?.find((item) => item.id === serviceId),
        [servicesQuery.data, serviceId],
    );

    const slotsQuery = useBookingSlots(serviceId || undefined, slotDate);

    const selectedSlot = useMemo(() => {
        if (!selectedStartsAt || !slotsQuery.data) {
            return null;
        }
        return slotsQuery.data.find((slot) => slot.starts_at === selectedStartsAt) ?? null;
    }, [selectedStartsAt, slotsQuery.data]);

    const effectiveVehicleId = useMemo(() => {
        const vehicles = vehiclesQuery.data ?? [];
        if (vehicles.length === 0) {
            return null;
        }
        if (vehicleId && vehicles.some((item) => item.id === vehicleId)) {
            return vehicleId;
        }
        return vehicles[0].id;
    }, [vehiclesQuery.data, vehicleId]);

    const createMutation = useMutation({
        mutationFn: bookingService.createBooking,
        onSuccess: (booking) => {
            setFormError(null);
            setCreated(booking);
            void queryClient.invalidateQueries({ queryKey: queryKeys.myBookings });
            notifications.show({
                color: 'mist',
                title: 'Запись создана',
                message: 'Статус: ожидает подтверждения',
                icon: <IconCheck size={16} />,
            });
        },
        onError: (err) => {
            if (axios.isAxiosError(err) && err.response?.status === 409) {
                setFormError('Этот слот уже занят. Выберите другое время.');
                setSelectedStartsAt(null);
                void slotsQuery.refetch();
                return;
            }
            if (axios.isAxiosError(err) && err.response?.status === 404) {
                setFormError(
                    'Услуга или автомобиль не найдены. Обновите данные и попробуйте снова.',
                );
                return;
            }
            if (axios.isAxiosError(err) && err.response?.status === 403) {
                setFormError('Запись доступна только клиенту.');
                return;
            }
            if (axios.isAxiosError(err) && err.response?.status === 422) {
                setFormError('Проверьте выбранные данные и время начала.');
                return;
            }
            setFormError('Не удалось создать запись. Попробуйте позже.');
        },
    });

    const vehicleOptions =
        vehiclesQuery.data?.map((vehicle) => ({
            value: vehicle.id,
            label: `${vehicle.make} ${vehicle.model} · ${vehicle.plate}`,
        })) ?? [];

    const selectedVehicle = vehiclesQuery.data?.find((item) => item.id === effectiveVehicleId);

    const canSubmit =
        Boolean(serviceId) &&
        Boolean(service) &&
        Boolean(effectiveVehicleId) &&
        Boolean(selectedSlot) &&
        !createMutation.isPending;

    if (created) {
        return (
            <div className={styles.page}>
                <Stack className={styles.layout} gap="lg">
                    <Title order={2}>Запись создана</Title>
                    <Paper className={styles.summary} p="lg" radius="lg">
                        <Stack gap="sm">
                            <Text fw={600}>{created.service.name}</Text>
                            <Text size="sm">
                                {formatServicePrice(created.service.price)} ·{' '}
                                {formatServiceDuration(created.service.duration_minutes)}
                            </Text>
                            <Text size="sm">
                                {created.vehicle.make} {created.vehicle.model} ·{' '}
                                {created.vehicle.plate}
                            </Text>
                            <Text size="sm">{formatBookingDateTime(created.starts_at)}</Text>
                            <Text size="sm" fw={600}>
                                {bookingStatusLabel(created.status)}
                            </Text>
                        </Stack>
                    </Paper>
                    <Button component={Link} to="/services" variant="light" color="mist">
                        К каталогу услуг
                    </Button>
                </Stack>
            </div>
        );
    }

    return (
        <div className={styles.page}>
            <Stack className={styles.layout} gap="lg">
                <div>
                    <Title order={2}>Новая запись</Title>
                    <Text c="dimmed" size="sm" mt={4}>
                        Выберите автомобиль и свободный слот.
                    </Text>
                </div>

                {!serviceId ? (
                    <Alert color="yellow" variant="light" icon={<IconAlertCircle size={16} />}>
                        Услуга не выбрана. Откройте запись из{' '}
                        <Anchor component={Link} to="/services">
                            каталога услуг
                        </Anchor>
                        .
                    </Alert>
                ) : null}

                {serviceId && servicesQuery.isLoading ? (
                    <Center py="md">
                        <Loader color="mist" />
                    </Center>
                ) : null}

                {serviceId && servicesQuery.isError ? (
                    <Stack gap="sm">
                        <Alert color="yellow" variant="light" icon={<IconAlertCircle size={16} />}>
                            Не удалось загрузить услугу.
                        </Alert>
                        <Button
                            variant="light"
                            color="mist"
                            leftSection={<IconRefresh size={16} />}
                            onClick={() => {
                                void servicesQuery.refetch();
                            }}
                            w={{ base: '100%', xs: 'auto' }}
                        >
                            Повторить
                        </Button>
                    </Stack>
                ) : null}

                {serviceId && !servicesQuery.isLoading && !servicesQuery.isError && !service ? (
                    <Alert color="yellow" variant="light" icon={<IconAlertCircle size={16} />}>
                        Услуга не найдена или уже недоступна. Выберите другую в{' '}
                        <Anchor component={Link} to="/services">
                            каталоге
                        </Anchor>
                        .
                    </Alert>
                ) : null}

                {service ? (
                    <>
                        <Paper className={styles.summary} p="lg" radius="lg">
                            <Stack gap={4}>
                                <Text fw={600}>{service.name}</Text>
                                {service.description ? (
                                    <Text size="sm" c="dimmed">
                                        {service.description}
                                    </Text>
                                ) : null}
                                <Text size="sm">
                                    {formatServicePrice(service.price)} ·{' '}
                                    {formatServiceDuration(service.duration_minutes)}
                                </Text>
                            </Stack>
                        </Paper>

                        {vehiclesQuery.isLoading ? (
                            <Center py="sm">
                                <Loader color="mist" size="sm" />
                            </Center>
                        ) : null}

                        {vehiclesQuery.isError ? (
                            <Stack gap="sm">
                                <Alert
                                    color="yellow"
                                    variant="light"
                                    icon={<IconAlertCircle size={16} />}
                                >
                                    Не удалось загрузить гараж.
                                </Alert>
                                <Button
                                    variant="light"
                                    color="mist"
                                    leftSection={<IconRefresh size={16} />}
                                    onClick={() => {
                                        void vehiclesQuery.refetch();
                                    }}
                                    w={{ base: '100%', xs: 'auto' }}
                                >
                                    Повторить
                                </Button>
                            </Stack>
                        ) : null}

                        {!vehiclesQuery.isLoading &&
                        !vehiclesQuery.isError &&
                        (vehiclesQuery.data?.length ?? 0) === 0 ? (
                            <Alert
                                color="yellow"
                                variant="light"
                                icon={<IconAlertCircle size={16} />}
                            >
                                В гараже пока нет автомобилей.{' '}
                                <Anchor component={Link} to="/garage">
                                    Добавьте автомобиль
                                </Anchor>
                                , затем вернитесь к записи.
                            </Alert>
                        ) : null}

                        {(vehiclesQuery.data?.length ?? 0) > 0 ? (
                            <Select
                                label="Автомобиль"
                                placeholder="Выберите автомобиль"
                                data={vehicleOptions}
                                value={effectiveVehicleId}
                                onChange={setVehicleId}
                                required
                            />
                        ) : null}

                        <TextInput
                            type="date"
                            label="Дата"
                            value={slotDate}
                            min={toBookingDateInputValue()}
                            onChange={(event) => {
                                setSlotDate(event.currentTarget.value);
                                setSelectedStartsAt(null);
                                setFormError(null);
                            }}
                            required
                        />

                        <Stack gap="sm">
                            <Text size="sm" fw={500}>
                                Свободное время
                            </Text>

                            {!slotDate ? (
                                <Text c="dimmed" size="sm">
                                    Выберите дату.
                                </Text>
                            ) : null}

                            {slotDate && slotsQuery.isLoading ? (
                                <Center py="sm">
                                    <Loader color="mist" size="sm" />
                                </Center>
                            ) : null}

                            {slotDate && slotsQuery.isError ? (
                                <Stack gap="sm">
                                    <Alert
                                        color="yellow"
                                        variant="light"
                                        icon={<IconAlertCircle size={16} />}
                                    >
                                        Не удалось загрузить слоты.
                                    </Alert>
                                    <Button
                                        variant="light"
                                        color="mist"
                                        leftSection={<IconRefresh size={16} />}
                                        onClick={() => {
                                            void slotsQuery.refetch();
                                        }}
                                        w={{ base: '100%', xs: 'auto' }}
                                    >
                                        Повторить
                                    </Button>
                                </Stack>
                            ) : null}

                            {slotDate &&
                            !slotsQuery.isLoading &&
                            !slotsQuery.isError &&
                            (slotsQuery.data?.length ?? 0) === 0 ? (
                                <Text c="dimmed" size="sm">
                                    На эту дату свободных слотов нет. Выберите другой день.
                                </Text>
                            ) : null}

                            {slotsQuery.data && slotsQuery.data.length > 0 ? (
                                <div className={styles.slotGrid}>
                                    {slotsQuery.data.map((slot) => {
                                        const selected = selectedSlot?.starts_at === slot.starts_at;
                                        return (
                                            <Button
                                                key={slot.starts_at}
                                                type="button"
                                                variant={selected ? 'filled' : 'light'}
                                                color="mist"
                                                onClick={() => {
                                                    setSelectedStartsAt(slot.starts_at);
                                                    setFormError(null);
                                                }}
                                            >
                                                {formatBookingSlotTime(slot.starts_at)}
                                            </Button>
                                        );
                                    })}
                                </div>
                            ) : null}
                        </Stack>

                        {selectedVehicle && selectedSlot ? (
                            <Paper className={styles.summary} p="lg" radius="lg">
                                <Stack gap={4}>
                                    <Text fw={600}>Сводка</Text>
                                    <Text size="sm">{service.name}</Text>
                                    <Text size="sm">
                                        {formatServicePrice(service.price)} ·{' '}
                                        {formatServiceDuration(service.duration_minutes)}
                                    </Text>
                                    <Text size="sm">
                                        {selectedVehicle.make} {selectedVehicle.model} ·{' '}
                                        {selectedVehicle.plate}
                                    </Text>
                                    <Text size="sm">
                                        {formatBookingDateTime(selectedSlot.starts_at)}
                                    </Text>
                                </Stack>
                            </Paper>
                        ) : null}

                        {formError ? (
                            <Alert color="red" variant="light" icon={<IconAlertCircle size={16} />}>
                                {formError}
                            </Alert>
                        ) : null}

                        <Button
                            color="mist"
                            leftSection={<IconCalendarEvent size={16} />}
                            disabled={!canSubmit}
                            loading={createMutation.isPending}
                            onClick={() => {
                                if (!serviceId || !effectiveVehicleId || !selectedSlot) {
                                    return;
                                }
                                setFormError(null);
                                createMutation.mutate({
                                    service_id: serviceId,
                                    vehicle_id: effectiveVehicleId,
                                    starts_at: selectedSlot.starts_at,
                                });
                            }}
                        >
                            Записаться
                        </Button>
                    </>
                ) : null}
            </Stack>
        </div>
    );
}

export function CreateBookingPage() {
    const [searchParams] = useSearchParams();
    const serviceId = searchParams.get('service_id')?.trim() || '';

    return <CreateBookingForm key={serviceId || 'none'} serviceId={serviceId} />;
}
