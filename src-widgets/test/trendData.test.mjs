import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadSqlTrend, selectSqlInstance } from '../src/trendData.ts';

test('selects only enabled SQL instances, preferring the SQL system default', () => {
    const custom = {
        'history.0': { enabled: true },
        'sql.0': { enabled: false },
        'sql.1': { enabled: true },
        'sql.2': { enabled: true },
    };
    assert.equal(selectSqlInstance(custom, '', 'sql.2'), 'sql.2');
    assert.equal(selectSqlInstance(custom, '', 'history.0'), 'sql.1');
    assert.equal(selectSqlInstance(custom, 'sql.3', 'sql.2'), 'sql.3');
    assert.equal(selectSqlInstance(custom, 'history.0'), null);
    assert.equal(selectSqlInstance({ 'sql.0': { enabled: false } }), null);
});

test('loads only the actual state from SQL and sorts valid data within the requested range', async () => {
    const calls = [];
    const socket = {
        getObject: async oid => {
            calls.push(['object', oid]);
            return { common: { custom: { 'sql.1': { enabled: true }, 'history.0': { enabled: true } } } };
        },
        getHistory: async (oid, options) => {
            calls.push(['history', oid, options]);
            return [{ ts: 30, val: 20 }, { ts: 20, val: 19 }, { ts: 25, val: null }, { ts: 50, val: 12 }];
        },
    };
    const result = await loadSqlTrend(socket, 'sensor.actual', '', 'history.0', 10, 40);
    assert.deepEqual(result, [{ ts: 20, val: 19 }, { ts: 30, val: 20 }]);
    assert.equal(calls[1][1], 'sensor.actual');
    assert.equal(calls[1][2].instance, 'sql.1');
    assert.equal(calls[1][2].start, 10);
    assert.equal(calls[1][2].end, 40);
});

test('reports missing SQL configuration and SQL errors rather than falling back', async () => {
    const socket = {
        getObject: async () => ({ common: { custom: { 'history.0': { enabled: true } } } }),
        getHistory: async () => { throw new Error('database offline'); },
    };
    await assert.rejects(loadSqlTrend(socket, 'sensor.actual', '', 'history.0', 0, 10), { translationKey: 'trend_no_sql' });
    await assert.rejects(loadSqlTrend(socket, 'sensor.actual', 'sql.0', '', 0, 10), /database offline/);
    await assert.rejects(loadSqlTrend(socket, '', 'sql.0', '', 0, 10), { translationKey: 'trend_no_oid' });
});
