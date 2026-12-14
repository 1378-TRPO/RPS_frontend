import { describe, expect, it } from 'vitest';

import {
    canCompleteWorkOrder,
    canStartWorkOrder,
    formatManagerComment,
    workOrderStatusLabel,
} from './workOrderFormat';

describe('workOrderFormat', () => {
    it('maps work order statuses', () => {
        expect(workOrderStatusLabel('scheduled')).toBe('Запланировано');
        expect(workOrderStatusLabel('in_progress')).toBe('В работе');
        expect(workOrderStatusLabel('done')).toBe('Готово');
    });

    it('allows start only for scheduled', () => {
        expect(canStartWorkOrder('scheduled')).toBe(true);
        expect(canStartWorkOrder('in_progress')).toBe(false);
        expect(canStartWorkOrder('done')).toBe(false);
    });

    it('allows complete only for in_progress', () => {
        expect(canCompleteWorkOrder('scheduled')).toBe(false);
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
