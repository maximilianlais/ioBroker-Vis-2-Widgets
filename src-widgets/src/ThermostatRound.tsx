import React from 'react';

import { Dialog, DialogContent, DialogTitle, IconButton } from '@mui/material';
import { Add as IconPlus, Close as IconClose, Remove as IconMinus } from '@mui/icons-material';

import type { RxRenderWidgetProps, RxWidgetInfo, VisRxWidgetProps, VisRxWidgetState } from '@iobroker/types-vis-2';
import type VisRxWidget from '@iobroker/types-vis-2/visRxWidget';

const HISTORY_ADAPTERS = ['history', 'sql', 'influxdb'];
const LIVE_BUFFER_MAX = 500;
const SEND_DELAY_MS = 700;

type RxData = {
    'oid-actual': string;
    'oid-target': string;
    unit: string;
    digits: number;
    min: number;
    max: number;
    step: number;
    'color-min': string;
    'color-max': string;
    'font-size-target': number;
    'color-target': string;
    'font-size-actual': number;
    'color-actual': string;
    popupWidth: number;
    popupHeight: number;
    longPressMs: number;
    trendHours: number;
    historyInstance: string;
};

interface ThermostatState extends VisRxWidgetState {
    showControl: boolean;
    showTrend: boolean;
    pending: number | null;
    trend: { ts: number; val: number }[] | null;
}

type Point = { ts: number; val: number };

const isSet = (oid?: string): boolean => !!oid && oid !== 'nothing_selected';
const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v));

// Gauge geometry: half circle from the left (180°) over the top to the right (0°)
const GAUGE = { w: 300, h: 190, cx: 150, cy: 160, r: 120 };

function polar(angleDeg: number, r = GAUGE.r): { x: number; y: number } {
    const a = (angleDeg * Math.PI) / 180;
    return { x: GAUGE.cx + r * Math.cos(a), y: GAUGE.cy - r * Math.sin(a) };
}

function arcPath(fromFraction: number, toFraction: number): string {
    const a1 = polar(180 - fromFraction * 180);
    const a2 = polar(180 - toFraction * 180);
    return `M ${a1.x} ${a1.y} A ${GAUGE.r} ${GAUGE.r} 0 0 1 ${a2.x} ${a2.y}`;
}

export default class ThermostatRound extends (window.visRxWidget as typeof VisRxWidget)<RxData, ThermostatState> {
    private pressTimer: ReturnType<typeof setTimeout> | undefined;
    private longPressed = false;
    private sendTimer: ReturnType<typeof setTimeout> | undefined;
    private live: Point[] = [];
    private lastLive: number | undefined;
    private dragging = false;
    private gaugeRef: React.RefObject<SVGSVGElement | null> = React.createRef();

    constructor(props: VisRxWidgetProps) {
        super(props);
        this.state = { ...this.state, showControl: false, showTrend: false, pending: null, trend: null };
    }

    static getI18nPrefix(): string {
        return 'vis_2_widgets_thermostat_';
    }

    static getWidgetInfo(): RxWidgetInfo {
        const hasActual = '!data["oid-actual"] || data["oid-actual"] === "nothing_selected"';
        return {
            id: 'tplThermostatRound',
            visSet: 'vis-2-widgets-thermostat',
            visSetLabel: 'set_label',
            visSetColor: '#0783ff',
            visWidgetLabel: 'thermostat_round',
            visName: 'Thermostat',
            visAttrs: [
                {
                    name: 'common',
                    fields: [
                        { name: 'oid-actual', label: 'Actual temperature (OID)', type: 'id' },
                        { name: 'oid-target', label: 'Target temperature (OID)', type: 'id' },
                        { name: 'unit', label: 'Unit', type: 'text', default: '°C', noButton: true },
                        { name: 'digits', label: 'Digits after comma', type: 'number', min: 0, max: 3, default: 1 },
                    ],
                },
                {
                    name: 'range',
                    label: 'Range',
                    fields: [
                        { name: 'min', label: 'Minimum (cold)', type: 'number', default: 5 },
                        { name: 'max', label: 'Maximum (hot)', type: 'number', default: 30 },
                        { name: 'step', label: 'Step size', type: 'number', min: 0.01, default: 0.5 },
                        { name: 'color-min', label: 'Color cold', type: 'color', default: '#2a7bff' },
                        { name: 'color-max', label: 'Color hot', type: 'color', default: '#ff4a1c' },
                    ],
                },
                {
                    name: 'widget',
                    label: 'Widget text',
                    fields: [
                        { name: 'font-size-target', label: 'Target font size (px)', type: 'slider', min: 8, max: 120, default: 36 },
                        { name: 'color-target', label: 'Target color', type: 'color', default: '#f3b11f' },
                        { name: 'font-size-actual', label: 'Actual font size (px)', type: 'slider', min: 8, max: 120, default: 20 },
                        { name: 'color-actual', label: 'Actual color', type: 'color', default: '#4d86ff' },
                    ],
                },
                {
                    name: 'popup',
                    label: 'Popup',
                    fields: [
                        { name: 'popupWidth', label: 'Popup width (px)', type: 'number', min: 200, default: 420 },
                        { name: 'popupHeight', label: 'Popup height (px)', type: 'number', min: 200, default: 380 },
                        { name: 'longPressMs', label: 'Long press duration (ms)', type: 'number', min: 200, default: 600 },
                    ],
                },
                {
                    name: 'trend',
                    label: 'Trend',
                    fields: [
                        { name: 'trendHours', label: 'Trend interval (hours)', type: 'number', min: 1, default: 12, hidden: hasActual },
                        { name: 'historyInstance', label: 'History instance (empty = auto)', type: 'text', noButton: true, hidden: hasActual },
                    ],
                },
            ],
            visDefaultStyle: { width: 200, height: 120, position: 'relative' },
            visPrev: 'widgets/vis-2-widgets-thermostat/img/vis-2-widgets-thermostat.svg',
        } as const;
    }

    getWidgetInfo(): RxWidgetInfo {
        return ThermostatRound.getWidgetInfo();
    }

    componentWillUnmount(): void {
        clearTimeout(this.pressTimer);
        clearTimeout(this.sendTimer);
        super.componentWillUnmount();
    }

    private num(oid: string | undefined): number | null {
        if (!isSet(oid)) {
            return null;
        }
        const v = this.state.values[`${oid}.val`];
        const n = typeof v === 'number' ? v : parseFloat(String(v));
        return Number.isFinite(n) ? n : null;
    }

    private fmt(v: number | null): string {
        if (v === null) {
            return '--';
        }
        const digits = Number.isFinite(Number(this.state.rxData.digits)) ? Number(this.state.rxData.digits) : 1;
        return `${v.toFixed(digits)}${this.state.rxData.unit ?? ''}`;
    }

    private getRange(): { min: number; max: number; step: number } {
        const min = Number(this.state.rxData.min ?? 5);
        const maxRaw = Number(this.state.rxData.max ?? 30);
        const step = Number(this.state.rxData.step) > 0 ? Number(this.state.rxData.step) : 0.5;
        return { min, max: maxRaw > min ? maxRaw : min + 1, step };
    }

    private snap(value: number): number {
        const { min, max, step } = this.getRange();
        const snapped = min + Math.round((value - min) / step) * step;
        return Number(clamp(snapped, min, max).toFixed(4));
    }

    private recordLive(actual: number | null): void {
        if (actual !== null && actual !== this.lastLive) {
            this.lastLive = actual;
            this.live.push({ ts: Date.now(), val: actual });
            if (this.live.length > LIVE_BUFFER_MAX) {
                this.live.shift();
            }
        }
    }

    private scheduleSend(value: number): void {
        this.setState({ pending: value });
        clearTimeout(this.sendTimer);
        this.sendTimer = setTimeout(() => {
            this.props.context.setValue(this.state.rxData['oid-target'], value);
            this.setState({ pending: null });
        }, SEND_DELAY_MS);
    }

    private change(direction: 1 | -1): void {
        const { min, max, step } = this.getRange();
        const base = this.state.pending ?? this.num(this.state.rxData['oid-target']) ?? min;
        this.scheduleSend(this.snap(clamp(base + direction * step, min, max)));
    }

    private dragTo(e: React.PointerEvent<SVGSVGElement>): void {
        const svg = this.gaugeRef.current;
        if (!svg) {
            return;
        }
        const rect = svg.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * GAUGE.w - GAUGE.cx;
        const y = GAUGE.cy - ((e.clientY - rect.top) / rect.height) * GAUGE.h;
        let angle = (Math.atan2(y, x) * 180) / Math.PI; // 180 .. 0 on the top half
        if (angle < 0) {
            angle = x < 0 ? 180 : 0;
        }
        const { min, max } = this.getRange();
        this.scheduleSend(this.snap(min + ((180 - angle) / 180) * (max - min)));
    }

    private async loadTrend(): Promise<void> {
        const oid = this.state.rxData['oid-actual'];
        if (!isSet(oid)) {
            return;
        }
        const hours = Number(this.state.rxData.trendHours) > 0 ? Number(this.state.rxData.trendHours) : 12;
        const end = Date.now();
        const start = end - hours * 3600_000;
        let points: Point[] = [];
        try {
            const socket = this.props.context.socket;
            let instance = this.state.rxData.historyInstance;
            if (!instance) {
                const obj = (await socket.getObject(oid)) as ioBroker.StateObject | null | undefined;
                const custom = obj?.common?.custom ?? {};
                const def = this.props.context.systemConfig?.common?.defaultHistory;
                instance =
                    (def && custom[def] ? def : Object.keys(custom).find(i => HISTORY_ADAPTERS.includes(i.split('.')[0]))) ??
                    '';
            }
            if (instance) {
                const result = (await socket.getHistory(oid, {
                    instance,
                    start,
                    end,
                    step: Math.max(60_000, Math.round((end - start) / 200)),
                    aggregate: 'average',
                    from: false,
                    ack: false,
                    q: false,
                    addId: false,
                } as ioBroker.GetHistoryOptions)) as ioBroker.State[] | undefined;
                points = (result ?? [])
                    .filter(s => typeof s.val === 'number' && Number.isFinite(s.val))
                    .map(s => ({ ts: s.ts, val: s.val as number }));
            }
        } catch {
            // fall back to live values below
        }
        if (points.length < 2) {
            points = this.live.filter(p => p.ts >= start);
        }
        this.setState({ trend: points });
    }

    private onPointerDown = (): void => {
        this.longPressed = false;
        clearTimeout(this.pressTimer);
        const ms = Number(this.state.rxData.longPressMs) > 0 ? Number(this.state.rxData.longPressMs) : 600;
        this.pressTimer = setTimeout(() => {
            this.longPressed = true;
            this.setState({ showTrend: true, trend: null }, () => void this.loadTrend());
        }, ms);
    };

    private onPointerUp = (): void => {
        clearTimeout(this.pressTimer);
        if (!this.longPressed) {
            this.setState({ showControl: true });
        }
    };

    private onPointerCancel = (): void => {
        clearTimeout(this.pressTimer);
        this.longPressed = true;
    };

    private renderControl(actual: number | null, target: number | null): React.JSX.Element {
        const { min, max } = this.getRange();
        const { rxData } = this.state;
        const shown = this.state.pending ?? target;
        const fraction = shown === null ? 0 : clamp((shown - min) / (max - min), 0, 1);
        const knob = polar(180 - fraction * 180);
        const gradId = `grad-${this.props.id}`;
        const iconSize = Math.min(72, Math.max(40, Number(rxData.popupWidth) / 6));

        return (
            <Dialog
                open
                onClose={() => this.setState({ showControl: false })}
                slotProps={{
                    paper: {
                        style: {
                            width: Number(rxData.popupWidth) || 420,
                            height: Number(rxData.popupHeight) || 380,
                            maxWidth: '95vw',
                            maxHeight: '95vh',
                            margin: 8,
                        },
                    },
                }}
            >
                <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span>{ThermostatRound.t('temperature_target')}</span>
                    <IconButton onClick={() => this.setState({ showControl: false })} aria-label="close">
                        <IconClose />
                    </IconButton>
                </DialogTitle>
                <DialogContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                    <IconButton
                        aria-label="decrease"
                        onClick={() => this.change(-1)}
                        sx={{ border: '1px solid', width: iconSize, height: iconSize, flexShrink: 0 }}
                    >
                        <IconMinus fontSize="large" />
                    </IconButton>
                    <svg
                        ref={this.gaugeRef}
                        viewBox={`0 0 ${GAUGE.w} ${GAUGE.h}`}
                        style={{ flex: 1, minWidth: 0, maxHeight: '100%', touchAction: 'none', userSelect: 'none' }}
                        onPointerDown={e => {
                            this.dragging = true;
                            e.currentTarget.setPointerCapture(e.pointerId);
                            this.dragTo(e);
                        }}
                        onPointerMove={e => this.dragging && this.dragTo(e)}
                        onPointerUp={() => (this.dragging = false)}
                        onPointerCancel={() => (this.dragging = false)}
                    >
                        <defs>
                            <linearGradient id={gradId} gradientUnits="userSpaceOnUse" x1={GAUGE.cx - GAUGE.r} y1="0" x2={GAUGE.cx + GAUGE.r} y2="0">
                                <stop offset="0" stopColor={rxData['color-min'] || '#2a7bff'} />
                                <stop offset="1" stopColor={rxData['color-max'] || '#ff4a1c'} />
                            </linearGradient>
                        </defs>
                        <path d={arcPath(0, 1)} fill="none" stroke={`url(#${gradId})`} strokeWidth="18" strokeLinecap="round" opacity="0.35" />
                        {fraction > 0 ? (
                            <path d={arcPath(0, fraction)} fill="none" stroke={`url(#${gradId})`} strokeWidth="18" strokeLinecap="round" />
                        ) : null}
                        <circle cx={knob.x} cy={knob.y} r="13" fill="#fff" stroke={rxData['color-target'] || '#f3b11f'} strokeWidth="4" />
                        <text x={polar(180, GAUGE.r).x} y={GAUGE.cy + 22} textAnchor="middle" fontSize="13" fill="currentColor">
                            {this.fmtRaw(min)}
                        </text>
                        <text x={polar(0, GAUGE.r).x} y={GAUGE.cy + 22} textAnchor="middle" fontSize="13" fill="currentColor">
                            {this.fmtRaw(max)}
                        </text>
                        <text x={GAUGE.cx} y={GAUGE.cy - 40} textAnchor="middle" fontSize="44" fontWeight="bold" fill={rxData['color-target'] || '#f3b11f'}>
                            {this.fmt(shown)}
                        </text>
                        <text x={GAUGE.cx} y={GAUGE.cy - 8} textAnchor="middle" fontSize="20" fill={rxData['color-actual'] || '#4d86ff'}>
                            {this.fmt(actual)}
                        </text>
                    </svg>
                    <IconButton
                        aria-label="increase"
                        onClick={() => this.change(1)}
                        sx={{ border: '1px solid', width: iconSize, height: iconSize, flexShrink: 0 }}
                    >
                        <IconPlus fontSize="large" />
                    </IconButton>
                </DialogContent>
            </Dialog>
        );
    }

    private fmtRaw(v: number): string {
        return String(Number(v.toFixed(2)));
    }

    private renderTrend(): React.JSX.Element {
        const { rxData } = this.state;
        const hours = Number(rxData.trendHours) > 0 ? Number(rxData.trendHours) : 12;
        const end = Date.now();
        const start = end - hours * 3600_000;
        const data = (this.state.trend ?? []).filter(p => p.ts >= start);
        const W = 400;
        const H = 220;
        const pad = { l: 40, r: 12, t: 12, b: 26 };
        let body: React.JSX.Element;
        if (this.state.trend === null || data.length < 2) {
            body = (
                <text x={W / 2} y={H / 2} textAnchor="middle" fill="currentColor" opacity="0.6">
                    {this.state.trend === null ? '…' : ThermostatRound.t('no_trend_data')}
                </text>
            );
        } else {
            let lo = Math.min(...data.map(p => p.val));
            let hi = Math.max(...data.map(p => p.val));
            if (hi - lo < 1) {
                lo -= 0.5;
                hi += 0.5;
            }
            const x = (ts: number): number => pad.l + ((ts - start) / (end - start)) * (W - pad.l - pad.r);
            const y = (v: number): number => H - pad.b - ((v - lo) / (hi - lo)) * (H - pad.t - pad.b);
            const line = data.map((p, i) => `${i ? 'L' : 'M'} ${x(p.ts).toFixed(1)} ${y(p.val).toFixed(1)}`).join(' ');
            const ticks = [lo, (lo + hi) / 2, hi];
            body = (
                <>
                    {ticks.map(t => (
                        <g key={t}>
                            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="currentColor" opacity="0.15" />
                            <text x={pad.l - 4} y={y(t) + 4} textAnchor="end" fontSize="11" fill="currentColor">
                                {t.toFixed(1)}
                            </text>
                        </g>
                    ))}
                    <text x={pad.l} y={H - 6} fontSize="11" fill="currentColor">
                        {new Date(start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </text>
                    <text x={W - pad.r} y={H - 6} textAnchor="end" fontSize="11" fill="currentColor">
                        {new Date(end).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </text>
                    <path d={line} fill="none" stroke={rxData['color-actual'] || '#4d86ff'} strokeWidth="2.5" strokeLinejoin="round" />
                </>
            );
        }
        return (
            <Dialog
                open
                onClose={() => this.setState({ showTrend: false })}
                slotProps={{
                    paper: {
                        style: {
                            width: Number(rxData.popupWidth) || 420,
                            height: Number(rxData.popupHeight) || 380,
                            maxWidth: '95vw',
                            maxHeight: '95vh',
                            margin: 8,
                        },
                    },
                }}
            >
                <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span>
                        {ThermostatRound.t('trend')} ({hours} h)
                    </span>
                    <IconButton onClick={() => this.setState({ showTrend: false })} aria-label="close">
                        <IconClose />
                    </IconButton>
                </DialogTitle>
                <DialogContent>
                    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: '100%' }}>
                        {body}
                    </svg>
                </DialogContent>
            </Dialog>
        );
    }

    renderWidgetBody(props: RxRenderWidgetProps): React.JSX.Element | React.JSX.Element[] | null {
        super.renderWidgetBody(props);
        const { rxData } = this.state;
        const actual = this.num(rxData['oid-actual']);
        const target = this.num(rxData['oid-target']);
        this.recordLive(actual);

        // The dialogs are siblings of the press area, because React events bubble through portals
        const content = (
            <div style={{ height: '100%', width: '100%' }}>
            <div
                style={{
                    height: '100%',
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    userSelect: 'none',
                    touchAction: 'manipulation',
                    WebkitTouchCallout: 'none',
                }}
                onPointerDown={this.onPointerDown}
                onPointerUp={this.onPointerUp}
                onPointerLeave={this.onPointerCancel}
                onPointerCancel={this.onPointerCancel}
                onContextMenu={e => e.preventDefault()}
            >
                <div
                    style={{
                        fontSize: Number(rxData['font-size-target']) || 36,
                        color: rxData['color-target'] || undefined,
                        lineHeight: 1.1,
                        fontWeight: 500,
                    }}
                >
                    {this.fmt(this.state.pending ?? target)}
                </div>
                <div
                    style={{
                        fontSize: Number(rxData['font-size-actual']) || 20,
                        color: rxData['color-actual'] || undefined,
                        lineHeight: 1.2,
                    }}
                >
                    {this.fmt(actual)}
                </div>
            </div>
                {this.state.showControl ? this.renderControl(actual, target) : null}
                {this.state.showTrend ? this.renderTrend() : null}
            </div>
        );

        return this.wrapContent(content, null, {
            height: 'calc(100% - 16px)',
            padding: 0,
            display: 'flex',
        });
    }
}
