const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {TextDecoder} = require('node:util');
const root = path.join(__dirname, '..');
const decoder = new TextDecoder('utf-8', {fatal: true});
const read = name => decoder.decode(fs.readFileSync(path.join(root, name)));
// These prose assets contain no intentional question marks. Regexes and Kof's
// nullable marker are checked separately, without banning valid syntax.
for (const file of ['README.md', 'CHANGELOG.md', 'NOTICE']) {
  const text = read(file);
  assert(!/[?\uFFFD]/.test(text), `Corrupted prose in ${file}`);
}
const manifest = JSON.parse(read('package.json'));
assert(!/[?\uFFFD]/.test(manifest.description), 'Corrupted extension description');
assert(manifest.description.includes('identifica\u00e7\u00e3o'), 'Expected accented Portuguese metadata');
for (const snippet of Object.values(JSON.parse(read('snippets/kof.code-snippets')))) {
  assert(!/[?\uFFFD]/.test(snippet.description), `Corrupted snippet: ${snippet.prefix}`);
}
assert(read('test/fixtures/showcase.kf').includes('Ol\u00e1, '), 'Expected UTF-8 sample string');
console.log('UTF-8 metadata, documentation, snippets and sample text validated');
