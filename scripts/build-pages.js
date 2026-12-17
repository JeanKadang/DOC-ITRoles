'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { ROOT, getRoles } = require('../server');
const { CHAPTER_LIST } = require('../catalogueConfig');

function buildPages(out) {
  fs.mkdirSync(out, { recursive: true });
  if (fs.readdirSync(out).length) throw new Error('Use an empty output directory');
  const catalogue = getRoles();
  const content = {};
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const documents = new Set([...html.matchAll(/['"](docs\/[\w/-]+\.md)['"]/g)].map(m => m[1]));
  for (const chapter of CHAPTER_LIST) documents.add('docs/chapters/' + chapter.id + '.md');
  for (const domain of Object.values(catalogue)) {
    for (const item of [...domain.roles, ...domain.references]) documents.add(item.file);
  }
  for (const file of documents) content[file] = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const write = (name, value) => fs.writeFileSync(path.join(out, name), value);
  write('catalogue.json', JSON.stringify(catalogue));
  write('content.json', JSON.stringify(content));
  for (const name of ['vendor', 'LICENSE', 'LICENSES', 'catalogueConfig.js', 'viewer-logic.js',
    'catalogue-search.js', 'scripts/static-catalogue.js']) {
    fs.cpSync(path.join(ROOT, name), path.join(out, path.basename(name)), { recursive: true });
  }
  const marker = '<!-- Static catalogue adapter -->';
  if (!html.includes(marker)) throw new Error('Missing static viewer entry point');
  write('index.html', html.replace(marker,
    '<script src="./catalogue-search.js"></script>\n    <script src="./static-catalogue.js"></script>')
    .replace('<meta charset="UTF-8">', `<meta charset="UTF-8">
    <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'none'">`)
    .replace('</nav>', `<small style="display:block;padding:8px 14px;color:inherit">© <a style="color:inherit" href="https://github.com/JeanKadang/DOC-ITRoles">Jean Kadang and DOC-ITRoles contributors</a> · Unmodified catalogue · <a style="color:inherit" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></small></nav>`));
}

if (require.main === module) {
  const out = path.join(ROOT, '_site');
  fs.rmSync(out, { recursive: true, force: true });
  buildPages(out);
}
module.exports = { buildPages };
