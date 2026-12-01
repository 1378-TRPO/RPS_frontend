import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/queries/keys';
import { bookingService } from '@/services/bookingService';

export function useMyBookings() {
    return useQuery({
        queryKey: queryKeys.myBookings,
        queryFn: () => bookingService.getMyBookings(),
        retry: false,
    });
}
