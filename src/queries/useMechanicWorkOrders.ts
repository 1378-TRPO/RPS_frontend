import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/queries/keys';
import { workOrderService } from '@/services/workOrderService';
import { isBookingDateInputValue } from '@/utils/bookingFormat';

export function useMechanicWorkOrders(date: string) {
    const enabled = isBookingDateInputValue(date);

    return useQuery({
        queryKey: queryKeys.mechanicWorkOrders(date),
        queryFn: () => workOrderService.getMechanicWorkOrders(date),
        enabled,
        retry: false,
    });
}
