import { Badge, Stack, Text } from '@mantine/core';

import type { Invoice } from '@/types/invoice';
import { formatBookingDateTime } from '@/utils/bookingFormat';
import { formatInvoiceAmount, invoiceStatusLabel } from '@/utils/invoiceFormat';

function invoiceStatusColor(status: Invoice['status']): string {
    return status === 'paid' ? 'mist' : 'clay';
}

type InvoiceSummaryProps = {
    invoice: Invoice | null | undefined;
    /** Показывать блок даже если счета нет */
    showEmpty?: boolean;
    emptyLabel?: string;
};

export function InvoiceSummary({
    invoice,
    showEmpty = true,
    emptyLabel = 'Счет не создан',
}: InvoiceSummaryProps) {
    if (!invoice) {
        if (!showEmpty) {
            return null;
        }
        return (
            <Text size="sm" c="dimmed">
                {emptyLabel}
            </Text>
        );
    }

    return (
        <Stack gap={4}>
            <Text size="sm" fw={600}>
                Счет
            </Text>
            <Text size="sm">{invoice.service_name}</Text>
            <Text size="sm">{formatInvoiceAmount(invoice.amount)}</Text>
            <Badge color={invoiceStatusColor(invoice.status)} variant="light" w="fit-content">
                {invoiceStatusLabel(invoice.status)}
            </Badge>
            <Text size="sm" c="dimmed">
                Создан: {formatBookingDateTime(invoice.created_at)}
            </Text>
            {invoice.paid_at ? (
                <Text size="sm" c="dimmed">
                    Оплачен: {formatBookingDateTime(invoice.paid_at)}
                </Text>
            ) : null}
        </Stack>
    );
}
