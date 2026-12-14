import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/queries/keys';
import { workOrderService } from '@/services/workOrderService';

export function useStartWorkOrder() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (workOrderId: string) => workOrderService.startMechanicWorkOrder(workOrderId),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: queryKeys.mechanicWorkOrdersRoot });
        },
    });
}
