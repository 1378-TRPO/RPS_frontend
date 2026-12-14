import type {
    BookingParticipant,
    BookingServiceSnapshot,
    BookingSlot,
    BookingStatus,
    VehicleSummary,
} from '@/types/booking';

export type WorkloadBookingStatus = Extract<BookingStatus, 'pending' | 'confirmed'>;

export type WorkloadBooking = BookingSlot & {
    id: string;
    status: WorkloadBookingStatus;
    mechanic_id: string | null;
    client: BookingParticipant;
    vehicle: VehicleSummary;
    service: BookingServiceSnapshot;
};

export type WorkloadFreeInterval = BookingSlot & {
    slot_starts: string[];
};

export type ManagerWorkload = {
    date: string;
    timezone: string;
    slot_step_minutes: number;
    working_hours: BookingSlot | null;
    mechanics: BookingParticipant[];
    bookings: WorkloadBooking[];
    busy_intervals: BookingSlot[];
    free_intervals: WorkloadFreeInterval[];
};
