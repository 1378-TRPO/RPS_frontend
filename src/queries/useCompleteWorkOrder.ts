import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/queries/keys';
import { workOrderService } from '@/services/workOrderService';

export function useCompleteWorkOrder() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (workOrderId: string) =>
            workOrderService.completeMechanicWorkOrder(workOrderId),
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: queryKeys.mechanicWorkOrdersRoot }),
                // BE-6.1 может создать счет в ответе manager bookings
                queryClient.invalidateQueries({ queryKey: queryKeys.managerBookingsRoot }),
            ]);
        },
    });
}
