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

export function formatManagerComment(comment: string | null | undefined): string {
    const trimmed = comment?.trim();
    if (!trimmed) {
        return 'Комментарий не добавлен';
    }
    return trimmed;
}
