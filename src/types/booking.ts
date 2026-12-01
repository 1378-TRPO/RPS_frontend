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
