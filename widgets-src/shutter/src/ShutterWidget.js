import React from 'react';
import { createPortal } from 'react-dom';

const styles = `
.shutter-control {
    display: flex;
    flex-direction: column;
    gap: 8px;
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    padding: 12px;
    border: 1px solid var(--shutter-divider);
    border-radius: 14px;
    background: var(--shutter-paper);
    color: var(--shutter-text);
    box-shadow: var(--shutter-shadow);
    font-family: Roboto, Arial, sans-serif;
}
.shutter-control__title {
    font-size: 14px;
    font-weight: 500;
    line-height: 1.4;
    max-width: 100%;
    min-height: 0;
    overflow: hidden;
    text-overflow: ellipsis;
}
.shutter-control__actions { display: flex; flex: 1; min-height: 0; gap: 6px; align-items: flex-start; }
.shutter-control__button {
    display: flex;
    flex: 1;
    min-width: 0;
    height: 30px;
    align-items: center;
    justify-content: center;
    padding: 0;
    border: none;
    border-radius: 9px;
    color: var(--shutter-text);
    background: rgba(128, 128, 128, 0.07);
    background: color-mix(in srgb, var(--shutter-text-primary) 7%, transparent);
    cursor: pointer;
    transition: opacity 150ms ease, transform 100ms ease;
}
.shutter-control__button:active:not(:disabled) { transform: scale(0.94); }
.shutter-control__button:focus-visible { outline: 2px solid var(--shutter-accent); outline-offset: -3px; }
.shutter-control__button:disabled { opacity: 0.4; cursor: default; }
.shutter-control__icon { width: 20px; height: 20px; max-width: 65%; max-height: 65%; }
.shutter-control__position {
    position: relative;
    display: flex;
    flex: 1;
    min-width: 0;
    height: 30px;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    border: 1px solid var(--shutter-divider);
    border-radius: 9px;
    box-sizing: border-box;
    background: var(--shutter-paper);
    font-size: 13px;
    font-variant-numeric: tabular-nums;
}
.shutter-control__position-fill {
    position: absolute;
    inset: 0 0 auto;
    background: var(--shutter-accent);
    opacity: 0.2;
}
.shutter-control__position-edge {
    position: absolute;
    inset: auto 0 0;
    height: 2px;
    background: var(--shutter-accent);
}
.shutter-control__position-value { position: relative; }
.shutter-dialog-backdrop {
    position: fixed;
    inset: 0;
    z-index: 2147483000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    box-sizing: border-box;
    background: rgba(0, 0, 0, 0.48);
}
.shutter-dialog {
    display: flex;
    flex-direction: column;
    gap: 16px;
    box-sizing: border-box;
    padding: 20px;
    border: 1px solid var(--shutter-divider);
    border-radius: 14px;
    background: var(--shutter-paper);
    color: var(--shutter-text-primary);
    box-shadow: 0 16px 48px rgba(0, 0, 0, 0.28);
    overflow: auto;
}
.shutter-dialog__header { display: flex; align-items: center; gap: 12px; }
.shutter-dialog__title { flex: 1; min-width: 0; font-size: 18px; font-weight: 500; overflow-wrap: anywhere; }
.shutter-dialog__close {
    width: 36px;
    height: 36px;
    border: 0;
    border-radius: 9px;
    background: color-mix(in srgb, var(--shutter-text-primary) 7%, transparent);
    color: var(--shutter-text);
    font: inherit;
    font-size: 22px;
    cursor: pointer;
}
.shutter-dialog__blind { display: flex; flex: 1; min-height: 0; gap: 12px; }
.shutter-dialog__window {
    position: relative;
    flex: 1;
    min-width: 0;
    overflow: hidden;
    border: 1px solid var(--shutter-divider);
    border-radius: 8px;
    background: var(--shutter-window);
    touch-action: none;
    cursor: crosshair;
}
.shutter-dialog__window:focus-visible { outline: 2px solid var(--shutter-accent); outline-offset: 2px; }
.shutter-dialog__curtain {
    position: absolute;
    inset: 0 0 auto;
    background: repeating-linear-gradient(to bottom, transparent 0, transparent 4.5px, var(--shutter-slat) 4.5px, var(--shutter-slat) 6px);
    transition: height 350ms ease;
}
.shutter-dialog__edge {
    position: absolute;
    left: 0;
    right: 0;
    height: 2px;
    background: var(--shutter-accent);
    box-shadow: 0 0 5px color-mix(in srgb, var(--shutter-accent) 45%, transparent);
    transition: top 350ms ease;
}
.shutter-dialog__value {
    position: absolute;
    inset: auto 0 10px;
    display: flex;
    justify-content: center;
    font-size: 22px;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    color: var(--shutter-text-primary);
}
.shutter-dialog__buttons { display: flex; flex-direction: column; justify-content: center; gap: 6px; }
.shutter-dialog__buttons .shutter-control__button { flex: 0 0 30px; width: 30px; }
@media (prefers-reduced-motion: reduce) { .shutter-control__button { transition: none; } }
`;

export default class ShutterWidget extends window.visRxWidget {
    constructor(props) {
        super(props);
        this.pressTimer = null;
        this.longPressTriggered = false;
        this.positionPointerId = null;
        this.handleDialogKeyDown = this.handleDialogKeyDown.bind(this);
    }

    static getWidgetInfo() {
        return {
            id: 'tplShutterUpDown',
            visSet: 'vis-2-widgets-shutter',
            visSetLabel: 'shutter_set',
            visName: 'Shutter',
            visDefaultStyle: { width: 244, height: 120 },
            visDefaultGrid: { columns: 6, rows: 2 },
            visAttrs: [{
                name: 'common',
                fields: [
                    { name: 'widgetTitle', type: 'text', label: 'shutter_title' },
                    { name: 'titleWidth', type: 'dimension', label: 'shutter_title_width' },
                    { name: 'titleHeight', type: 'dimension', label: 'shutter_title_height' },
                    { name: 'titleFontSize', type: 'dimension', label: 'shutter_title_font_size' },
                    { name: 'upWidth', type: 'dimension', label: 'shutter_up_width' },
                    { name: 'upHeight', type: 'dimension', label: 'shutter_up_height' },
                    { name: 'downWidth', type: 'dimension', label: 'shutter_down_width' },
                    { name: 'downHeight', type: 'dimension', label: 'shutter_down_height' },
                    { name: 'positionWidth', type: 'dimension', label: 'shutter_position_width' },
                    { name: 'positionHeight', type: 'dimension', label: 'shutter_position_height' },
                    { name: 'positionId', type: 'id', label: 'shutter_position_id', noInit: true },
                    { name: 'actualId', type: 'id', label: 'shutter_actual_id', noInit: true },
                    { name: 'upId', type: 'id', label: 'shutter_up_id', noInit: true, noSubscribe: true },
                    { name: 'stopId', type: 'id', label: 'shutter_stop_id', noInit: true, noSubscribe: true },
                    { name: 'downId', type: 'id', label: 'shutter_down_id', noInit: true, noSubscribe: true },
                    { name: 'min', type: 'number', label: 'shutter_min', default: 0 },
                    { name: 'max', type: 'number', label: 'shutter_max', default: 100 },
                    { name: 'inverted', type: 'checkbox', label: 'shutter_inverted' },
                    { name: 'longPressMs', type: 'number', label: 'shutter_long_press', default: 700, min: 200, max: 10000, step: 100 },
                    { name: 'dialogWidth', type: 'dimension', label: 'shutter_dialog_width', default: '560px' },
                    { name: 'dialogHeight', type: 'dimension', label: 'shutter_dialog_height', default: '360px' },
                ],
            }],
        };
    }

    getWidgetInfo() {
        return ShutterWidget.getWidgetInfo();
    }

    async sendCommand(id) {
        if (!id || this.props.editMode) return;
        try {
            await this.props.context.socket.setState(id, true);
        } catch (error) {
            console.error('Shutter command failed:', error);
        }
    }

    componentDidMount() {
        super.componentDidMount();
        document.addEventListener('keydown', this.handleDialogKeyDown);
    }

    componentDidUpdate(prevProps, prevState) {
        super.componentDidUpdate?.(prevProps, prevState);
        const valueId = this.state.rxData?.actualId || this.state.rxData?.positionId;
        const key = valueId ? `${valueId}.val` : null;
        if (
            key &&
            this.state.dialogPosition !== null &&
            prevState.values?.[key]?.val !== this.state.values?.[key]?.val
        ) {
            this.setState({ dialogPosition: null });
        }
    }

    componentWillUnmount() {
        this.clearPressTimer();
        document.removeEventListener('keydown', this.handleDialogKeyDown);
        super.componentWillUnmount();
    }

    clearPressTimer() {
        if (this.pressTimer !== null) {
            clearTimeout(this.pressTimer);
            this.pressTimer = null;
        }
    }

    handleDialogKeyDown(event) {
        if (event.key === 'Escape' && this.state.dialogOpen) {
            this.setState({ dialogOpen: false });
        }
    }

    beginPress(event, id, duration) {
        if (this.props.editMode) return;
        event.stopPropagation();
        if (event.button !== undefined && event.button !== 0) return;
        this.clearPressTimer();
        this.longPressTriggered = false;
        this.triggerElement = event.currentTarget;
        event.currentTarget.setPointerCapture?.(event.pointerId);
        this.pressTimer = setTimeout(() => {
            this.pressTimer = null;
            this.longPressTriggered = true;
            this.setState({ dialogOpen: true });
        }, duration);
        this.pendingCommand = id;
    }

    endPress(event) {
        if (this.props.editMode) return;
        event.stopPropagation();
        const shouldSend = this.pressTimer !== null && !this.longPressTriggered;
        this.clearPressTimer();
        if (shouldSend) void this.sendCommand(this.pendingCommand);
        this.pendingCommand = null;
    }

    cancelPress(event) {
        if (this.props.editMode) return;
        event.stopPropagation();
        this.clearPressTimer();
        this.pendingCommand = null;
    }

    closeDialog() {
        this.positionPointerId = null;
        this.setState({ dialogOpen: false, dialogPosition: null }, () => this.triggerElement?.focus());
    }

    getPositionFromPointer(event, element, min, max, inverted) {
        const bounds = element.getBoundingClientRect();
        if (!bounds.height) return min;
        const closedFraction = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
        const openFraction = 1 - closedFraction;
        const valueFraction = inverted ? 1 - openFraction : openFraction;
        return min + valueFraction * (max - min);
    }

    handlePositionPointerDown(event, data) {
        if (this.props.editMode || !data.positionId) return;
        event.preventDefault();
        this.positionPointerId = event.pointerId;
        event.currentTarget.setPointerCapture?.(event.pointerId);
        const min = Number.isFinite(Number(data.min)) ? Number(data.min) : 0;
        const max = Number.isFinite(Number(data.max)) && Number(data.max) !== min ? Number(data.max) : 100;
        const inverted = data.inverted === true || data.inverted === 'true';
        this.setState({
            dialogPosition: this.getPositionFromPointer(event, event.currentTarget, min, max, inverted),
        });
    }

    handlePositionPointerMove(event, data) {
        if (this.positionPointerId !== event.pointerId) return;
        const min = Number.isFinite(Number(data.min)) ? Number(data.min) : 0;
        const max = Number.isFinite(Number(data.max)) && Number(data.max) !== min ? Number(data.max) : 100;
        const inverted = data.inverted === true || data.inverted === 'true';
        this.setState({
            dialogPosition: this.getPositionFromPointer(event, event.currentTarget, min, max, inverted),
        });
    }

    async sendPosition(id, value) {
        if (!id || this.props.editMode || !Number.isFinite(value)) return;
        try {
            await this.props.context.socket.setState(id, value);
        } catch (error) {
            console.error('Shutter position command failed:', error);
        }
    }

    handlePositionPointerUp(event, data) {
        if (this.positionPointerId !== event.pointerId) return;
        this.positionPointerId = null;
        const min = Number.isFinite(Number(data.min)) ? Number(data.min) : 0;
        const max = Number.isFinite(Number(data.max)) && Number(data.max) !== min ? Number(data.max) : 100;
        const inverted = data.inverted === true || data.inverted === 'true';
        const position = this.getPositionFromPointer(event, event.currentTarget, min, max, inverted);
        this.setState({ dialogPosition: position });
        void this.sendPosition(data.positionId, position);
    }

    handlePositionKeyDown(event, data) {
        if (this.props.editMode || !data.positionId) return;
        const min = Number.isFinite(Number(data.min)) ? Number(data.min) : 0;
        const max = Number.isFinite(Number(data.max)) && Number(data.max) !== min ? Number(data.max) : 100;
        const valueId = data.actualId || data.positionId;
        const current = Number(this.state.dialogPosition ?? this.state.values?.[`${valueId}.val`]);
        const value = Number.isFinite(current) ? current : min;
        const step = Math.abs(max - min) / 100 || 1;
        let next;
        if (event.key === 'ArrowUp' || event.key === 'ArrowRight') next = Math.min(max, value + step);
        else if (event.key === 'ArrowDown' || event.key === 'ArrowLeft') next = Math.max(min, value - step);
        else if (event.key === 'Home') next = min;
        else if (event.key === 'End') next = max;
        else return;
        event.preventDefault();
        this.setState({ dialogPosition: next });
        void this.sendPosition(data.positionId, next);
    }

    getOpenPercent(data, value) {
        const min = Number.isFinite(Number(data.min)) ? Number(data.min) : 0;
        const max = Number.isFinite(Number(data.max)) && Number(data.max) !== min ? Number(data.max) : 100;
        if (value === undefined || value === null || value === '' || !Number.isFinite(Number(value))) return null;
        const fraction = Math.max(0, Math.min(1, (Number(value) - min) / (max - min)));
        const inverted = data.inverted === true || data.inverted === 'true';
        return Math.round((inverted ? 1 - fraction : fraction) * 100);
    }

    renderDialog(data, palette, ids) {
        if (!this.state.dialogOpen || typeof document === 'undefined') return null;
        const { positionId, actualId, widgetTitle, dialogWidth, dialogHeight } = data;
        const { upId, stopId, downId } = ids;
        const valueId = actualId || positionId;
        const stateValue = valueId ? this.state.values?.[`${valueId}.val`] : undefined;
        const rawValue = this.state.dialogPosition ?? (stateValue === undefined || stateValue === null || stateValue === ''
            ? NaN
            : Number(stateValue));
        const min = Number.isFinite(Number(data.min)) ? Number(data.min) : 0;
        const max = Number.isFinite(Number(data.max)) && Number(data.max) !== min ? Number(data.max) : 100;
        const openPercent = this.getOpenPercent(data, rawValue);
        const closedPercent = openPercent === null ? 0 : 100 - openPercent;
        const dialogButton = (id, label, points) => React.createElement('button', {
            type: 'button',
            className: 'shutter-control__button',
            'aria-label': ShutterWidget.t(label),
            title: ShutterWidget.t(label),
            disabled: !id,
            onClick: () => void this.sendCommand(id),
        }, React.createElement('svg', {
            className: 'shutter-control__icon',
            viewBox: '0 0 24 24',
            fill: 'none',
            stroke: 'currentColor',
            strokeWidth: 2.2,
            strokeLinecap: 'round',
            strokeLinejoin: 'round',
            'aria-hidden': true,
        }, React.createElement('path', { d: points })));
        return createPortal(React.createElement('div', {
            className: 'shutter-dialog-backdrop',
            role: 'presentation',
            onMouseDown: event => {
                if (event.target === event.currentTarget) this.closeDialog();
            },
            style: {
                '--shutter-paper': palette?.background?.paper || '#fff',
                '--shutter-text': palette?.text?.secondary || '#555',
                '--shutter-text-primary': palette?.text?.primary || '#222',
                '--shutter-divider': palette?.divider || 'rgba(0, 0, 0, 0.12)',
                '--shutter-accent': palette?.primary?.main || '#1976d2',
                '--shutter-window': palette?.background?.default || '#f4f6f8',
                '--shutter-slat': palette?.text?.disabled || 'rgba(0, 0, 0, 0.35)',
                fontFamily: 'Roboto, Arial, sans-serif',
            },
        }, React.createElement('section', {
            className: 'shutter-dialog',
            role: 'dialog',
            'aria-modal': true,
            'aria-labelledby': 'shutter-dialog-title',
            onMouseDown: event => event.stopPropagation(),
            style: {
                width: dialogWidth || '560px',
                height: dialogHeight || '360px',
                maxWidth: '100%',
                maxHeight: '100%',
            },
        },
        React.createElement('header', { className: 'shutter-dialog__header' },
            React.createElement('div', { id: 'shutter-dialog-title', className: 'shutter-dialog__title' },
                widgetTitle || ShutterWidget.t('shutter_set')),
            React.createElement('button', {
                type: 'button',
                className: 'shutter-dialog__close',
                'aria-label': ShutterWidget.t('shutter_close_dialog'),
                autoFocus: true,
                onClick: () => this.closeDialog(),
            }, '×')),
        React.createElement('div', {
            className: 'shutter-dialog__blind',
        },
        React.createElement('div', {
            className: 'shutter-dialog__window',
            role: 'slider',
            tabIndex: positionId && !this.props.editMode ? 0 : -1,
            'aria-label': ShutterWidget.t('shutter_position_control'),
            'aria-valuemin': min,
            'aria-valuemax': max,
            'aria-valuenow': Number.isFinite(rawValue) ? rawValue : undefined,
            'aria-valuetext': openPercent === null
                ? ShutterWidget.t('shutter_position_unknown')
                : `${openPercent}% ${ShutterWidget.t('shutter_open')}`,
            'aria-disabled': !positionId || this.props.editMode,
            onPointerDown: event => this.handlePositionPointerDown(event, data),
            onPointerMove: event => this.handlePositionPointerMove(event, data),
            onPointerUp: event => this.handlePositionPointerUp(event, data),
            onPointerCancel: event => {
                if (this.positionPointerId === event.pointerId) {
                    this.positionPointerId = null;
                    this.setState({ dialogPosition: null });
                }
            },
            onKeyDown: event => this.handlePositionKeyDown(event, data),
        },
            React.createElement('div', {
                className: 'shutter-dialog__curtain',
                style: { height: `${closedPercent}%` },
            }),
            React.createElement('div', {
                className: 'shutter-dialog__edge',
                style: { top: `calc(${closedPercent}% - 1px)` },
            }),
            React.createElement('div', { className: 'shutter-dialog__value' },
                openPercent === null ? '--' : `${openPercent} %`)),
        React.createElement('div', { className: 'shutter-dialog__buttons' },
            dialogButton(upId, 'shutter_up', 'M12 19V5 M6 11l6-6 6 6'),
            dialogButton(stopId, 'shutter_stop', 'M5 5h14v14H5z'),
            dialogButton(downId, 'shutter_down', 'M12 5v14 M6 13l6 6 6-6'))))), document.body);
    }

    renderWidgetBody(props) {
        super.renderWidgetBody(props);
        const data = this.state.rxData || {};
        const {
            upId, stopId, downId, widgetTitle, titleWidth, titleHeight,
            titleFontSize, upWidth, upHeight, downWidth, downHeight, positionWidth, positionHeight, longPressMs,
        } = data;
        const palette = this.props.context.theme?.palette;
        const valueId = data.actualId || data.positionId;
        const openPercent = this.getOpenPercent(data, valueId ? this.state.values?.[`${valueId}.val`] : undefined);
        const button = (id, label, points, width, height) => React.createElement('button', {
            type: 'button',
            className: 'shutter-control__button',
            style: { flex: width ? `0 0 ${width}` : undefined, height: height || undefined },
            'aria-label': ShutterWidget.t(label),
            title: ShutterWidget.t(label),
            disabled: !id,
            onPointerDown: event => this.beginPress(event, id, Math.min(10000, Math.max(200, Number(longPressMs) || 700))),
            onPointerUp: event => this.endPress(event),
            onPointerCancel: event => this.cancelPress(event),
            onClick: event => {
                event.stopPropagation();
                if (event.detail === 0) void this.sendCommand(id);
            },
        }, React.createElement('svg', {
            className: 'shutter-control__icon',
            viewBox: '0 0 24 24',
            fill: 'none',
            stroke: 'currentColor',
            strokeWidth: 2.2,
            strokeLinecap: 'round',
            strokeLinejoin: 'round',
            'aria-hidden': true,
        }, React.createElement('path', { d: points })));
        return React.createElement('div', {
            className: 'shutter-control',
            onPointerDown: event => {
                if (event.target.closest?.('button, .shutter-dialog')) return;
                this.beginPress(event, null, Math.min(10000, Math.max(200, Number(longPressMs) || 700)));
            },
            onPointerUp: event => {
                if (!event.target.closest?.('button, .shutter-dialog')) this.endPress(event);
            },
            onPointerCancel: event => {
                if (!event.target.closest?.('button, .shutter-dialog')) this.cancelPress(event);
            },
            style: {
                '--shutter-paper': palette?.background?.paper || '#fff',
                '--shutter-text': palette?.text?.secondary || '#555',
                '--shutter-text-primary': palette?.text?.primary || '#222',
                '--shutter-divider': palette?.divider || 'rgba(0, 0, 0, 0.12)',
                '--shutter-accent': palette?.primary?.main || '#1976d2',
                '--shutter-shadow': palette?.mode === 'dark'
                    ? 'inset 0 1px 0 rgba(255, 255, 255, 0.04)'
                    : '0 1px 2px rgba(16, 24, 40, 0.06)',
            },
        },
            React.createElement('style', null, styles),
            React.createElement('div', {
                className: 'shutter-control__title',
                style: { width: titleWidth || undefined, height: titleHeight || undefined, fontSize: titleFontSize || undefined },
                title: widgetTitle || ShutterWidget.t('shutter_set'),
            }, widgetTitle || ShutterWidget.t('shutter_set')),
            React.createElement('div', { className: 'shutter-control__actions' },
                button(upId, 'shutter_up', 'M12 19V5 M6 11l6-6 6 6', upWidth, upHeight),
                React.createElement('div', {
                    className: 'shutter-control__position',
                    role: 'img',
                    'aria-label': openPercent === null
                        ? ShutterWidget.t('shutter_position_unknown')
                        : `${openPercent}% ${ShutterWidget.t('shutter_open')}`,
                    style: { flex: positionWidth ? `0 0 ${positionWidth}` : undefined, height: positionHeight || undefined },
                },
                openPercent === null ? null : React.createElement('div', {
                    className: 'shutter-control__position-fill',
                    style: { height: `${100 - openPercent}%` },
                }),
                openPercent === null ? null : React.createElement('div', {
                    className: 'shutter-control__position-edge',
                    style: { top: `${100 - openPercent}%` },
                }),
                React.createElement('span', { className: 'shutter-control__position-value' },
                    openPercent === null ? '--' : `${openPercent} %`)),
                button(downId, 'shutter_down', 'M12 5v14 M6 13l6 6 6-6', downWidth, downHeight)),
            this.renderDialog(data, palette, { upId, stopId, downId }));
    }
}
