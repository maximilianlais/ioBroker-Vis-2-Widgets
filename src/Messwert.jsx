import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { chartSegments, historyOptions, periods } from './history.js';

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

function HistoryDialog({ data, socket, close, t }) {
    const [period, setPeriod] = useState('24h');
    const [chart, setChart] = useState(null);
    const [message, setMessage] = useState('');
    const closeButton = useRef(null);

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
        setChart(null);
        if (!data.oid || data.oid === 'nothing_selected' || !data.sqlInstance) {
            setMessage(t('SQL-Instanz und Datenpunkt auswählen.'));
            return () => { active = false; };
        }
        setMessage(t('Lade Verlauf …'));
        const options = historyOptions(data.sqlInstance, period);
        Promise.resolve()
            .then(() => socket.getHistory(data.oid, options))
            .then(values => {
                if (!active) return;
                const result = chartSegments(values, options.start, options.end);
                setChart({ ...result, start: options.start, end: options.end });
                setMessage(result.segments.length ? '' : t('Keine Verlaufsdaten vorhanden.'));
            })
            .catch(() => {
                if (active) setMessage(t('Verlauf konnte nicht geladen werden.'));
            });
        return () => { active = false; };
    }, [data.oid, data.sqlInstance, period, socket, t]);

    return createPortal(
        <div onClick={close} style={{ position: 'fixed', inset: 0, zIndex: 1500, background: 'rgba(0,0,0,.55)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <section role="dialog" aria-modal="true" aria-label={`${data.title || t('Messwert')} – ${t('Verlauf')}`}
                onClick={event => event.stopPropagation()}
                style={{ width: data.popupWidth || '700px', height: data.popupHeight || '450px', maxWidth: '95vw', maxHeight: '95vh', boxSizing: 'border-box', background: 'var(--mw-popup-background, #fff)', color: 'var(--mw-popup-color, #222)', borderRadius: 8, padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <header style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <strong style={{ flex: 1 }}>{data.title || t('Messwert')} – {t('Verlauf')}</strong>
                    <label>{t('Zeitraum')}{' '}
                        <select value={period} onChange={event => setPeriod(event.target.value)}>
                            {periods.map(([key]) => <option key={key} value={key}>{key}</option>)}
                        </select>
                    </label>
                    <button ref={closeButton} type="button" onClick={close} aria-label={t('Schließen')}>×</button>
                </header>
                {message && <div role="status">{message}</div>}
                {chart?.segments.length > 0 && <>
                    <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 8 }}>
                        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontSize: 12 }}>
                            <span>{chart.max}</span><span>{chart.min}</span>
                        </div>
                        <svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label={t('Verlauf')} style={{ width: '100%', height: '100%', overflow: 'visible', borderLeft: '1px solid #aaa', borderBottom: '1px solid #aaa' }}>
                            {chart.segments.map((segment, index) => segment.length === 1
                                ? <circle key={index} cx={segment[0][0]} cy={segment[0][1]} r="0.8" fill="#1976d2" />
                                : <polyline key={index} points={segment.map(point => point.join(',')).join(' ')} fill="none" stroke="#1976d2" strokeWidth="2" vectorEffect="non-scaling-stroke" />)}
                        </svg>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, paddingLeft: 32 }}>
                        <span>{new Date(chart.start).toLocaleString()}</span><span>{new Date(chart.end).toLocaleString()}</span>
                    </div>
                </>}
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
                    { name: 'popupWidth', type: 'dimension', label: 'Popup-Breite', default: '700px' },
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
            {this.state.historyOpen && <HistoryDialog data={data} socket={this.props.context.socket} close={this.closeHistory} t={t} />}
        </>;
    }
}
