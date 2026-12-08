import type { InvoiceStatus } from '@/types/invoice';
import { formatServicePrice } from '@/utils/serviceFormat';

export function formatInvoiceAmount(amount: string | number): string {
    return formatServicePrice(amount);
}

export function invoiceStatusLabel(status: InvoiceStatus): string {
    switch (status) {
        case 'unpaid':
            return 'Не оплачен';
        case 'paid':
            return 'Оплачен';
        default:
            return status;
    }
}
