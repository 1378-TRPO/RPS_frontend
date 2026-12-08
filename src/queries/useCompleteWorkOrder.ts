import { useMutation, useQueryClient } from '@tanstack/react-query';

import { workOrderService } from '@/services/workOrderService';

export function useCompleteWorkOrder() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (workOrderId: string) =>
            workOrderService.completeMechanicWorkOrder(workOrderId),
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ['mechanic', 'work-orders'] }),
                // BE-6.1 может создать счет; ключи менеджерских счетов появятся в FE-6.x
                queryClient.invalidateQueries({ queryKey: ['manager', 'invoices'] }),
            ]);
        },
    });
}
