import type { BookingStatus } from '@/types/booking';

const STO_TIME_ZONE = 'Europe/Moscow';

export function formatBookingDateTime(iso: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
        return iso;
    }

    return new Intl.DateTimeFormat('ru-RU', {
        timeZone: STO_TIME_ZONE,
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);
}

export function formatBookingSlotTime(iso: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
        return iso;
    }

    return new Intl.DateTimeFormat('ru-RU', {
        timeZone: STO_TIME_ZONE,
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);
}

export function bookingStatusLabel(status: BookingStatus): string {
    switch (status) {
        case 'pending':
            return 'Ожидает подтверждения';
        case 'confirmed':
            return 'Подтверждена';
        case 'cancelled':
            return 'Отменена';
        default:
            return status;
    }
}

/** Локальная календарная дата YYYY-MM-DD для query `date`. */
export function toBookingDateInputValue(date: Date = new Date()): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}
