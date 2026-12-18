import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { chartSegments, historyOptionsForRange, periods } from './history.js';

const fontStyles = [
    { value: 'normal', label: 'Normal' },
    { value: 'bold', label: 'Fett' },
    { value: 'italic', label: 'Kursiv' },
    { value: 'boldItalic', label: 'Fett kursiv' },
];

function fontStyle(style) {
    return {
        fontWeight: style === 'bold' || style === 'boldItalic' ? 'bold' : 'normal',
        fontStyle: style === 'italic' || style === 'boldItalic' ? 'italic' : 'normal',
    };
}

function HistoryDialog({ data, socket, close, t, theme }) {
    const [range, setRange] = useState(() => {
        const end = Date.now();
        return { start: end - 24 * 60 * 60 * 1000, end };
    });
    const [history, setHistory] = useState(null);
    const [message, setMessage] = useState('');
    const closeButton = useRef(null);
    const svg = useRef(null);
    const drag = useRef(null);
    const [cursor, setCursor] = useState(null);
    const width = 600;
    const height = 270;
    const left = 55;
    const right = 12;
    const top = 14;
    const bottom = 35;
    const plotWidth = width - left - right;
    const plotHeight = height - top - bottom;

    useEffect(() => {
        closeButton.current?.focus();
        const keyDown = event => {
            if (event.key === 'Escape') close();
        };
        document.addEventListener('keydown', keyDown);
        return () => document.removeEventListener('keydown', keyDown);
    }, [close]);

    useEffect(() => {
        let active = true;
        if (!data.oid || data.oid === 'nothing_selected' || !data.sqlInstance) {
            setMessage(t('SQL-Instanz und Datenpunkt auswählen.'));
            return () => { active = false; };
        }
        const timer = setTimeout(async () => {
            setMessage(t('Lade Verlauf …'));
            try {
                const options = historyOptionsForRange(data.sqlInstance, range.start, range.end);
                const values = await socket.getHistory(data.oid, options);
                if (!active) return;
                setHistory(Array.isArray(values) ? values : []);
                setMessage(chartSegments(Array.isArray(values) ? values : [], range.start, range.end).segments.length
                    ? ''
                    : t('Keine Verlaufsdaten vorhanden.'));
            } catch {
                if (active) setMessage(t('Verlauf konnte nicht geladen werden.'));
            }
        }, 200);
        return () => {
            active = false;
            clearTimeout(timer);
        };
    }, [data.oid, data.sqlInstance, range, socket, t]);

    useEffect(() => {
        const timer = setInterval(() => {
            setRange(previous => {
                const now = Date.now();
                if (Math.abs(now - previous.end) > 120_000) return previous;
                return { start: now - (previous.end - previous.start), end: now };
            });
        }, 60_000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        const element = svg.current;
        if (!element) return undefined;
        const zoom = event => {
            event.preventDefault();
            const rect = element.getBoundingClientRect();
            if (!rect.width) return;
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

    const changePeriod = hours => {
        const end = Date.now();
        setRange({ start: end - hours * 60 * 60 * 1000, end });
    };
    const pointPosition = clientX => {
        const rect = svg.current?.getBoundingClientRect();
        return rect && rect.width
            ? Math.max(0, Math.min(1, ((clientX - rect.left) * width / rect.width - left) / plotWidth))
            : 0;
    };
    const visibleHistory = (history || []).filter(point =>
        Number.isFinite(Number(point.ts)) && point.ts >= range.start && point.ts <= range.end &&
        point.val !== null && point.val !== undefined && point.val !== '' && Number.isFinite(Number(point.val)));
    const chart = chartSegments(history || [], range.start, range.end);
    let min = chart.min ?? 0;
    let max = chart.max ?? 1;
    if (max - min < 1) {
        min -= 0.5;
        max += 0.5;
    }
    const y = value => top + (max - value) / (max - min) * plotHeight;
    const x = ts => left + (ts - range.start) / (range.end - range.start) * plotWidth;
    const selectedTime = cursor === null ? null : range.start + cursor * (range.end - range.start);
    const selected = selectedTime === null ? null : visibleHistory.reduce(
        (closest, point) => !closest || Math.abs(point.ts - selectedTime) < Math.abs(closest.ts - selectedTime) ? point : closest,
        null,
    );
    const timeLabel = time => new Date(time).toLocaleString(undefined, {
        day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
    });

    return createPortal(
        <div onClick={close} style={{ position: 'fixed', inset: 0, zIndex: 1500, background: 'rgba(0,0,0,.55)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <section role="dialog" aria-modal="true" aria-label={`${data.title || t('Messwert')} – ${t('Verlauf')}`}
                onClick={event => event.stopPropagation()}
                style={{
                    width: data.popupWidth || '600px',
                    height: data.popupHeight || '450px',
                    maxWidth: '95vw',
                    maxHeight: '95vh',
                    boxSizing: 'border-box',
                    background: theme.palette.background.paper,
                    color: theme.palette.text.primary,
                    border: `1px solid ${theme.palette.divider}`,
                    borderRadius: theme.shape.borderRadius,
                    boxShadow: theme.shadows[24],
                    padding: 24,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                }}>
                <header style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 20, fontWeight: 500 }}>
                    <strong style={{ flex: 1 }}>{data.title || t('Messwert')} – {t('Verlauf')}</strong>
                    <button ref={closeButton} type="button" onClick={close} aria-label={t('Schließen')}
                        style={{ border: 0, background: 'transparent', color: 'inherit', fontSize: 24, cursor: 'pointer' }}>×</button>
                </header>
                <div style={{ overflowX: 'auto', flexShrink: 0 }}>
                    <div role="group" aria-label={t('Zeitraum')} style={{ display: 'flex', width: 'max-content', borderRadius: 4, overflow: 'hidden' }}>
                        {periods.map(([key, hours]) => {
                            const selectedPeriod = range.end - range.start === hours * 60 * 60 * 1000;
                            return <button key={key} type="button" aria-pressed={selectedPeriod} onClick={() => changePeriod(hours)}
                                style={{
                                    padding: '6px 10px',
                                    border: `1px solid ${theme.palette.divider}`,
                                    marginRight: -1,
                                    background: selectedPeriod ? theme.palette.action.selected : 'transparent',
                                    color: selectedPeriod ? theme.palette.primary.main : 'inherit',
                                    font: 'inherit',
                                    cursor: 'pointer',
                                }}>
                                {hours < 24 ? `${hours} h` : `${hours / 24} d`}
                            </button>;
                        })}
                    </div>
                </div>
                {message && <div role={message === t('Verlauf konnte nicht geladen werden.') ? 'alert' : 'status'}>{message}</div>}
                {message === t('Lade Verlauf …') && <progress aria-label={message} style={{ width: '100%', accentColor: theme.palette.primary.main }} />}
                <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 8 }}>
                    {visibleHistory.length > 0 && <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontSize: 12 }}>
                        <span>{max.toFixed(1)}</span><span>{min.toFixed(1)}</span>
                    </div>}
                    <svg ref={svg} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={t('Verlauf')}
                        style={{ width: '100%', height: '100%', minHeight: 80, overflow: 'visible', touchAction: 'none' }}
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
                                setCursor(pointPosition(event.clientX));
                            }
                        }}
                        onPointerUp={() => { drag.current = null; }}
                        onPointerCancel={() => { drag.current = null; setCursor(null); }}
                        onPointerLeave={() => setCursor(null)}>
                        {[0, 0.5, 1].map(fraction => {
                            const value = min + fraction * (max - min);
                            return <g key={fraction}>
                                <line x1={left} x2={width - right} y1={y(value)} y2={y(value)} stroke="currentColor" opacity="0.18" />
                                <text x={left - 5} y={y(value) + 4} textAnchor="end" fill="currentColor" fontSize="12">{value.toFixed(1)}</text>
                            </g>;
                        })}
                        <text x={left} y={height - 8} fill="currentColor" fontSize="12">{timeLabel(range.start)}</text>
                        <text x={width - right} y={height - 8} textAnchor="end" fill="currentColor" fontSize="12">{timeLabel(range.end)}</text>
                        {chart.segments.map((segment, index) => segment.length === 1
                            ? <circle key={index} cx={left + segment[0][0] / 100 * plotWidth} cy={top + (segment[0][1] - 5) / 90 * plotHeight} r="3" fill={theme.palette.primary.main} />
                            : <polyline key={index} points={segment.map(point => `${left + point[0] / 100 * plotWidth},${top + (point[1] - 5) / 90 * plotHeight}`).join(' ')}
                                fill="none" stroke={theme.palette.primary.main} strokeWidth="2.5" />)}
                        {selected && <g>
                            <line x1={x(selected.ts)} x2={x(selected.ts)} y1={top} y2={height - bottom} stroke="currentColor" opacity="0.5" />
                            <circle cx={x(selected.ts)} cy={y(Number(selected.val))} r="4" fill={theme.palette.primary.main} />
                            <title>{`${timeLabel(selected.ts)}: ${selected.val} ${data.unit || ''}`}</title>
                        </g>}
                    </svg>
                </div>
                {selected && <div style={{ fontSize: 12, color: theme.palette.text.secondary }}>
                    {timeLabel(selected.ts)}: {selected.val} {data.unit || ''}
                </div>}
            </section>
        </div>,
        document.body,
    );
}

export default class Messwert extends window.visRxWidget {
    static getWidgetInfo() {
        return {
            id: 'tplMesswertSql',
            visSet: 'vis-2-widgets-messwert',
            visSetLabel: 'Messwert',
            visSetColor: '#1976d2',
            visName: 'Messwert',
            visWidgetLabel: 'Messwert',
            visDefaultStyle: { width: 240, height: 120 },
            visAttrs: [
                { name: 'common', fields: [
                    { name: 'oid', type: 'id', label: 'Datenpunkt' },
                    { name: 'sqlInstance', type: 'instance', adapter: 'sql', label: 'SQL-Instanz' },
                    { name: 'title', type: 'text', label: 'Titel', default: 'Messwert' },
                    { name: 'unit', type: 'text', label: 'Einheit' },
                    { name: 'decimals', type: 'number', label: 'Nachkommastellen', min: 0, max: 10 },
                ] },
                { name: 'titleStyle', label: 'Titel', fields: [
                    { name: 'titleSize', type: 'dimension', label: 'Titelgröße', default: '16px' },
                    { name: 'titleColor', type: 'color', label: 'Titelfarbe' },
                    { name: 'titleFont', type: 'fontname', label: 'Schriftart' },
                    { name: 'titleStyle', type: 'select', label: 'Schriftstil', options: fontStyles, default: 'normal' },
                ] },
                { name: 'valueStyle', label: 'Wert', fields: [
                    { name: 'valueSize', type: 'dimension', label: 'Wertgröße', default: '32px' },
                    { name: 'valueColor', type: 'color', label: 'Wertfarbe' },
                    { name: 'valueFont', type: 'fontname', label: 'Schriftart' },
                    { name: 'valueStyle', type: 'select', label: 'Schriftstil', options: fontStyles, default: 'normal' },
                    { name: 'valueX', type: 'number', label: 'Position X (%)', min: 0, max: 100, default: 50 },
                    { name: 'valueY', type: 'number', label: 'Position Y (%)', min: 0, max: 100, default: 65 },
                ] },
                { name: 'history', label: 'Verlauf', fields: [
                    { name: 'popupWidth', type: 'dimension', label: 'Popup-Breite', default: '600px' },
                    { name: 'popupHeight', type: 'dimension', label: 'Popup-Höhe', default: '450px' },
                ] },
            ],
        };
    }

    getWidgetInfo() {
        return Messwert.getWidgetInfo();
    }

    closeHistory = () => this.setState({ historyOpen: false });

    translate = key => Messwert.t(key);

    renderWidgetBody(props) {
        super.renderWidgetBody(props);
        const theme = this.props.context.theme;
        const style = props.style;
        const hasBorder = ['border', 'borderWidth', 'borderStyle', 'borderColor']
            .some(name => style[name] != null && style[name] !== '');
        const hasBackground = ['background', 'backgroundColor', 'backgroundImage']
            .some(name => style[name] != null && style[name] !== '');

        if (!hasBorder) {
            style.border = `1px solid ${theme.palette.divider}`;
        } else if (
            style.border == null &&
            (style.borderWidth === '1px' || style.borderWidth === 1) &&
            style.borderStyle === 'solid' &&
            style.borderColor === '#888'
        ) {
            style.borderColor = theme.palette.divider;
        }
        if (!hasBackground) style.backgroundColor = theme.palette.background.paper;
        style.borderRadius ??= theme.shape.borderRadius;
        style.boxShadow ??= theme.shadows[1];
        style.boxSizing ??= 'border-box';

        const data = this.state.rxData;
        const raw = this.state.values[`${data.oid}.val`];
        const decimals = data.decimals === '' || data.decimals == null ? null : Number(data.decimals);
        const value = typeof raw === 'number' && Number.isInteger(decimals) && decimals >= 0 && decimals <= 10
            ? raw.toFixed(decimals) : raw;
        const text = value === null || value === undefined ? '—' : String(value);
        const t = this.translate;

        return <>
            <div className="vis-widget-body" role={this.props.editMode ? undefined : 'button'} tabIndex={this.props.editMode ? undefined : 0}
                onClick={this.props.editMode ? undefined : () => this.setState({ historyOpen: true })}
                onKeyDown={this.props.editMode ? undefined : event => {
                    if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        this.setState({ historyOpen: true });
                    }
                }}
                style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', cursor: this.props.editMode ? undefined : 'pointer' }}>
                <div style={{ position: 'absolute', top: '8%', left: 0, width: '100%', textAlign: 'center', fontSize: data.titleSize || '16px', color: data.titleColor || undefined, fontFamily: data.titleFont || undefined, ...fontStyle(data.titleStyle) }}>{data.title || t('Messwert')}</div>
                <div style={{ position: 'absolute', left: `${data.valueX ?? 50}%`, top: `${data.valueY ?? 65}%`, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', fontSize: data.valueSize || '32px', color: data.valueColor || undefined, fontFamily: data.valueFont || undefined, ...fontStyle(data.valueStyle) }}>{text}{data.unit ? ` ${data.unit}` : ''}</div>
            </div>
            {this.state.historyOpen && <HistoryDialog data={data} socket={this.props.context.socket} close={this.closeHistory} t={t} theme={this.props.context.theme} />}
        </>;
    }
}
