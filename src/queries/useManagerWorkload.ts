import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/queries/keys';
import { bookingService } from '@/services/bookingService';
import { isBookingDateInputValue } from '@/utils/bookingFormat';

export function useManagerWorkload(date: string) {
    const enabled = isBookingDateInputValue(date);

    return useQuery({
        queryKey: queryKeys.managerWorkload(date),
        queryFn: () => bookingService.getManagerWorkload(date),
        enabled,
        retry: false,
    });
}
