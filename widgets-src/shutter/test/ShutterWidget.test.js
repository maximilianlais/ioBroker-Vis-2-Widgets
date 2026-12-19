import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';

globalThis.window = {
    visRxWidget: class extends React.Component {
        static t(key) { return key; }
        renderWidgetBody() {}
    },
};

const { default: ShutterWidget } = await import('../src/ShutterWidget.js');

function widget(data, values = {}) {
    const instance = new ShutterWidget({ context: { theme: {} }, editMode: false });
    instance.state = { rxData: data, values, dialogOpen: false, dialogPosition: null };
    return instance;
}

function descendants(element) {
    if (!element || typeof element !== 'object') return [];
    return [element, ...React.Children.toArray(element.props?.children).flatMap(descendants)];
}

test('widget sizes the controls independently and shows feedback instead of a stop button', () => {
    const instance = widget({
        upId: 'up', downId: 'down', stopId: 'stop', positionId: 'target', actualId: 'actual',
        upWidth: '40px', upHeight: '32px', downWidth: '70px', downHeight: '45px',
        positionWidth: '80px', positionHeight: '35px', titleFontSize: '22px',
    }, { 'target.val': 20, 'actual.val': 65 });
    const elements = descendants(instance.renderWidgetBody({}));
    const buttons = elements.filter(element => element.type === 'button');
    assert.deepEqual(buttons.map(button => button.props['aria-label']), ['shutter_up', 'shutter_down']);
    assert.deepEqual(buttons.map(button => button.props.style), [
        { flex: '0 0 40px', height: '32px' }, { flex: '0 0 70px', height: '45px' },
    ]);
    const position = elements.find(element => element.props?.className === 'shutter-control__position');
    assert.equal(position.props['aria-label'], '65% shutter_open');
    assert.deepEqual(position.props.style, { flex: '0 0 80px', height: '35px' });
    assert.equal(elements.find(element => element.props?.className === 'shutter-control__position-fill').props.style.height, '35%');
    assert.equal(elements.find(element => element.props?.className === 'shutter-control__position-edge').props.style.top, '35%');
    assert.equal(elements.find(element => element.props?.className === 'shutter-control__title').props.style.fontSize, '22px');
});

test('position display honors scale and inversion and does not invent an unknown value', () => {
    const data = { positionId: 'position', min: 10, max: 30, inverted: true };
    const instance = widget(data, { 'position.val': 15 });
    let elements = descendants(instance.renderWidgetBody({}));
    assert.equal(elements.find(element => element.props?.className === 'shutter-control__position').props['aria-label'], '75% shutter_open');
    assert.equal(instance.getOpenPercent(data, 100), 0);
    assert.equal(instance.getOpenPercent(data, 10), 100);
    instance.state.values = {};
    elements = descendants(instance.renderWidgetBody({}));
    assert.equal(elements.find(element => element.props?.className === 'shutter-control__position').props['aria-label'], 'shutter_position_unknown');
    assert.equal(elements.some(element => element.props?.className === 'shutter-control__position-fill'), false);
});

test('detail window retains its stop button and uses the same position scale', () => {
    const instance = widget({ positionId: 'position', min: 10, max: 30, inverted: true }, { 'position.val': 15 });
    instance.state.dialogOpen = true;
    globalThis.document = { body: { nodeType: 1 } };
    try {
        const portal = instance.renderDialog(instance.state.rxData, {}, { upId: 'up', stopId: 'stop', downId: 'down' });
        const elements = descendants(portal.children);
        assert.ok(elements.some(element => element.type === 'button' && element.props['aria-label'] === 'shutter_stop' && !element.props.disabled));
        assert.equal(elements.find(element => element.props?.role === 'slider').props['aria-valuetext'], '75% shutter_open');
    } finally {
        delete globalThis.document;
    }
});
