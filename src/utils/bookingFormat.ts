import type { Booking, BookingSlot, BookingStatus } from '@/types/booking';

/** Часовой пояс СТО: дата query и отображение слотов. */
export const STO_TIME_ZONE = 'Europe/Moscow';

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

/** Интервал слота по времени СТО, например `10:00 - 10:45`. */
export function formatBookingSlotRange(startsAt: string, endsAt: string): string {
    return `${formatBookingSlotTime(startsAt)} - ${formatBookingSlotTime(endsAt)}`;
}

/** Резолвит выбранный слот только если он есть в актуальном ответе API. */
export function resolveSelectedBookingSlot(
    slots: BookingSlot[] | undefined,
    selectedStartsAt: string | null,
): BookingSlot | null {
    if (!selectedStartsAt || !slots) {
        return null;
    }
    return slots.find((slot) => slot.starts_at === selectedStartsAt) ?? null;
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

/** Отмена только для будущих pending/confirmed; прошлое и cancelled скрываем. */
export function canCancelBooking(booking: Booking, now: Date = new Date()): boolean {
    if (booking.status !== 'pending' && booking.status !== 'confirmed') {
        return false;
    }
    const startsAt = new Date(booking.starts_at);
    if (Number.isNaN(startsAt.getTime())) {
        return false;
    }
    return startsAt.getTime() > now.getTime();
}

/** Календарная дата YYYY-MM-DD в часовом поясе СТО для query `date`. */
export function toBookingDateInputValue(date: Date = new Date()): string {
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: STO_TIME_ZONE,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).format(date);
}

export function isBookingDateInputValue(value: string): boolean {
    return /^\d{4}-\d{2}-\d{2}$/.test(value);
}
