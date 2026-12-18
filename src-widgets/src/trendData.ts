import type { Connection } from '@iobroker/gui-components';

export type TrendPoint = { ts: number; val: number };

export class TrendConfigurationError extends Error {
    readonly translationKey: string;

    constructor(translationKey: string) {
        super(translationKey);
        this.translationKey = translationKey;
    }
}

export function selectSqlInstance(
    custom: Record<string, { enabled?: boolean }> | undefined,
    configured?: string,
    defaultHistory?: string,
): string | null {
    const isSql = (id: string): boolean => /^sql\.\d+$/.test(id);
    if (configured?.trim()) {
        return isSql(configured.trim()) ? configured.trim() : null;
    }
    const enabled = (id: string): boolean => isSql(id) && !!custom?.[id] && custom[id].enabled !== false;
    if (defaultHistory && enabled(defaultHistory)) {
        return defaultHistory;
    }
    return Object.keys(custom ?? {}).find(enabled) ?? null;
}

export function normalizeTrend(points: { ts: number; val: unknown }[], start: number, end: number): TrendPoint[] {
    return points
        .filter((point): point is TrendPoint =>
            !!point && typeof point.val === 'number' && Number.isFinite(point.val) &&
            Number.isFinite(point.ts) && point.ts >= start && point.ts <= end,
        )
        .sort((a, b) => a.ts - b.ts);
}

export async function loadSqlTrend(
    socket: Connection,
    oid: string,
    configured: string | undefined,
    defaultHistory: string | undefined,
    start: number,
    end: number,
): Promise<TrendPoint[]> {
    if (!oid || oid === 'nothing_selected') {
        throw new TrendConfigurationError('trend_no_oid');
    }
    const object = await socket.getObject(oid);
    const custom = object?.common?.custom as Record<string, { enabled?: boolean }> | undefined;
    const instance = selectSqlInstance(custom, configured, defaultHistory);
    if (!instance) {
        throw new TrendConfigurationError('trend_no_sql');
    }
    const result = await socket.getHistory(oid, {
        instance,
        start,
        end,
        aggregate: end - start > 3_600_000 ? 'minmax' : 'none',
        count: 2000,
        from: false,
        ack: false,
        q: false,
        addId: false,
    });
    if (!Array.isArray(result)) {
        throw new TrendConfigurationError('trend_invalid_response');
    }
    return normalizeTrend(result, start, end);
}
