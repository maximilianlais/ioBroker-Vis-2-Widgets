import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { build } from 'esbuild';

const require = createRequire(import.meta.url);
const { outputFiles } = await build({
    entryPoints: [new URL('../src/ThermostatRound.tsx', import.meta.url).pathname],
    bundle: true,
    packages: 'external',
    platform: 'node',
    format: 'cjs',
    write: false,
});

globalThis.window = {
    visRxWidget: class {
        constructor(props) {
            this.props = props;
            this.state = { rxData: props.rxData, values: { 'actual.val': 21, 'target.val': 22 } };
        }
        renderWidgetBody() {}
        wrapContent(content) { return content; }
    },
};
const module = { exports: {} };
new Function('require', 'module', 'exports', outputFiles[0].text)(require, module, module.exports);
const ThermostatRound = module.exports.default;

test('title, actual temperature and target temperature can be made bold independently', () => {
    const fields = ThermostatRound.getWidgetInfo().visAttrs.flatMap(group => group.fields);
    for (const name of ['boldTitle', 'boldText', 'boldTarget']) {
        const field = fields.find(item => item.name === name);
        assert.equal(field.type, 'checkbox');
        assert.equal(field.default, false);
    }

    const cases = [
        [undefined, undefined, undefined, [undefined, undefined, 500]],
        [false, false, false, [undefined, undefined, 500]],
        [true, false, false, ['bold', undefined, 500]],
        [false, true, false, [undefined, 'bold', 500]],
        [false, false, true, [undefined, undefined, 'bold']],
        [true, true, true, ['bold', 'bold', 'bold']],
    ];
    for (const [boldTitle, boldText, boldTarget, weights] of cases) {
        const widget = new ThermostatRound({
            rxData: { boldTitle, boldText, boldTarget, thermostatTitle: 'Room', 'oid-actual': 'actual', 'oid-target': 'target' },
        });
        const pressArea = widget.renderWidgetBody({}).props.children[0];
        const [title, actual, target] = pressArea.props.children;
        assert.deepEqual([title.props.style.fontWeight, actual.props.style.fontWeight, target.props.style.fontWeight], weights);
    }
});

test('popup controls adjust by tapping but not by dragging', () => {
    const widget = new ThermostatRound({
        id: 'test',
        rxData: {
            thermostatTitle: 'Room',
            popupTextColor: '#123456',
            'color-actual': '#112233',
            'color-target': '#445566',
        },
    });
    const dialog = widget.renderControl(21, 22);
    assert.equal(dialog.props.slotProps.paper.style.color, '#123456');
    const content = dialog.props.children[1];
    const [gauge, minus, plus] = content.props.children;
    const labels = gauge.props.children.filter(child => child?.type === 'text');
    assert.equal(labels[2].props.fill, '#123456');
    assert.equal(labels[3].props.fill, '#123456');
    assert.equal(minus.props.sx.width, '33.333333%');
    assert.equal(plus.props.sx.width, '33.333333%');
    assert.equal(minus.props.sx.height, '100%');
    assert.equal(plus.props.sx.height, '100%');
    assert.equal(minus.props.sx.border, undefined);
    assert.equal(plus.props.sx.border, undefined);
    assert.equal(gauge.props.onPointerDown, undefined);
    assert.equal(gauge.props.onPointerMove, undefined);

    const changes = [];
    widget.change = direction => changes.push(direction);
    const pointer = (x, y) => ({
        clientX: x, clientY: y, pointerId: 1,
        currentTarget: { setPointerCapture() {} },
    });
    minus.props.onPointerDown(pointer(10, 10));
    minus.props.onPointerUp(pointer(10, 10));
    minus.props.onClick({ detail: 1 });
    plus.props.onPointerDown(pointer(90, 10));
    plus.props.onPointerUp(pointer(90, 10));
    plus.props.onClick({ detail: 1 });
    plus.props.onPointerDown(pointer(90, 10));
    plus.props.onPointerMove(pointer(75, 10));
    plus.props.onPointerUp(pointer(75, 10));
    plus.props.onClick({ detail: 1 });
    minus.props.onPointerDown(pointer(10, 10));
    minus.props.onPointerUp(pointer(25, 10));
    minus.props.onClick({ detail: 1 });
    plus.props.onClick({ detail: 0 });
    assert.deepEqual(changes, [-1, 1, 1]);

    widget.state.rxData.popupTextColor = '';
    const defaultGauge = widget.renderControl(21, 22).props.children[1].props.children[0];
    const defaultLabels = defaultGauge.props.children.filter(child => child?.type === 'text');
    assert.equal(defaultLabels[2].props.fill, '#445566');
    assert.equal(defaultLabels[3].props.fill, '#112233');
});

test('plus and minus positions can be configured independently without moving their touch areas', () => {
    const widget = new ThermostatRound({
        id: 'test',
        rxData: { thermostatTitle: 'Room' },
    });
    const controls = () => widget.renderControl(21, 22).props.children[1].props.children.slice(1);
    let [minus, plus] = controls();
    assert.equal(minus.props.children.props.sx.left, 35);
    assert.equal(plus.props.children.props.sx.right, 35);
    assert.equal(minus.props.children.props.sx.top, 'clamp(17.5px, 50%, calc(100% - 17.5px))');

    Object.assign(widget.state.rxData, {
        minusPositionX: 0,
        minusPositionY: 25,
        plusPositionX: 100,
        plusPositionY: 75,
    });
    [minus, plus] = controls();
    assert.equal(minus.props.children.props.sx.left, 'clamp(17.5px, 0%, calc(100% - 17.5px))');
    assert.equal(minus.props.children.props.sx.top, 'clamp(17.5px, 25%, calc(100% - 17.5px))');
    assert.equal(plus.props.children.props.sx.left, 'clamp(17.5px, 100%, calc(100% - 17.5px))');
    assert.equal(plus.props.children.props.sx.top, 'clamp(17.5px, 75%, calc(100% - 17.5px))');
    assert.equal(minus.props.sx.width, '33.333333%');
    assert.equal(plus.props.sx.width, '33.333333%');
});

test('trend popup uses the theme and keeps configured size and SQL settings', () => {
    ThermostatRound.t = key => ({ trend: 'Verlauf', close: 'Schließen' })[key] || key;
    const theme = {
        palette: { background: { paper: '#222' }, text: { primary: '#eee' }, divider: '#444' },
        shape: { borderRadius: 4 },
        shadows: Array(25).fill('none'),
    };
    const socket = {};
    const widget = new ThermostatRound({
        rxData: {
            thermostatTitle: 'Wohnzimmer', 'oid-actual': 'sensor.actual',
            historyInstance: 'sql.1', trendWidth: 700, trendHeight: 500,
            trendFontSize: 16, trendTextColor: '#abcdef',
        },
        context: { theme, socket, systemConfig: { common: { defaultHistory: 'sql.0' } } },
    });
    const dialog = widget.renderTrend();
    assert.equal(dialog.props.slotProps.paper.style.width, 700);
    assert.equal(dialog.props.slotProps.paper.style.height, 500);
    assert.equal(dialog.props.slotProps.paper.style.background, '#222');
    assert.equal(dialog.props.slotProps.paper.style.color, '#abcdef');
    assert.deepEqual(dialog.props.children[0].props.children[0].props.children, ['Wohnzimmer', ' – ', 'Verlauf']);
    const chart = dialog.props.children[1].props.children;
    assert.equal(chart.props.hours, 24);
    assert.equal(chart.props.oid, 'sensor.actual');
    assert.equal(chart.props.sqlInstance, 'sql.1');
    assert.equal(chart.props.theme, theme);
    assert.equal(chart.props.fontSize, 16);
});
