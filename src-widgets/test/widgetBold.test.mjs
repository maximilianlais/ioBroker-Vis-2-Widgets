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

test('bold setting affects title and temperatures without changing the existing defaults', () => {
    const field = ThermostatRound.getWidgetInfo().visAttrs
        .flatMap(group => group.fields)
        .find(item => item.name === 'boldText');
    assert.equal(field.type, 'checkbox');
    assert.equal(field.default, false);

    for (const [boldText, weights] of [[undefined, [undefined, undefined, 500]], [false, [undefined, undefined, 500]], [true, ['bold', 'bold', 'bold']]]) {
        const widget = new ThermostatRound({
            rxData: { boldText, thermostatTitle: 'Room', 'oid-actual': 'actual', 'oid-target': 'target' },
        });
        const pressArea = widget.renderWidgetBody({}).props.children[0];
        const [title, actual, target] = pressArea.props.children;
        assert.deepEqual([title.props.style.fontWeight, actual.props.style.fontWeight, target.props.style.fontWeight], weights);
    }
});
