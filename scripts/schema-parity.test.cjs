const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { checkParity } = require('./schema-parity.cjs');

const dashboard = fs.readFileSync(path.resolve(__dirname, '../src/shared/schema.js'), 'utf8');
// The caller supplies the real pinned checkout, no duplicate baseline fixture.
const mobile = fs.readFileSync(process.env.VOICE_MOBILE_SCHEMA || '../app/src/shared/schema.js', 'utf8');

test('shared exports agree despite the documented dashboard-only extensions', () => {
  assert.equal(checkParity(mobile, dashboard), 11);
});

for (const [field, before, after] of [
  ['DB_PATHS.USER_LOGS', "'userLogs'", "'wrongPath'"],
  ['LOG_FIELDS.ACTION', "'action'", "'otherAction'"],
  ['SETTINGS_DEFAULTS.gridSize', 'gridSize: 3', "gridSize: '3'"],
  ['DB_PATHS.UNREVIEWED', 'const DB_PATHS = {', "const DB_PATHS = { UNREVIEWED: 'new',"],
  ['USER_FIELDS', 'export const USER_FIELDS', 'const USER_FIELDS'],
]) {
  test('rejects schema drift in ' + field, () => {
    assert.throws(() => checkParity(mobile, dashboard.replace(before, after)), error => error.message.includes(field));
  });
}

test('rejects executable schema expressions without running them', () => {
  assert.throws(() => checkParity(mobile.replace('gridSize: 3', 'gridSize: Number(3)'), dashboard), /Expected literal data/);
});
