import { describe, expect, it } from 'vitest';

import type { Booking } from '@/types/booking';

import {
    bookingStatusLabel,
    canCancelBooking,
    formatBookingDateTime,
    formatBookingSlotRange,
    formatBookingSlotTime,
    isBookingDateInputValue,
    toBookingDateInputValue,
} from './bookingFormat';

function sampleBooking(overrides: Partial<Booking> = {}): Booking {
    return {
        id: '11111111-1111-1111-1111-111111111111',
        client_id: '22222222-2222-2222-2222-222222222222',
        vehicle: {
            id: '33333333-3333-3333-3333-333333333333',
            make: 'Toyota',
            model: 'Camry',
            year: 2018,
            plate: 'A123BC77',
            created_at: '2030-07-01T09:00:00Z',
        },
        service: {
            id: '44444444-4444-4444-4444-444444444444',
            name: 'Диагностика',
            price: '1500.00',
            duration_minutes: 60,
        },
        starts_at: '2030-07-12T07:00:00Z',
        ends_at: '2030-07-12T08:00:00Z',
        status: 'pending',
        mechanic_id: null,
        created_at: '2030-07-01T10:00:00Z',
        updated_at: '2030-07-01T10:00:00Z',
        ...overrides,
    };
}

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

    it('allows cancel only for future pending/confirmed', () => {
        const now = new Date('2030-07-12T06:00:00Z');
        expect(canCancelBooking(sampleBooking({ status: 'pending' }), now)).toBe(true);
        expect(canCancelBooking(sampleBooking({ status: 'confirmed' }), now)).toBe(true);
        expect(canCancelBooking(sampleBooking({ status: 'cancelled' }), now)).toBe(false);
        expect(
            canCancelBooking(
                sampleBooking({ status: 'pending', starts_at: '2030-07-12T05:00:00Z' }),
                now,
            ),
        ).toBe(false);
    });
});
