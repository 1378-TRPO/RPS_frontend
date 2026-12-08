import { describe, expect, it } from 'vitest';

import { formatManagerComment, workOrderStatusLabel } from './workOrderFormat';

describe('workOrderFormat', () => {
    it('maps work order statuses', () => {
        expect(workOrderStatusLabel('scheduled')).toBe('Запланировано');
        expect(workOrderStatusLabel('in_progress')).toBe('В работе');
        expect(workOrderStatusLabel('done')).toBe('Готово');
    });

    it('shows placeholder for empty manager comment', () => {
        expect(formatManagerComment(null)).toBe('Комментарий не добавлен');
        expect(formatManagerComment('')).toBe('Комментарий не добавлен');
        expect(formatManagerComment('   ')).toBe('Комментарий не добавлен');
        expect(formatManagerComment('Проверить тормоза')).toBe('Проверить тормоза');
    });
});
