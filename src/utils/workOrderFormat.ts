import type { WorkOrderStatus } from '@/types/workOrder';

export function workOrderStatusLabel(status: WorkOrderStatus): string {
    switch (status) {
        case 'scheduled':
            return 'Запланировано';
        case 'in_progress':
            return 'В работе';
        case 'done':
            return 'Готово';
        default:
            return status;
    }
}

/** Начать можно только из scheduled → in_progress. */
export function canStartWorkOrder(status: WorkOrderStatus): boolean {
    return status === 'scheduled';
}

/** Завершить можно только из in_progress → done. */
export function canCompleteWorkOrder(status: WorkOrderStatus): boolean {
    return status === 'in_progress';
}

export function formatManagerComment(comment: string | null | undefined): string {
    const trimmed = comment?.trim();
    if (!trimmed) {
        return 'Комментарий не добавлен';
    }
    return trimmed;
}
