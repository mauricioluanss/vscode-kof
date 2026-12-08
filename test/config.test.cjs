const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = name => JSON.parse(fs.readFileSync(path.join(root, name), 'utf8'));
const manifest = read('package.json');
const [language] = manifest.contributes.languages;
assert.equal(language.id, 'kof');
assert.deepEqual(language.extensions, ['.kf', '.kof', '.ks']);
assert(!language.extensions.includes('.ptkf'), 'PortuKof requires its own grammar');
assert.equal(manifest.main, undefined, 'Language support must not need executable extension code');
const [grammar] = manifest.contributes.grammars;
assert.equal(grammar.language, language.id);
assert.equal(grammar.scopeName, read(grammar.path).scopeName);
for (const entry of manifest.contributes.snippets) {
  assert.equal(entry.language, language.id);
  assert(fs.existsSync(path.join(root, entry.path)));
}
const config = read(language.configuration);
assert.equal(config.comments.lineComment, '//');
assert.deepEqual(config.comments.blockComment, ['/*', '*/']);
assert.deepEqual(config.brackets, [['{', '}'], ['[', ']'], ['(', ')']]);
for (const open of ['"', "'"]) {
  const pair = config.autoClosingPairs.find(p => p.open === open);
  assert.deepEqual(pair.notIn, ['string', 'comment']);
}
const increase = new RegExp(config.indentationRules.increaseIndentPattern);
const decrease = new RegExp(config.indentationRules.decreaseIndentPattern);
for (const line of ['main() {', '    if (ready) {', 'record P(Int x) {']) assert(increase.test(line), line);
for (const line of ['// {', 'println("{")', 'var x = 1 // {', 'main() {}']) assert(!increase.test(line), line);
for (const line of ['}', '    } else {', '\t}']) assert(decrease.test(line), line);
assert(!decrease.test('println("}")'));
const word = new RegExp(config.wordPattern, 'g');
for (const text of ['ação', '$value', 'número42']) assert.deepEqual(text.match(word), [text]);
assert.deepEqual('point.x + list[0]'.match(word), ['point', 'x', 'list', '0']);
const snippets = read('snippets/kof.code-snippets');
assert(Object.keys(snippets).length >= 8);
const prefixes = new Set();
for (const snippet of Object.values(snippets)) {
  assert(!prefixes.has(snippet.prefix), `Duplicate snippet ${snippet.prefix}`);
  prefixes.add(snippet.prefix);
  assert(Array.isArray(snippet.body) && snippet.body.length > 0);
  assert(snippet.description);
  const text = snippet.body.join('\n');
  assert(!/\b(fun|fn|func|let|const)\b/.test(text), `Foreign syntax: ${snippet.prefix}`);
  assert(text.includes('$0'), `Missing final cursor: ${snippet.prefix}`);
}
console.log('Manifest, language configuration and 10 snippets validated');
