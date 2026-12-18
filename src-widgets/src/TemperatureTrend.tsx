import React, { useEffect, useRef, useState } from 'react';
import { Box, Button, ButtonGroup, LinearProgress, Typography } from '@mui/material';
import type { Connection } from '@iobroker/gui-components';
import { loadSqlTrend, TrendConfigurationError, type TrendPoint } from './trendData';

type Props = {
    socket: Connection;
    oid: string;
    sqlInstance?: string;
    defaultHistory?: string;
    hours: number;
    actual: string;
    color: string;
    fontSize?: number;
    textColor?: string;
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
    const visiblePoints = points.filter(point => point.ts >= range.start && point.ts <= range.end);
    const values = visiblePoints.map(point => point.val);
    let min = values.length ? Math.min(...values) : 0;
    let max = values.length ? Math.max(...values) : 1;
    if (max - min < 1) {
        min -= 0.5;
        max += 0.5;
    }
    const y = (value: number): number => top + (max - value) / (max - min) * plotHeight;
    const x = (ts: number): number => left + (ts - range.start) / (range.end - range.start) * plotWidth;
    const path = visiblePoints.map((point, index) => `${index ? 'L' : 'M'}${x(point.ts)} ${y(point.val)}`).join(' ');
    const selectedTime = cursor === null ? null : range.start + cursor * (range.end - range.start);
    const selected = selectedTime === null ? null : visiblePoints.reduce<TrendPoint | null>(
        (closest, point) => !closest || Math.abs(point.ts - selectedTime) < Math.abs(closest.ts - selectedTime) ? point : closest,
        null,
    );
    const timeLabel = (time: number): string => new Date(time).toLocaleString(undefined, {
        day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
    });

    return (
        <Box sx={{ height: '100%', minHeight: 0, display: 'flex', flexDirection: 'column', gap: 0.5, fontSize: props.fontSize, color: props.textColor }}>
            <Typography variant="body2" sx={{ fontSize: 'inherit', color: 'inherit' }}>{props.t('temperature_actual')}: {props.actual}</Typography>
            <Box sx={{ overflowX: 'auto', flexShrink: 0 }}>
                <ButtonGroup size="small">
                    {periods.map(hours => (
                        <Button key={hours} onClick={() => changePeriod(hours)}>
                            {hours < 24 ? `${hours} h` : `${hours / 24} d`}
                        </Button>
                    ))}
                </ButtonGroup>
            </Box>
            {loading ? <LinearProgress /> : null}
            {error ? <Typography role="alert" color="error" variant="body2">{error}</Typography> : null}
            {!loading && !error && !points.length ? (
                <Typography variant="body2" sx={{ fontSize: 'inherit', color: 'inherit' }}>{props.t('no_trend_data')}</Typography>
            ) : null}
            <svg
                ref={svg}
                viewBox={`0 0 ${width} ${height}`}
                style={{ width: '100%', flex: 1, minHeight: 80, touchAction: 'none' }}
                aria-label={props.t('temperature_actual')}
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
                <path d={path} fill="none" stroke={props.color} strokeWidth="2.5" />
                {visiblePoints.length === 1 ? <circle cx={x(visiblePoints[0].ts)} cy={y(visiblePoints[0].val)} r="3" fill={props.color} /> : null}
                {selected ? <g>
                    <line x1={x(selected.ts)} x2={x(selected.ts)} y1={top} y2={height - bottom} stroke="currentColor" opacity="0.5" />
                    <circle cx={x(selected.ts)} cy={y(selected.val)} r="4" fill={props.color} />
                    <title>{`${timeLabel(selected.ts)}: ${selected.val} ${props.unit}`}</title>
                </g> : null}
            </svg>
            {selected ? <Typography variant="caption" sx={{ fontSize: 'inherit', color: 'inherit' }}>{timeLabel(selected.ts)}: {selected.val} {props.unit}</Typography> : null}
        </Box>
    );
}
