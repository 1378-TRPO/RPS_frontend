import type { Invoice } from '@/types/invoice';
import type { Vehicle } from '@/types/vehicle';

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled';

export type BookingServiceSnapshot = {
    id: string;
    name: string;
    price: string | number;
    duration_minutes: number;
};

export type Booking = {
    id: string;
    client_id: string;
    vehicle: Vehicle;
    service: BookingServiceSnapshot;
    starts_at: string;
    ends_at: string;
    status: BookingStatus;
    mechanic_id: string | null;
    created_at: string;
    updated_at: string;
};

export type CreateBookingRequest = {
    service_id: string;
    vehicle_id: string;
    starts_at: string;
};

export type BookingSlot = {
    starts_at: string;
    ends_at: string;
};

export type BookingParticipant = {
    id: string;
    name: string | null;
    email: string;
};

export type VehicleSummary = {
    id: string;
    make: string;
    model: string;
    year: number;
    plate: string;
};

export type ManagerBooking = {
    id: string;
    client: BookingParticipant;
    vehicle: VehicleSummary;
    service: BookingServiceSnapshot;
    starts_at: string;
    ends_at: string;
    status: BookingStatus;
    mechanic: BookingParticipant | null;
    /** Счет после завершения работы; null/undefined пока не создан (BE-6.1) */
    invoice?: Invoice | null;
};

export type ManagerBookingsQuery = {
    date?: string;
    status?: BookingStatus;
};
