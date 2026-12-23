const test = require('node:test');
const assert = require('node:assert/strict');
const config = require('../firebase.preview.json');

test('preview isolates hosting and excludes unpublished policy and source maps', () => {
  assert.deepEqual(Object.keys(config), ['hosting']);
  const { site, public: folder, ignore, rewrites, headers } = config.hosting;
  assert.equal(site, 'commai-b98fe');
  assert.equal(folder, 'build');
  for (const name of ['privacy.html', 'delete-account.html', '**/*.map']) {
    assert.ok(ignore.includes(name), name);
  }
  assert.deepEqual(rewrites, ['/login', '/logs'].map(source => ({ source, destination: '/index.html' })));
  assert.ok(headers.some(entry => entry.source === '**' &&
    entry.headers.some(h => h.key === 'X-Robots-Tag' && h.value.includes('noindex'))));
});
