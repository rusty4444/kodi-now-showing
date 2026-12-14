// Tests for the pure helpers inlined in www/now_showing.html.
// Run with: node --test test/helpers.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../www/now_showing.html', import.meta.url), 'utf8');
const start = html.indexOf('// ===== HELPERS =====');
const end = html.indexOf('// ===== END HELPERS =====');
assert.ok(start > 0 && end > start, 'helper block markers present in now_showing.html');
const { readSettings, cssUrl, setInfoTags } = new Function(
  `${html.slice(start, end)}\nreturn { readSettings, cssUrl, setInfoTags };`,
)();

function fakeContainer() {
  const doc = {
    createElement: (tag) => ({ tag, className: '', textContent: '', get innerHTML() { throw new Error('innerHTML used'); } }),
  };
  const children = [];
  return {
    ownerDocument: doc,
    children,
    get firstChild() { return children[0]; },
    removeChild(child) { children.splice(children.indexOf(child), 1); },
    appendChild(child) { children.push(child); },
    set innerHTML(_) { throw new Error('innerHTML used'); },
  };
}

test('setInfoTags writes metadata as text, never HTML', () => {
  const box = fakeContainer();
  box.appendChild({ old: true });
  setInfoTags(box, ['Movie', '<img src=x onerror=alert(1)>', '1h 5m']);
  assert.equal(box.children.length, 3);
  assert.deepEqual(box.children.map((c) => c.textContent), ['Movie', '<img src=x onerror=alert(1)>', '1h 5m']);
  assert.ok(box.children.every((c) => c.className === 'info-tag' && c.tag === 'span'));
});

test('cssUrl quotes the value and escapes characters that end it', () => {
  assert.equal(cssUrl('/api/image?a=(1)&b=2'), 'url("/api/image?a=(1)&b=2")');
  assert.equal(cssUrl('a"b\\c\nd'), 'url("a\\22 b\\5c c\\a d")');
});

test('readSettings prefers the URL fragment over the query string', () => {
  assert.deepEqual(readSettings('?ha_url=http://q:8123&token=fromquery', '#token=fromhash'),
    { haUrl: 'http://q:8123', token: 'fromhash' });
  assert.deepEqual(readSettings('', ''), { haUrl: '', token: '' });
  assert.deepEqual(readSettings('?token=only', ''), { haUrl: '', token: 'only' });
});

test('page no longer builds the info tags or poster url() unsafely', () => {
  assert.ok(!/infoMeta\.innerHTML\s*=/.test(html));
  assert.ok(!html.includes('`url(${'));
  assert.ok(html.includes('img.onerror'), 'poster has an image error handler');
});
