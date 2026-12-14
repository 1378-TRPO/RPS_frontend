import type {
    Booking,
    BookingParticipant,
    BookingSlot,
    CreateBookingRequest,
    ManagerBooking,
    ManagerBookingsQuery,
} from '@/types/booking';
import type { ManagerWorkload } from '@/types/workload';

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

    async getManagerBookings(query: ManagerBookingsQuery = {}): Promise<ManagerBooking[]> {
        const { data } = await api.get<ManagerBooking[]>('/manager/bookings', {
            params: {
                ...(query.date ? { date: query.date } : {}),
                ...(query.status ? { status: query.status } : {}),
            },
        });
        return data;
    },

    async getManagerMechanics(): Promise<BookingParticipant[]> {
        const { data } = await api.get<BookingParticipant[]>('/manager/bookings/mechanics');
        return data;
    },

    async confirmManagerBooking(bookingId: string): Promise<ManagerBooking> {
        const { data } = await api.patch<ManagerBooking>(`/manager/bookings/${bookingId}/confirm`);
        return data;
    },

    async assignManagerMechanic(bookingId: string, mechanicId: string): Promise<ManagerBooking> {
        const { data } = await api.patch<ManagerBooking>(
            `/manager/bookings/${bookingId}/mechanic`,
            { mechanic_id: mechanicId },
        );
        return data;
    },

    async getManagerWorkload(date: string): Promise<ManagerWorkload> {
        const { data } = await api.get<ManagerWorkload>('/manager/workload', {
            params: { date },
        });
        return data;
    },
};
