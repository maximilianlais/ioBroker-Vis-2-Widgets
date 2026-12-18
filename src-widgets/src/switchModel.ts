export function isSwitchOn(value: unknown): boolean {
    if (value === true || value === 1) {
        return true;
    }

    return typeof value === 'string' && ['true', '1', 'on'].includes(value.trim().toLowerCase());
}

export function getNextSwitchValue(value: unknown): boolean | number | string {
    const isOn = isSwitchOn(value);

    if (typeof value === 'number') {
        return isOn ? 0 : 1;
    }

    if (typeof value === 'string') {
        const normalized = value.trim().toLowerCase();
        if (normalized === '0' || normalized === '1') {
            return isOn ? '0' : '1';
        }
        if (normalized === 'on' || normalized === 'off') {
            return isOn ? 'off' : 'on';
        }
        return isOn ? 'false' : 'true';
    }

    return !isOn;
}

export function getPercent(value: unknown, fallback: number, min: number, max: number): number {
    const parsed = typeof value === 'number' ? value : Number(value);
    return Number.isFinite(parsed) ? Math.min(max, Math.max(min, parsed)) : fallback;
}

export function getFontSize(value: unknown, fallback: number): number {
    return getPercent(value, fallback, 8, 96);
}

export function getHexColor(value: unknown, fallback: string): string {
    return typeof value === 'string' && /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(value)
        ? value
        : fallback;
}
