const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

test('retired endpoint has no Admin SDK dependency or request access', () => {
  const exports = {};
  const source = fs.readFileSync(require.resolve('../functions/index.js'), 'utf8');
  vm.runInNewContext(source, {
    exports,
    require(name) {
      assert.equal(name, 'firebase-functions/v2/https');
      return {
        onRequest(options, handler) {
          assert.equal(options.invoker, 'private');
          assert.equal(options.region, 'us-central1');
          return handler;
        },
      };
    },
  });
  let ended = false;
  exports.setUserPassword(undefined, {
    status(code) {
      assert.equal(code, 410);
      return { end() { ended = true; } };
    },
  });
  assert.ok(ended);
  assert.deepEqual(Object.keys(require('../firebase.json')), ['hosting']);
});
