import type { BookingServiceSnapshot, VehicleSummary } from '@/types/booking';

export type WorkOrderStatus = 'scheduled' | 'in_progress' | 'done';

/** Клиент в WorkOrder: только id и имя (без email) */
export type WorkOrderClient = {
    id: string;
    name: string | null;
};

export type WorkOrder = {
    id: string;
    booking_id: string;
    mechanic_id: string;
    status: WorkOrderStatus;
    starts_at: string;
    ends_at: string;
    /** Комментарий менеджера; null если не задан */
    manager_comment: string | null;
    client: WorkOrderClient;
    vehicle: VehicleSummary;
    service: BookingServiceSnapshot;
    created_at: string;
    updated_at: string;
    completed_at: string | null;
};
