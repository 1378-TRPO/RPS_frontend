import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/queries/keys';
import { billingService } from '@/services/billingService';

export function useMyInvoices() {
    return useQuery({
        queryKey: queryKeys.myInvoices,
        queryFn: () => billingService.getMyInvoices(),
        retry: false,
    });
}
