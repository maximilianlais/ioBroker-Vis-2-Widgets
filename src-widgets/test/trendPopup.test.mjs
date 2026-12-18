import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { build } from 'esbuild';

const require = createRequire(import.meta.url);
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { outputFiles } = await build({
    entryPoints: [new URL('../src/TemperatureTrend.tsx', import.meta.url).pathname],
    bundle: true,
    packages: 'external',
    platform: 'node',
    format: 'cjs',
    write: false,
});
const module = { exports: {} };
new Function('require', 'module', 'exports', outputFiles[0].text)(require, module, module.exports);
const TemperatureTrend = module.exports.default;

test('trend popup uses the reference period controls and theme colors', () => {
    const theme = {
        palette: {
            divider: '#aaa',
            action: { selected: '#def' },
            primary: { main: '#123456' },
            text: { secondary: '#555' },
        },
    };
    const markup = renderToStaticMarkup(React.createElement(TemperatureTrend, {
        socket: {}, oid: 'sensor.actual', hours: 24, unit: '°C', theme, t: key => key,
    }));
    assert.match(markup, /aria-label="trend_period"/);
    assert.equal((markup.match(/aria-pressed=/g) || []).length, 7);
    assert.match(markup, /aria-pressed="true"[^>]*>1 d<\/button>/);
    assert.match(markup, /background:#def;color:#123456/);
    assert.match(markup, /aria-label="trend_loading"/);
    assert.match(markup, /role="img" aria-label="trend"/);
});
