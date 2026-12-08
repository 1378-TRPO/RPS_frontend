import type { Invoice } from '@/types/invoice';

import { api } from './api';

export const billingService = {
    async markInvoicePaid(invoiceId: string): Promise<Invoice> {
        const { data } = await api.patch<Invoice>(`/manager/invoices/${invoiceId}/mark-paid`);
        return data;
    },

    async getMyInvoices(): Promise<Invoice[]> {
        const { data } = await api.get<Invoice[]>('/invoices/me');
        return data;
    },
};
