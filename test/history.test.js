import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chartSegments, historyOptions, historyOptionsForRange, periods } from '../src/history.js';

test('each period requests the selected SQL instance and time range', () => {
    for (const [period, duration] of periods) {
        const options = historyOptions('sql.1', period, 100000000000);
        assert.equal(options.instance, 'sql.1');
        assert.equal(options.end - options.start, duration * 60 * 60 * 1000);
        assert.equal(options.aggregate, duration > 1 ? 'minmax' : 'none');
        assert.equal(options.count, 2000);
    }
    const fallback = historyOptions('sql.0', 'unknown', 100000000000);
    assert.equal(fallback.end - fallback.start, 24 * 60 * 60 * 1000);
});

test('chart sorts values, preserves gaps and ignores out-of-range points', () => {
    const result = chartSegments([
        { ts: 8, val: 4 }, { ts: 2, val: 0 }, { ts: 5, val: null },
        { ts: -1, val: 100 }, { ts: 11, val: -100 },
    ], 0, 10);
    assert.equal(result.min, 0);
    assert.equal(result.max, 4);
    assert.deepEqual(result.segments, [[[20, 95]], [[80, 5]]]);
});

test('zoomed history ranges keep the selected instance and adjust aggregation', () => {
    const short = historyOptionsForRange('sql.2', 0, 30 * 60 * 1000);
    assert.equal(short.instance, 'sql.2');
    assert.equal(short.aggregate, 'none');

    const long = historyOptionsForRange('sql.2', 0, 2 * 60 * 60 * 1000);
    assert.equal(long.aggregate, 'minmax');
    assert.equal(long.count, 2000);
});

test('chart handles empty and constant series', () => {
    assert.deepEqual(chartSegments([{ ts: 1, val: null }], 0, 10).segments, []);
    assert.deepEqual(chartSegments([{ ts: 5, val: 7 }], 0, 10).segments, [[[50, 50]]]);
});
