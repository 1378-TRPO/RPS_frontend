import { Alert, Button, Center, Loader, Stack, Text, TextInput } from '@mantine/core';
import { IconAlertCircle, IconRefresh } from '@tabler/icons-react';
import { useMemo } from 'react';

import { useBookingSlots } from '@/queries/useBookingSlots';
import {
    formatBookingSlotRange,
    isBookingDateInputValue,
    resolveSelectedBookingSlot,
    toBookingDateInputValue,
} from '@/utils/bookingFormat';

import styles from './BookingSlotPicker.module.css';

type BookingSlotPickerProps = {
    serviceId: string;
    date: string;
    selectedStartsAt: string | null;
    onDateChange: (date: string) => void;
    onSelectStartsAt: (startsAt: string | null) => void;
};

export function BookingSlotPicker({
    serviceId,
    date,
    selectedStartsAt,
    onDateChange,
    onSelectStartsAt,
}: BookingSlotPickerProps) {
    const slotsQuery = useBookingSlots(serviceId, date);
    const todaySto = toBookingDateInputValue();

    const selectedSlot = useMemo(
        () => resolveSelectedBookingSlot(slotsQuery.data, selectedStartsAt),
        [selectedStartsAt, slotsQuery.data],
    );

    const dateReady = isBookingDateInputValue(date);

    return (
        <Stack gap="sm">
            <TextInput
                type="date"
                label="Дата"
                description="Календарный день по времени СТО (Europe/Moscow)"
                value={date}
                min={todaySto}
                onChange={(event) => {
                    onDateChange(event.currentTarget.value);
                    onSelectStartsAt(null);
                }}
                required
            />

            <Stack gap="xs">
                <Text size="sm" fw={500}>
                    Свободное время
                </Text>
                <Text size="xs" c="dimmed">
                    Показаны только слоты из API. Время на экране — Europe/Moscow.
                </Text>

                {!dateReady ? (
                    <Text c="dimmed" size="sm">
                        Выберите дату.
                    </Text>
                ) : null}

                {dateReady && slotsQuery.isLoading ? (
                    <Center py="sm">
                        <Loader color="mist" size="sm" />
                    </Center>
                ) : null}

                {dateReady && slotsQuery.isError ? (
                    <Stack gap="sm">
                        <Alert color="yellow" variant="light" icon={<IconAlertCircle size={16} />}>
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

                {dateReady &&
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
                                        onSelectStartsAt(slot.starts_at);
                                    }}
                                >
                                    {formatBookingSlotRange(slot.starts_at, slot.ends_at)}
                                </Button>
                            );
                        })}
                    </div>
                ) : null}

                {selectedSlot ? (
                    <Text size="sm" className={styles.selectedHint}>
                        Выбрано:{' '}
                        {formatBookingSlotRange(selectedSlot.starts_at, selectedSlot.ends_at)}
                    </Text>
                ) : dateReady && (slotsQuery.data?.length ?? 0) > 0 ? (
                    <Text size="sm" c="dimmed">
                        Выберите слот, чтобы продолжить.
                    </Text>
                ) : null}
            </Stack>
        </Stack>
    );
}
