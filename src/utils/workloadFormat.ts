import type { BookingSlot } from '@/types/booking';

/** Доля интервала внутри окна рабочих часов для позиционирования на шкале. */
export function intervalPlacement(
    startsAt: string,
    endsAt: string,
    window: BookingSlot,
): { leftPct: number; widthPct: number } | null {
    const start = new Date(startsAt).getTime();
    const end = new Date(endsAt).getTime();
    const winStart = new Date(window.starts_at).getTime();
    const winEnd = new Date(window.ends_at).getTime();

    if (
        Number.isNaN(start) ||
        Number.isNaN(end) ||
        Number.isNaN(winStart) ||
        Number.isNaN(winEnd) ||
        winEnd <= winStart ||
        end <= start
    ) {
        return null;
    }

    const clippedStart = Math.max(start, winStart);
    const clippedEnd = Math.min(end, winEnd);
    if (clippedEnd <= clippedStart) {
        return null;
    }

    const span = winEnd - winStart;
    const leftPct = ((clippedStart - winStart) / span) * 100;
    const widthPct = ((clippedEnd - clippedStart) / span) * 100;
    return {
        leftPct: Math.max(0, Math.min(100, leftPct)),
        widthPct: Math.max(0.5, Math.min(100 - leftPct, widthPct)),
    };
}

/** Метки часов для шкалы по шагу слота; границы из working_hours API. */
export function workloadHourMarks(window: BookingSlot, stepMinutes: number): string[] {
    const start = new Date(window.starts_at).getTime();
    const end = new Date(window.ends_at).getTime();
    const stepMs = Math.max(1, stepMinutes) * 60_000;
    if (Number.isNaN(start) || Number.isNaN(end) || end <= start) {
        return [];
    }

    const marks: string[] = [window.starts_at];
    for (let t = start + stepMs; t < end; t += stepMs) {
        marks.push(new Date(t).toISOString());
        if (marks.length > 96) {
            break;
        }
    }
    marks.push(window.ends_at);
    return marks;
}
