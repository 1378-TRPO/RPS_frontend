import { describe, expect, it } from 'vitest';

import { formatInvoiceAmount, invoiceStatusLabel } from './invoiceFormat';

describe('invoiceFormat', () => {
    it('formats invoice amount as RUB', () => {
        expect(formatInvoiceAmount('1250.50')).toContain('1');
        expect(formatInvoiceAmount('1250.50')).toContain('250');
    });

    it('maps invoice statuses', () => {
        expect(invoiceStatusLabel('unpaid')).toBe('Не оплачен');
        expect(invoiceStatusLabel('paid')).toBe('Оплачен');
    });
});
