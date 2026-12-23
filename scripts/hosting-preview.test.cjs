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

test('review copy distinguishes current feedback and on-device suggestions from older clients', () => {
  const html = require('node:fs').readFileSync(require.resolve('../public/privacy.html'), 'utf8');
  const current = html.split('<strong>Earlier Android versions.')[0];
  assert.match(current, /Word suggestions run on your device/);
  assert.match(current, /Sign in and tap Submit while online/);
  assert.match(current, /does not automatically send feedback/);
  assert.doesNotMatch(current, /queued until|Vertex AI|Hugging Face/);
  assert.match(html, /Earlier Android versions\.[\s\S]+Vertex AI[\s\S]+Hugging Face/);
});
