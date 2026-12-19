import React, { useEffect, useRef, useState } from 'react';
import type { Connection } from '@iobroker/gui-components';
import type { VisTheme } from '@iobroker/types-vis-2';
import { chartSegments, loadSqlTrend, TrendConfigurationError, type TrendPoint } from './trendData';

type Props = {
    socket: Connection;
    oid: string;
    sqlInstance?: string;
    defaultHistory?: string;
    hours: number;
    fontSize?: number;
    theme: VisTheme;
    unit: string;
    t: (key: string) => string;
};

const periods = [1, 6, 12, 24, 72, 168, 720];
const width = 600;
const height = 270;
const left = 55;
const right = 12;
const top = 14;
const bottom = 35;
const plotWidth = width - left - right;
const plotHeight = height - top - bottom;

export default function TemperatureTrend(props: Props): React.JSX.Element {
    const [range, setRange] = useState(() => {
        const end = Date.now();
        return { start: end - props.hours * 3_600_000, end };
    });
    const [points, setPoints] = useState<TrendPoint[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [cursor, setCursor] = useState<number | null>(null);
    const svg = useRef<SVGSVGElement>(null);
    const drag = useRef<{ x: number; start: number; end: number } | null>(null);

    useEffect(() => {
        let cancelled = false;
        const load = async (): Promise<void> => {
            setLoading(true);
            setError('');
            try {
                const result = await loadSqlTrend(
                    props.socket, props.oid, props.sqlInstance, props.defaultHistory, range.start, range.end,
                );
                if (!cancelled) {
                    setPoints(result);
                }
            } catch (reason) {
                if (!cancelled) {
                    console.error('Cannot load SQL temperature history:', reason);
                    setPoints([]);
                    setError(reason instanceof TrendConfigurationError ? props.t(reason.translationKey) :
                        reason instanceof Error ? reason.message : String(reason));
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };
        const timer = setTimeout(() => { void load(); }, 200);
        return () => { cancelled = true; clearTimeout(timer); };
    }, [props.socket, props.oid, props.sqlInstance, props.defaultHistory, props.t, range]);

    useEffect(() => {
        const timer = setInterval(() => {
            setRange(previous => {
                const now = Date.now();
                if (Math.abs(now - previous.end) > 120_000) {
                    return previous;
                }
                return { start: now - (previous.end - previous.start), end: now };
            });
        }, 60_000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        const element = svg.current;
        if (!element) {
            return;
        }
        const zoom = (event: WheelEvent): void => {
            event.preventDefault();
            const rect = element.getBoundingClientRect();
            if (!rect.width) {
                return;
            }
            const fraction = Math.max(0, Math.min(1, ((event.clientX - rect.left) * width / rect.width - left) / plotWidth));
            setRange(previous => {
                const span = Math.max(60_000, Math.min(365 * 86_400_000, (previous.end - previous.start) * (event.deltaY > 0 ? 1.25 : 0.8)));
                const anchor = previous.start + fraction * (previous.end - previous.start);
                return { start: anchor - fraction * span, end: anchor + (1 - fraction) * span };
            });
        };
        element.addEventListener('wheel', zoom, { passive: false });
        return () => element.removeEventListener('wheel', zoom);
    }, []);

    const changePeriod = (hours: number): void => {
        const end = Date.now();
        setRange({ start: end - hours * 3_600_000, end });
    };
    const position = (clientX: number): number => {
        const rect = svg.current?.getBoundingClientRect();
        return rect && rect.width ? Math.max(0, Math.min(1, ((clientX - rect.left) * width / rect.width - left) / plotWidth)) : 0;
    };
    const visiblePoints = points.filter((point): point is { ts: number; val: number } =>
        point.ts >= range.start && point.ts <= range.end && point.val !== null);
    const chart = chartSegments(points, range.start, range.end);
    let min = chart.min ?? 0;
    let max = chart.max ?? 1;
    if (max - min < 1) {
        min -= 0.5;
        max += 0.5;
    }
    const y = (value: number): number => top + (max - value) / (max - min) * plotHeight;
    const x = (ts: number): number => left + (ts - range.start) / (range.end - range.start) * plotWidth;
    const selectedTime = cursor === null ? null : range.start + cursor * (range.end - range.start);
    const selected = selectedTime === null ? null : visiblePoints.reduce<{ ts: number; val: number } | null>(
        (closest, point) => !closest || Math.abs(point.ts - selectedTime) < Math.abs(closest.ts - selectedTime) ? point : closest,
        null,
    );
    const timeLabel = (time: number): string => new Date(time).toLocaleString(undefined, {
        day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
    });

    return (
        <div style={{ height: '100%', minHeight: 0, display: 'flex', flexDirection: 'column', gap: 12, fontSize: props.fontSize }}>
            <div style={{ overflowX: 'auto', flexShrink: 0 }}>
                <div role="group" aria-label={props.t('trend_period')} style={{ display: 'flex', width: 'max-content', borderRadius: 4, overflow: 'hidden' }}>
                    {periods.map(hours => (
                        <button key={hours} type="button" aria-pressed={range.end - range.start === hours * 3_600_000}
                            onClick={() => changePeriod(hours)}
                            style={{
                                padding: '6px 10px',
                                border: `1px solid ${props.theme.palette.divider}`,
                                marginRight: -1,
                                background: range.end - range.start === hours * 3_600_000 ? props.theme.palette.action.selected : 'transparent',
                                color: range.end - range.start === hours * 3_600_000 ? props.theme.palette.primary.main : 'inherit',
                                font: 'inherit',
                                cursor: 'pointer',
                            }}>
                            {hours < 24 ? `${hours} h` : `${hours / 24} d`}
                        </button>
                    ))}
                </div>
            </div>
            {loading ? <div role="status">{props.t('trend_loading')}</div> : null}
            {loading ? <progress aria-label={props.t('trend_loading')} style={{ width: '100%', accentColor: props.theme.palette.primary.main }} /> : null}
            {error ? <div role="alert">{error}</div> : null}
            {!loading && !error && !points.length ? (
                <div role="status">{props.t('no_trend_data')}</div>
            ) : null}
            {!loading && !error && points.length > 0 && !visiblePoints.length ? (
                <div role="status">{props.t('no_trend_data')}</div>
            ) : null}
            <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 8 }}>
            {visiblePoints.length > 0 && <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontSize: props.fontSize || 12 }}>
                <span>{max.toFixed(1)}</span><span>{min.toFixed(1)}</span>
            </div>}
            <svg
                ref={svg}
                viewBox={`0 0 ${width} ${height}`}
                style={{ width: '100%', height: '100%', minHeight: 80, overflow: 'visible', touchAction: 'none' }}
                role="img"
                aria-label={props.t('trend')}
                onPointerDown={event => {
                    drag.current = { x: event.clientX, start: range.start, end: range.end };
                    event.currentTarget.setPointerCapture(event.pointerId);
                }}
                onPointerMove={event => {
                    if (drag.current && svg.current) {
                        const rect = svg.current.getBoundingClientRect();
                        const delta = -(event.clientX - drag.current.x) / (rect.width * plotWidth / width) * (drag.current.end - drag.current.start);
                        setRange({ start: drag.current.start + delta, end: drag.current.end + delta });
                    } else {
                        setCursor(position(event.clientX));
                    }
                }}
                onPointerUp={() => { drag.current = null; }}
                onPointerCancel={() => { drag.current = null; setCursor(null); }}
                onPointerLeave={() => setCursor(null)}
            >
                {[0, 0.5, 1].map(fraction => {
                    const value = min + fraction * (max - min);
                    return <g key={fraction}>
                        <line x1={left} x2={width - right} y1={y(value)} y2={y(value)} stroke="currentColor" opacity="0.18" />
                        <text x={left - 5} y={y(value) + 4} textAnchor="end" fill="currentColor" fontSize={props.fontSize || 12}>
                            {value.toFixed(1)}
                        </text>
                    </g>;
                })}
                <text x={left} y={height - 8} fill="currentColor" fontSize={props.fontSize || 12}>{timeLabel(range.start)}</text>
                <text x={width - right} y={height - 8} textAnchor="end" fill="currentColor" fontSize={props.fontSize || 12}>{timeLabel(range.end)}</text>
                {chart.segments.map((segment, index) => segment.length === 1
                    ? <circle key={index} cx={left + segment[0][0] / 100 * plotWidth} cy={top + (segment[0][1] - 5) / 90 * plotHeight} r="3" fill={props.theme.palette.primary.main} />
                    : <polyline key={index} points={segment.map(point => `${left + point[0] / 100 * plotWidth},${top + (point[1] - 5) / 90 * plotHeight}`).join(' ')}
                        fill="none" stroke={props.theme.palette.primary.main} strokeWidth="2.5" />)}
                {selected ? <g>
                    <line x1={x(selected.ts)} x2={x(selected.ts)} y1={top} y2={height - bottom} stroke="currentColor" opacity="0.5" />
                    <circle cx={x(selected.ts)} cy={y(selected.val)} r="4" fill={props.theme.palette.primary.main} />
                    <title>{`${timeLabel(selected.ts)}: ${selected.val} ${props.unit}`}</title>
                </g> : null}
            </svg>
            </div>
            {selected ? <div style={{ fontSize: props.fontSize || 12, color: props.theme.palette.text.secondary }}>{timeLabel(selected.ts)}: {selected.val} {props.unit}</div> : null}
        </div>
    );
}
