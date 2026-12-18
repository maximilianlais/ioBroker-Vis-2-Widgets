import React from 'react';

import { Dialog, DialogContent, DialogTitle, IconButton } from '@mui/material';
import { Add as IconPlus, Close as IconClose, Remove as IconMinus } from '@mui/icons-material';

import type { RxRenderWidgetProps, RxWidgetInfo, VisRxWidgetProps, VisRxWidgetState } from '@iobroker/types-vis-2';
import type VisRxWidget from '@iobroker/types-vis-2/visRxWidget';
import TemperatureTrend from './TemperatureTrend';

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
    boldText?: boolean;
    boldTitle?: boolean;
    boldTarget?: boolean;
    thermostatTitle: string;
    titleSize: number;
    titleAlign: 'left' | 'center' | 'right';
    titlePosition: 'top' | 'bottom';
    popupWidth: number;
    popupHeight: number;
    popupTextColor: string;
    minusPositionX?: number;
    minusPositionY?: number;
    plusPositionX?: number;
    plusPositionY?: number;
    trendWidth: number;
    trendHeight: number;
    trendFontSize: number;
    trendTextColor: string;
    longPressMs: number;
    trendHours: number;
    historyInstance: string;
};

interface ThermostatState extends VisRxWidgetState {
    showControl: boolean;
    showTrend: boolean;
    pending: number | null;
}

const isSet = (oid?: string): boolean => !!oid && oid !== 'nothing_selected';
const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v));
const positionPercent = (value?: number): number | undefined => {
    if (value == null || String(value).trim() === '') {
        return undefined;
    }
    const number = Number(value);
    return Number.isFinite(number) ? clamp(number, 0, 100) : undefined;
};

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
    private static readonly translate = (key: string): string => ThermostatRound.t(key);
    private pressTimer: ReturnType<typeof setTimeout> | undefined;
    private longPressed = false;
    private sendTimer: ReturnType<typeof setTimeout> | undefined;
    private sidePress: { x: number; y: number } | null = null;
    private sideMoved = false;

    constructor(props: VisRxWidgetProps) {
        super(props);
        this.state = { ...this.state, showControl: false, showTrend: false, pending: null };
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
                        { name: 'thermostatTitle', label: 'widget_title', type: 'text', noButton: true },
                        { name: 'titleSize', label: 'title_size', type: 'number', min: 8, max: 120, default: 18 },
                        { name: 'titleAlign', label: 'title_alignment', type: 'select', default: 'center', options: [
                            { value: 'left', label: 'align_left' },
                            { value: 'center', label: 'align_center' },
                            { value: 'right', label: 'align_right' },
                        ] },
                        { name: 'titlePosition', label: 'title_position', type: 'select', default: 'top', options: [
                            { value: 'top', label: 'position_top' },
                            { value: 'bottom', label: 'position_bottom' },
                        ] },
                        { name: 'font-size-target', label: 'Target font size (px)', type: 'slider', min: 8, max: 120, default: 36 },
                        { name: 'color-target', label: 'Target color', type: 'color', default: '#f3b11f' },
                        { name: 'font-size-actual', label: 'Actual font size (px)', type: 'slider', min: 8, max: 120, default: 20 },
                        { name: 'color-actual', label: 'Actual color', type: 'color', default: '#4d86ff' },
                        { name: 'boldTitle', label: 'bold_title', type: 'checkbox', default: false },
                        { name: 'boldText', label: 'bold_actual', type: 'checkbox', default: false },
                        { name: 'boldTarget', label: 'bold_target', type: 'checkbox', default: false },
                    ],
                },
                {
                    name: 'popup',
                    label: 'Popup',
                    fields: [
                        { name: 'popupWidth', label: 'Popup width (px)', type: 'number', min: 200, default: 420 },
                        { name: 'popupHeight', label: 'Popup height (px)', type: 'number', min: 200, default: 380 },
                        { name: 'popupTextColor', label: 'popup_text_color', type: 'color' },
                        { name: 'minusPositionX', label: 'minus_position_x', type: 'number', min: 0, max: 100 },
                        { name: 'minusPositionY', label: 'minus_position_y', type: 'number', min: 0, max: 100 },
                        { name: 'plusPositionX', label: 'plus_position_x', type: 'number', min: 0, max: 100 },
                        { name: 'plusPositionY', label: 'plus_position_y', type: 'number', min: 0, max: 100 },
                        { name: 'longPressMs', label: 'Long press duration (ms)', type: 'number', min: 200, default: 600 },
                    ],
                },
                {
                    name: 'trend',
                    label: 'Trend',
                    fields: [
                        { name: 'trendWidth', label: 'Trend popup width (px)', type: 'number', min: 200, default: 600 },
                        { name: 'trendHeight', label: 'Trend popup height (px)', type: 'number', min: 200, default: 450 },
                        { name: 'trendFontSize', label: 'Trend popup font size (px)', type: 'number', min: 8, default: 14 },
                        { name: 'trendTextColor', label: 'Trend popup text color', type: 'color' },
                        { name: 'trendHours', label: 'Trend interval (hours)', type: 'number', min: 1, default: 24, hidden: hasActual },
                        { name: 'historyInstance', label: 'sql_instance', type: 'text', noButton: true, hidden: hasActual },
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

    private onPointerDown = (): void => {
        this.longPressed = false;
        clearTimeout(this.pressTimer);
        const ms = Number(this.state.rxData.longPressMs) > 0 ? Number(this.state.rxData.longPressMs) : 600;
        this.pressTimer = setTimeout(() => {
            this.longPressed = true;
            this.setState({ showTrend: true });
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

    private renderAdjustButton(direction: -1 | 1, iconSize: number): React.JSX.Element {
        const { rxData } = this.state;
        const x = positionPercent(direction < 0 ? rxData.minusPositionX : rxData.plusPositionX);
        const y = positionPercent(direction < 0 ? rxData.minusPositionY : rxData.plusPositionY) ?? 50;
        const iconStyle = {
            position: 'absolute' as const,
            ...(x === undefined
                ? { [direction < 0 ? 'left' : 'right']: iconSize / 2 }
                : { left: `clamp(17.5px, ${x}%, calc(100% - 17.5px))` }),
            top: `clamp(17.5px, ${y}%, calc(100% - 17.5px))`,
            transform: x === undefined && direction > 0 ? 'translate(50%, -50%)' : 'translate(-50%, -50%)',
            pointerEvents: 'none' as const,
        };
        return (
            <IconButton
                aria-label={direction < 0 ? 'decrease' : 'increase'}
                onPointerDown={e => {
                    this.sidePress = { x: e.clientX, y: e.clientY };
                    this.sideMoved = false;
                    e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerMove={e => {
                    if (this.sidePress &&
                        Math.hypot(e.clientX - this.sidePress.x, e.clientY - this.sidePress.y) > 8) {
                        this.sideMoved = true;
                    }
                }}
                onPointerUp={e => {
                    if (this.sidePress &&
                        Math.hypot(e.clientX - this.sidePress.x, e.clientY - this.sidePress.y) > 8) {
                        this.sideMoved = true;
                    }
                    this.sidePress = null;
                }}
                onPointerCancel={() => { this.sidePress = null; this.sideMoved = false; }}
                onClick={e => {
                    if (this.sideMoved && e.detail !== 0) {
                        this.sideMoved = false;
                        return;
                    }
                    this.change(direction);
                }}
                sx={{
                    position: 'absolute',
                    top: 0,
                    [direction < 0 ? 'left' : 'right']: 0,
                    width: '33.333333%',
                    height: '100%',
                    borderRadius: 0,
                    color: 'inherit',
                    touchAction: 'none',
                }}
            >
                {direction < 0 ? <IconMinus fontSize="large" sx={iconStyle} /> : <IconPlus fontSize="large" sx={iconStyle} />}
            </IconButton>
        );
    }

    private renderControl(actual: number | null, target: number | null): React.JSX.Element {
        const { min, max } = this.getRange();
        const { rxData } = this.state;
        const shown = this.state.pending ?? target;
        const fraction = shown === null ? 0 : clamp((shown - min) / (max - min), 0, 1);
        const knob = polar(180 - fraction * 180);
        const gradId = `grad-${this.props.id}`;
        const iconSize = Math.min(72, Math.max(40, (Number(rxData.popupWidth) || 420) / 6));

        return (
            <Dialog
                open
                onClose={() => this.setState({ showControl: false })}
                slotProps={{
                    paper: {
                        style: {
                            width: Number(rxData.popupWidth) || 420,
                            height: Number(rxData.popupHeight) || 380,
                            color: rxData.popupTextColor || undefined,
                            maxWidth: '95vw',
                            maxHeight: '95vh',
                            margin: 8,
                        },
                    },
                }}
            >
                <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ flex: 1, textAlign: rxData.titleAlign || 'center', fontSize: Number(rxData.titleSize) || 18 }}>
                        {rxData.thermostatTitle || ThermostatRound.t('temperature_target')}
                    </span>
                    <IconButton onClick={() => this.setState({ showControl: false })} aria-label="close" sx={{ color: rxData.popupTextColor ? 'inherit' : undefined }}>
                        <IconClose />
                    </IconButton>
                </DialogTitle>
                <DialogContent sx={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0, minHeight: 0 }}>
                    <svg
                        viewBox={`0 0 ${GAUGE.w} ${GAUGE.h}`}
                        style={{ width: `calc(100% - ${iconSize * 2}px)`, height: 'auto', maxHeight: '100%', userSelect: 'none' }}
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
                        <text x={GAUGE.cx} y={GAUGE.cy - 8} textAnchor="middle" fontSize="44" fontWeight="bold" fill={rxData.popupTextColor || rxData['color-target'] || '#f3b11f'}>
                            {this.fmt(shown)}
                        </text>
                        <text x={GAUGE.cx} y={GAUGE.cy - 56} textAnchor="middle" fontSize="20" fill={rxData.popupTextColor || rxData['color-actual'] || '#4d86ff'}>
                            {this.fmt(actual)}
                        </text>
                    </svg>
                    {this.renderAdjustButton(-1, iconSize)}
                    {this.renderAdjustButton(1, iconSize)}
                </DialogContent>
            </Dialog>
        );
    }

    private fmtRaw(v: number): string {
        return String(Number(v.toFixed(2)));
    }

    private renderTrend(): React.JSX.Element {
        const { rxData } = this.state;
        const theme = this.props.context.theme;
        const hours = Number(rxData.trendHours) > 0 ? Number(rxData.trendHours) : 24;
        return (
            <Dialog
                open
                onClose={() => this.setState({ showTrend: false })}
                aria-label={`${rxData.thermostatTitle || ThermostatRound.t('set_label')} – ${ThermostatRound.t('trend')}`}
                slotProps={{
                    backdrop: { sx: { background: 'rgba(0,0,0,.55)' } },
                    paper: {
                        style: {
                            width: Number(rxData.trendWidth) || 600,
                            height: Number(rxData.trendHeight) || 450,
                            boxSizing: 'border-box',
                            background: theme.palette.background.paper,
                            color: rxData.trendTextColor || theme.palette.text.primary,
                            border: `1px solid ${theme.palette.divider}`,
                            borderRadius: theme.shape.borderRadius,
                            boxShadow: theme.shadows[24],
                            padding: 24,
                            gap: 12,
                            fontSize: Number(rxData.trendFontSize) || undefined,
                            maxWidth: '95vw',
                            maxHeight: '95vh',
                            margin: 8,
                        },
                    },
                }}
            >
                <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, fontSize: 20, fontWeight: 500, padding: 0 }}>
                    <strong style={{ flex: 1, textAlign: rxData.titleAlign || 'left', fontSize: Number(rxData.titleSize) || 20 }}>
                        {rxData.thermostatTitle || ThermostatRound.t('set_label')} – {ThermostatRound.t('trend')}
                    </strong>
                    <button autoFocus type="button" onClick={() => this.setState({ showTrend: false })}
                        aria-label={ThermostatRound.t('close')}
                        style={{ border: 0, background: 'transparent', color: 'inherit', fontSize: 24, cursor: 'pointer' }}>×</button>
                </DialogTitle>
                <DialogContent sx={{ minHeight: 0, padding: 0, display: 'flex', flexDirection: 'column', overflow: 'visible' }}>
                    <TemperatureTrend
                        socket={this.props.context.socket}
                        oid={rxData['oid-actual']}
                        sqlInstance={rxData.historyInstance}
                        defaultHistory={this.props.context.systemConfig?.common?.defaultHistory}
                        hours={hours}
                        fontSize={Number(rxData.trendFontSize) || undefined}
                        theme={theme}
                        unit={rxData.unit || '°C'}
                        t={ThermostatRound.translate}
                    />
                </DialogContent>
            </Dialog>
        );
    }

    renderWidgetBody(props: RxRenderWidgetProps): React.JSX.Element | React.JSX.Element[] | null {
        super.renderWidgetBody(props);
        const { rxData } = this.state;
        const actual = this.num(rxData['oid-actual']);
        const target = this.num(rxData['oid-target']);
        const title = rxData.thermostatTitle ? (
            <div style={{
                width: '100%',
                fontSize: Number(rxData.titleSize) || 18,
                textAlign: rxData.titleAlign || 'center',
                lineHeight: 1.2,
                fontWeight: rxData.boldTitle ? 'bold' : undefined,
            }}>
                {rxData.thermostatTitle}
            </div>
        ) : null;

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
                {rxData.titlePosition !== 'bottom' ? title : null}
                <div
                    style={{
                        fontSize: Number(rxData['font-size-actual']) || 20,
                        color: rxData['color-actual'] || undefined,
                        lineHeight: 1.2,
                        fontWeight: rxData.boldText ? 'bold' : undefined,
                    }}
                >
                    {this.fmt(actual)}
                </div>
                <div
                    style={{
                        fontSize: Number(rxData['font-size-target']) || 36,
                        color: rxData['color-target'] || undefined,
                        lineHeight: 1.1,
                        fontWeight: rxData.boldTarget ? 'bold' : 500,
                    }}
                >
                    {this.fmt(this.state.pending ?? target)}
                </div>
                {rxData.titlePosition === 'bottom' ? title : null}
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
