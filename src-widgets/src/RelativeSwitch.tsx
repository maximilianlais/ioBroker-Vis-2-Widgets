import React from 'react';
import type { RxRenderWidgetProps, RxWidgetInfo, VisRxWidgetProps, VisRxWidgetState } from '@iobroker/types-vis-2';
import type VisRxWidget from '@iobroker/types-vis-2/visRxWidget';
import { getFontSize, getHexColor, getNextSwitchValue, getPercent, isSwitchOn } from './switchModel';

interface RelativeSwitchData {
    oid: string;
    title: string;
    onText: string;
    offText: string;
    onColor: string;
    offColor: string;
    readOnly: boolean;
    buttonX: number;
    buttonY: number;
    buttonWidth: number;
    buttonHeight: number;
    titleX: number;
    titleY: number;
    titleSize: number;
    statusX: number;
    statusY: number;
    statusSize: number;
}

export default class RelativeSwitch extends (window.visRxWidget as typeof VisRxWidget)<
    RelativeSwitchData,
    VisRxWidgetState
> {
    static adapter: string;

    static getWidgetInfo(): RxWidgetInfo {
        return {
            id: 'tplRelativeLichtschalter',
            visSet: 'lichtschalter',
            visSetIcon: 'widgets/lichtschalter/img/lichtschalter.svg',
            visSetLabel: 'Lichtschalter',
            visSetColor: '#ffc928',
            visName: 'Relativer Lichtschalter',
            visPrev: 'widgets/lichtschalter/img/lichtschalter.svg',
            visAttrs: [
                {
                    name: 'common',
                    fields: [
                        {
                            name: 'title',
                            label: 'Bezeichnung',
                            type: 'text',
                            default: 'Licht',
                        },
                        {
                            name: 'onText',
                            label: 'Text bei Ein',
                            type: 'text',
                            default: 'AN',
                        },
                        {
                            name: 'offText',
                            label: 'Text bei Aus',
                            type: 'text',
                            default: 'AUS',
                        },
                        {
                            name: 'onColor',
                            label: 'Farbe bei Ein',
                            type: 'color',
                            default: '#ffd54f',
                        },
                        {
                            name: 'offColor',
                            label: 'Farbe bei Aus',
                            type: 'color',
                            default: '#263238',
                        },
                        {
                            name: 'readOnly',
                            label: 'Nur anzeigen',
                            type: 'checkbox',
                            default: false,
                        },
                    ],
                },
                {
                    name: 'private',
                    fields: [
                        {
                            name: 'oid',
                            label: 'Schaltzustand',
                            type: 'id',
                        },
                        {
                            name: 'buttonX',
                            label: 'Schaltfläche – X-Position (%)',
                            type: 'number',
                            default: 50,
                        },
                        {
                            name: 'buttonY',
                            label: 'Schaltfläche – Y-Position (%)',
                            type: 'number',
                            default: 50,
                        },
                        {
                            name: 'buttonWidth',
                            label: 'Schaltfläche – Breite (%)',
                            type: 'number',
                            default: 100,
                        },
                        {
                            name: 'buttonHeight',
                            label: 'Schaltfläche – Höhe (%)',
                            type: 'number',
                            default: 100,
                        },
                        {
                            name: 'titleX',
                            label: 'Bezeichnung – X-Position (%)',
                            type: 'number',
                            default: 50,
                        },
                        {
                            name: 'titleY',
                            label: 'Bezeichnung – Y-Position (%)',
                            type: 'number',
                            default: 40,
                        },
                        {
                            name: 'titleSize',
                            label: 'Bezeichnung – Schriftgröße (px)',
                            type: 'number',
                            default: 22,
                        },
                        {
                            name: 'statusX',
                            label: 'Zustand – X-Position (%)',
                            type: 'number',
                            default: 50,
                        },
                        {
                            name: 'statusY',
                            label: 'Zustand – Y-Position (%)',
                            type: 'number',
                            default: 65,
                        },
                        {
                            name: 'statusSize',
                            label: 'Zustand – Schriftgröße (px)',
                            type: 'number',
                            default: 16,
                        },
                    ],
                },
            ],
        };
    }

    constructor(props: VisRxWidgetProps) {
        super(props);
    }

    getWidgetInfo(): RxWidgetInfo {
        return RelativeSwitch.getWidgetInfo();
    }

    static getI18nPrefix(): string {
        return `${RelativeSwitch.adapter}_`;
    }

    renderWidgetBody(props: RxRenderWidgetProps): React.JSX.Element {
        super.renderWidgetBody(props);

        const { rxData, values } = this.state;
        const oid = rxData.oid;
        const value = oid ? values[`${oid}.val`] : undefined;
        const isOn = isSwitchOn(value);
        const activeColor = getHexColor(rxData.onColor, '#ffd54f');
        const inactiveColor = getHexColor(rxData.offColor, '#263238');
        const title = rxData.title || 'Licht';
        const status = isOn ? rxData.onText || 'AN' : rxData.offText || 'AUS';
        const buttonStyle: React.CSSProperties = {
            position: 'absolute',
            left: `${getPercent(rxData.buttonX, 50, 0, 100)}%`,
            top: `${getPercent(rxData.buttonY, 50, 0, 100)}%`,
            width: `${getPercent(rxData.buttonWidth, 100, 1, 100)}%`,
            height: `${getPercent(rxData.buttonHeight, 100, 1, 100)}%`,
            transform: 'translate(-50%, -50%)',
            overflow: 'visible',
            border: '1px solid rgba(255,255,255,0.2)',
            borderRadius: 16,
            background: isOn ? activeColor : inactiveColor,
            boxShadow: isOn ? `0 0 28px 8px ${activeColor}` : 'none',
            color: '#ffffff',
            cursor: rxData.readOnly || !oid ? 'default' : 'pointer',
            transition: 'background-color 180ms ease, box-shadow 180ms ease',
        };
        const titleStyle: React.CSSProperties = {
            position: 'absolute',
            left: `${getPercent(rxData.titleX, 50, 0, 100)}%`,
            top: `${getPercent(rxData.titleY, 40, 0, 100)}%`,
            transform: 'translate(-50%, -50%)',
            fontSize: getFontSize(rxData.titleSize, 22),
            lineHeight: 1.2,
            whiteSpace: 'nowrap',
        };
        const statusStyle: React.CSSProperties = {
            position: 'absolute',
            left: `${getPercent(rxData.statusX, 50, 0, 100)}%`,
            top: `${getPercent(rxData.statusY, 65, 0, 100)}%`,
            transform: 'translate(-50%, -50%)',
            fontSize: getFontSize(rxData.statusSize, 16),
            lineHeight: 1.2,
            whiteSpace: 'nowrap',
            fontWeight: 700,
        };

        return (
            <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                <button
                    type="button"
                    role="switch"
                    aria-checked={isOn}
                    aria-label={`${title}: ${status}`}
                    disabled={Boolean(rxData.readOnly) || !oid}
                    style={buttonStyle}
                    onClick={() => this.props.context.setValue(oid, getNextSwitchValue(value))}
                >
                    <span style={titleStyle}>{title}</span>
                    <span style={statusStyle}>{status}</span>
                </button>
            </div>
        );
    }
}
