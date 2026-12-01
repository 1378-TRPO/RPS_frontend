import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/queries/keys';
import { bookingService } from '@/services/bookingService';
import { isBookingDateInputValue } from '@/utils/bookingFormat';

export function useBookingSlots(serviceId: string | undefined, date: string) {
    const enabled = Boolean(serviceId) && isBookingDateInputValue(date);

    return useQuery({
        queryKey: queryKeys.bookingSlots(serviceId ?? '', date),
        queryFn: () => bookingService.getBookingSlots(serviceId!, date),
        enabled,
        retry: false,
    });
}
