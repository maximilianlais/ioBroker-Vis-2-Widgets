export const periods = [
    ['1h', 1],
    ['6h', 6],
    ['12h', 12],
    ['24h', 24],
    ['3d', 72],
    ['7d', 168],
    ['30d', 720],
];

export function historyOptions(instance, period, end = Date.now()) {
    const hours = periods.find(([key]) => key === period)?.[1] ?? 24;
    const duration = hours * 60 * 60 * 1000;
    return historyOptionsForRange(instance, end - duration, end);
}

export function historyOptionsForRange(instance, start, end) {
    const duration = end - start;
    return {
        instance,
        start,
        end,
        aggregate: duration > 60 * 60 * 1000 ? 'minmax' : 'none',
        count: 2000,
        from: false,
        ack: false,
        q: false,
        addId: false,
    };
}

export function chartSegments(values, start, end) {
    const points = values
        .filter(point => Number.isFinite(Number(point.ts)) && point.ts >= start && point.ts <= end)
        .sort((a, b) => a.ts - b.ts);
    const numbers = points.filter(point => point.val !== null && point.val !== undefined && point.val !== '' && Number.isFinite(Number(point.val)));
    if (!numbers.length) {
        return { segments: [], min: null, max: null };
    }
    const min = Math.min(...numbers.map(point => Number(point.val)));
    const max = Math.max(...numbers.map(point => Number(point.val)));
    const span = max - min || 1;
    const segments = [];
    let segment = [];
    for (const point of points) {
        if (point.val === null || point.val === undefined || point.val === '' || !Number.isFinite(Number(point.val))) {
            if (segment.length) segments.push(segment);
            segment = [];
        } else {
            segment.push([((point.ts - start) / (end - start)) * 100, max === min ? 50 : 95 - ((Number(point.val) - min) / span) * 90]);
        }
    }
    if (segment.length) segments.push(segment);
    return { segments, min, max };
}
