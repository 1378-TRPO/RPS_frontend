import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/queries/keys';
import { bookingService } from '@/services/bookingService';
import type { BookingStatus } from '@/types/booking';
import { isBookingDateInputValue } from '@/utils/bookingFormat';

export function useManagerBookings(date: string, status: BookingStatus | '') {
    const dateFilter = isBookingDateInputValue(date) ? date : undefined;
    const statusFilter = status || undefined;

    return useQuery({
        queryKey: queryKeys.managerBookings(dateFilter ?? '', statusFilter ?? ''),
        queryFn: () =>
            bookingService.getManagerBookings({
                date: dateFilter,
                status: statusFilter,
            }),
        retry: false,
    });
}

export function useManagerMechanics() {
    return useQuery({
        queryKey: queryKeys.managerMechanics,
        queryFn: () => bookingService.getManagerMechanics(),
        retry: false,
    });
}
