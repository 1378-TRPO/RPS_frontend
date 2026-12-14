import { describe, expect, it } from 'vitest';

import { intervalPlacement, workloadHourMarks } from './workloadFormat';

describe('workloadFormat', () => {
    const window = {
        starts_at: '2030-07-12T09:00:00+03:00',
        ends_at: '2030-07-12T12:00:00+03:00',
    };

    it('places interval inside working hours', () => {
        const placement = intervalPlacement(
            '2030-07-12T10:00:00+03:00',
            '2030-07-12T11:00:00+03:00',
            window,
        );
        expect(placement).not.toBeNull();
        expect(placement!.leftPct).toBeCloseTo(33.333, 2);
        expect(placement!.widthPct).toBeCloseTo(33.333, 2);
    });

    it('clips interval that starts before window', () => {
        const placement = intervalPlacement(
            '2030-07-12T08:00:00+03:00',
            '2030-07-12T10:00:00+03:00',
            window,
        );
        expect(placement?.leftPct).toBe(0);
        expect(placement?.widthPct).toBeCloseTo(33.333, 2);
    });

    it('returns null when interval is outside window', () => {
        expect(
            intervalPlacement('2030-07-12T07:00:00+03:00', '2030-07-12T08:00:00+03:00', window),
        ).toBeNull();
    });

    it('builds hour marks from slot step', () => {
        const marks = workloadHourMarks(window, 60);
        expect(marks[0]).toBe(window.starts_at);
        expect(marks[marks.length - 1]).toBe(window.ends_at);
        expect(marks.length).toBeGreaterThan(2);
    });
});
