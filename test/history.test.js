import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chartSegments, historyOptions, periods } from '../src/history.js';

test('each period requests the selected SQL instance and time range', () => {
    for (const [period, duration] of periods) {
        const options = historyOptions('sql.1', period, 100000000000);
        assert.equal(options.instance, 'sql.1');
        assert.equal(options.end - options.start, duration);
        assert.equal(options.aggregate, 'minmax');
    }
    assert.equal(historyOptions('sql.0', 'unknown', 100000000000).end - historyOptions('sql.0', 'unknown', 100000000000).start, periods[2][1]);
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

test('chart handles empty and constant series', () => {
    assert.deepEqual(chartSegments([{ ts: 1, val: null }], 0, 10).segments, []);
    assert.deepEqual(chartSegments([{ ts: 5, val: 7 }], 0, 10).segments, [[[50, 50]]]);
});
