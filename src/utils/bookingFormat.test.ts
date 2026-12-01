import { describe, expect, it } from 'vitest';

import {
    bookingStatusLabel,
    formatBookingDateTime,
    formatBookingSlotTime,
    toBookingDateInputValue,
} from './bookingFormat';

describe('bookingFormat', () => {
    it('formats slot time in Europe/Moscow', () => {
        expect(formatBookingSlotTime('2030-07-12T07:00:00Z')).toBe('10:00');
    });

    it('formats full datetime in Europe/Moscow', () => {
        const label = formatBookingDateTime('2030-07-12T07:00:00Z');
        expect(label).toContain('2030');
        expect(label).toContain('10:00');
    });

    it('maps booking statuses', () => {
        expect(bookingStatusLabel('pending')).toBe('Ожидает подтверждения');
        expect(bookingStatusLabel('confirmed')).toBe('Подтверждена');
        expect(bookingStatusLabel('cancelled')).toBe('Отменена');
    });

    it('builds YYYY-MM-DD from local date', () => {
        expect(toBookingDateInputValue(new Date(2030, 6, 12))).toBe('2030-07-12');
    });
});
