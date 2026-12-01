import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/queries/keys';
import { bookingService } from '@/services/bookingService';

export function useBookingSlots(serviceId: string | undefined, date: string) {
    const enabled = Boolean(serviceId) && /^\d{4}-\d{2}-\d{2}$/.test(date);

    return useQuery({
        queryKey: queryKeys.bookingSlots(serviceId ?? '', date),
        queryFn: () => bookingService.getBookingSlots(serviceId!, date),
        enabled,
        retry: false,
    });
}
