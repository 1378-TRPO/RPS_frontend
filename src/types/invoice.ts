export type InvoiceStatus = 'unpaid' | 'paid';

export type Invoice = {
    id: string;
    work_order_id: string;
    booking_id: string;
    service_name: string;
    /** Decimal snapshot; API может отдать строку */
    amount: string | number;
    status: InvoiceStatus;
    created_at: string;
    paid_at: string | null;
};
