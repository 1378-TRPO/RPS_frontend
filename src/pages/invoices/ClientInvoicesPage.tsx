import {
    Alert,
    Anchor,
    Badge,
    Button,
    Center,
    Loader,
    Paper,
    Stack,
    Text,
    Title,
} from '@mantine/core';
import { IconAlertCircle, IconReceipt, IconRefresh } from '@tabler/icons-react';
import { Link } from 'react-router-dom';

import { useMyInvoices } from '@/queries/useMyInvoices';
import type { Invoice } from '@/types/invoice';
import { formatBookingDateTime } from '@/utils/bookingFormat';
import { formatInvoiceAmount, invoiceStatusLabel } from '@/utils/invoiceFormat';

import styles from './ClientInvoicesPage.module.css';

function statusColor(status: Invoice['status']): string {
    return status === 'paid' ? 'mist' : 'clay';
}

function InvoiceRow({ invoice }: { invoice: Invoice }) {
    return (
        <Paper className={styles.invoiceCard} p="lg" radius="lg">
            <Stack gap="xs">
                <div>
                    <Text fw={600}>{invoice.service_name}</Text>
                    <Text className={styles.meta}>{formatInvoiceAmount(invoice.amount)}</Text>
                </div>
                <Badge color={statusColor(invoice.status)} variant="light" w="fit-content">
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
                <Text size="sm">
                    Связанная запись:{' '}
                    <Anchor component={Link} to="/bookings">
                        открыть мои записи
                    </Anchor>
                </Text>
            </Stack>
        </Paper>
    );
}

export function ClientInvoicesPage() {
    const invoicesQuery = useMyInvoices();

    return (
        <div className={styles.page}>
            <Stack className={styles.layout} gap="lg">
                <div>
                    <Title order={2}>Счета</Title>
                    <Text c="dimmed" size="sm" mt={4}>
                        История ваших счетов после выполненных работ.
                    </Text>
                </div>

                {invoicesQuery.isLoading ? (
                    <Center py="md">
                        <Loader color="mist" />
                    </Center>
                ) : null}

                {invoicesQuery.isError ? (
                    <Stack gap="sm">
                        <Alert color="yellow" variant="light" icon={<IconAlertCircle size={16} />}>
                            Не удалось загрузить счета.
                        </Alert>
                        <Button
                            variant="light"
                            color="mist"
                            leftSection={<IconRefresh size={16} />}
                            onClick={() => {
                                void invoicesQuery.refetch();
                            }}
                            w={{ base: '100%', xs: 'auto' }}
                        >
                            Повторить
                        </Button>
                    </Stack>
                ) : null}

                {!invoicesQuery.isLoading &&
                !invoicesQuery.isError &&
                (invoicesQuery.data?.length ?? 0) === 0 ? (
                    <Alert color="mist" variant="light" icon={<IconReceipt size={16} />}>
                        Пока нет счетов. Они появятся после завершения работ по вашей записи.
                    </Alert>
                ) : null}

                {!invoicesQuery.isLoading &&
                !invoicesQuery.isError &&
                (invoicesQuery.data?.length ?? 0) > 0 ? (
                    <div className={styles.list}>
                        {invoicesQuery.data?.map((invoice) => (
                            <InvoiceRow key={invoice.id} invoice={invoice} />
                        ))}
                    </div>
                ) : null}
            </Stack>
        </div>
    );
}
