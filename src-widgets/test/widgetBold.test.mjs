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
