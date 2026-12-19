import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

function readJson(path: string) {
    return JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
}

test('keeps adapter, package, lockfile and built widget versions in sync', () => {
    const version = readJson('../package.json').version;
    const lockfile = readJson('../package-lock.json');

    assert.equal(readJson('../io-package.json').common.version, version);
    assert.equal(lockfile.version, version);
    assert.equal(lockfile.packages[''].version, version);
    assert.equal(readJson('../widgets/lichtschalter/mf-manifest.json').metaData.buildInfo.buildVersion, version);
    assert.equal(readJson('../widgets/lichtschalter/mf-stats.json').metaData.buildInfo.buildVersion, version);
});
