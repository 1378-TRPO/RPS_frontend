import { describe, expect, it } from 'vitest';

import {
    bookingStatusLabel,
    formatBookingDateTime,
    formatBookingSlotRange,
    formatBookingSlotTime,
    isBookingDateInputValue,
    toBookingDateInputValue,
} from './bookingFormat';

describe('bookingFormat', () => {
    it('formats slot time in Europe/Moscow', () => {
        expect(formatBookingSlotTime('2030-07-12T07:00:00Z')).toBe('10:00');
    });

    it('formats slot range in Europe/Moscow', () => {
        expect(formatBookingSlotRange('2030-07-12T07:00:00Z', '2030-07-12T07:45:00Z')).toBe(
            '10:00 - 10:45',
        );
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

    it('builds YYYY-MM-DD in Europe/Moscow', () => {
        expect(toBookingDateInputValue(new Date('2030-07-12T12:00:00+03:00'))).toBe('2030-07-12');
        expect(toBookingDateInputValue(new Date('2030-07-11T23:30:00Z'))).toBe('2030-07-12');
    });

    it('validates booking date input', () => {
        expect(isBookingDateInputValue('2030-07-12')).toBe(true);
        expect(isBookingDateInputValue('')).toBe(false);
        expect(isBookingDateInputValue('12-07-2030')).toBe(false);
    });
});
