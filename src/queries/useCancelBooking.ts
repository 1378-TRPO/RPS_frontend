import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/queries/keys';
import { bookingService } from '@/services/bookingService';
import type { Booking } from '@/types/booking';

export function useCancelBooking() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (bookingId: string) => bookingService.cancelBooking(bookingId),
        onSuccess: (cancelled) => {
            queryClient.setQueryData<Booking[]>(queryKeys.myBookings, (current) => {
                if (!current) {
                    return [cancelled];
                }
                return current.map((item) => (item.id === cancelled.id ? cancelled : item));
            });
            void queryClient.invalidateQueries({ queryKey: queryKeys.myBookings });
            void queryClient.invalidateQueries({ queryKey: ['booking-slots'] });
        },
    });
}
