const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { buildPages } = require('../scripts/build-pages');
const { ROOT, getRoles } = require('../server');
const { CHAPTER_LIST } = require('../catalogueConfig');

test('Pages includes all catalogue files, resources, chapters and local assets', t => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'roles-build-'));
  t.after(() => fs.rmSync(out, { recursive: true, force: true }));
  buildPages(out);
  const read = name => fs.readFileSync(path.join(out, name), 'utf8');
  const catalogue = JSON.parse(read('catalogue.json'));
  assert.deepEqual(catalogue, JSON.parse(JSON.stringify(getRoles())));
  const files = JSON.parse(read('content.json'));
  const html = read('index.html');
  for (const [, src] of html.matchAll(/<script src="([^"]+)"/g)) {
    assert.ok(src.startsWith('./') && fs.existsSync(path.join(out, src)), src);
  }
  assert.ok(html.includes('static-catalogue.js'));
  assert.ok(!fs.existsSync(path.join(out, 'server.js')));
  const expected = Object.values(catalogue).flatMap(d => [...d.roles, ...d.references].map(r => r.file));
  for (const c of CHAPTER_LIST) expected.push('docs/chapters/' + c.id + '.md');
  for (const [, file] of html.matchAll(/file: '(docs\/[^']+\.md)'/g)) expected.push(file);
  for (const file of expected) assert.ok(files[file] === fs.readFileSync(path.join(ROOT, file), 'utf8'), file);
  assert.throws(() => buildPages(out), /empty output/);
});
