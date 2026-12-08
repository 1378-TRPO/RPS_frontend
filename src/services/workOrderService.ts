import type { WorkOrder } from '@/types/workOrder';

import { api } from './api';

export const workOrderService = {
    async getMechanicWorkOrders(date: string): Promise<WorkOrder[]> {
        const { data } = await api.get<WorkOrder[]>('/mechanic/work-orders', {
            params: { date },
        });
        return data;
    },
};
