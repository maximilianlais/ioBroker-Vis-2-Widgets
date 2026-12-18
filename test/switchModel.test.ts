import assert from 'node:assert/strict';
import test from 'node:test';
import { getFontSize, getHexColor, getNextSwitchValue, getPercent, isSwitchOn } from '../src-widgets/src/switchModel.ts';

test('recognizes the common ioBroker switch on values', () => {
    for (const value of [true, 1, 'true', '1', ' ON ']) {
        assert.equal(isSwitchOn(value), true);
    }

    for (const value of [false, 0, 'false', '0', 'off', null, undefined]) {
        assert.equal(isSwitchOn(value), false);
    }
});

test('toggles while preserving the datapoint value type', () => {
    assert.equal(getNextSwitchValue(true), false);
    assert.equal(getNextSwitchValue(false), true);
    assert.equal(getNextSwitchValue(1), 0);
    assert.equal(getNextSwitchValue(0), 1);
    assert.equal(getNextSwitchValue('on'), 'off');
    assert.equal(getNextSwitchValue('0'), '1');
    assert.equal(getNextSwitchValue(undefined), true);
});

test('bounds layout values and rejects invalid colors', () => {
    assert.equal(getPercent(140, 50, 0, 100), 100);
    assert.equal(getPercent(-10, 50, 0, 100), 0);
    assert.equal(getFontSize(4, 20), 8);
    assert.equal(getFontSize(Number.NaN, 20), 20);
    assert.equal(getHexColor('#abc', '#000000'), '#abc');
    assert.equal(getHexColor('red; color: black', '#000000'), '#000000');
});
