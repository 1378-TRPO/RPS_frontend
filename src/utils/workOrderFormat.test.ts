import { describe, expect, it } from 'vitest';

import {
    canCompleteWorkOrder,
    formatManagerComment,
    workOrderStatusLabel,
} from './workOrderFormat';

describe('workOrderFormat', () => {
    it('maps work order statuses', () => {
        expect(workOrderStatusLabel('scheduled')).toBe('Запланировано');
        expect(workOrderStatusLabel('in_progress')).toBe('В работе');
        expect(workOrderStatusLabel('done')).toBe('Готово');
    });

    it('allows complete for unfinished statuses', () => {
        expect(canCompleteWorkOrder('scheduled')).toBe(true);
        expect(canCompleteWorkOrder('in_progress')).toBe(true);
        expect(canCompleteWorkOrder('done')).toBe(false);
    });

    it('shows placeholder for empty manager comment', () => {
        expect(formatManagerComment(null)).toBe('Комментарий не добавлен');
        expect(formatManagerComment('')).toBe('Комментарий не добавлен');
        expect(formatManagerComment('   ')).toBe('Комментарий не добавлен');
        expect(formatManagerComment('Проверить тормоза')).toBe('Проверить тормоза');
    });
});
