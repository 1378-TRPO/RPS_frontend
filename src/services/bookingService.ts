import type { Booking, BookingSlot, CreateBookingRequest } from '@/types/booking';

import { api } from './api';

export const bookingService = {
    async createBooking(payload: CreateBookingRequest): Promise<Booking> {
        const { data } = await api.post<Booking>('/bookings', payload);
        return data;
    },

    async getMyBookings(): Promise<Booking[]> {
        const { data } = await api.get<Booking[]>('/bookings/me');
        return data;
    },

    async cancelBooking(bookingId: string): Promise<Booking> {
        const { data } = await api.post<Booking>(`/bookings/${bookingId}/cancel`);
        return data;
    },

    async getBookingSlots(serviceId: string, date: string): Promise<BookingSlot[]> {
        const { data } = await api.get<BookingSlot[]>('/booking-slots', {
            params: { service_id: serviceId, date },
        });
        return data;
    },
};
