// Run with npm test; dependencies are local to this project.
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const tm = require('vscode-textmate');
const onig = require('vscode-oniguruma');
(async () => {
  const wasm = fs.readFileSync(require.resolve('vscode-oniguruma/release/onig.wasm'));
  await onig.loadWASM(wasm.buffer.slice(wasm.byteOffset, wasm.byteOffset + wasm.byteLength));
  const grammarPath = process.argv[2] || path.join(__dirname, '..', 'syntaxes', 'kof.tmLanguage.json');
  const registry = new tm.Registry({
    onigLib: Promise.resolve({createOnigScanner: s => new onig.OnigScanner(s), createOnigString: s => new onig.OnigString(s)}),
    loadGrammar: async () => tm.parseRawGrammar(fs.readFileSync(grammarPath, 'utf8'), grammarPath)
  });
  const grammar = await registry.loadGrammar('source.kof');
  let checks = 0;
  function check(source, text, scope, occurrence = 0) {
    let state = tm.INITIAL, found = false;
    for (const line of source.split('\n')) {
      const result = grammar.tokenizeLine(line, state);
      state = result.ruleStack;
      let offset = -1;
      for (let i = 0; i <= occurrence; i++) offset = line.indexOf(text, offset + 1);
      if (offset < 0) continue;
      const covered = result.tokens.filter(t => t.endIndex > offset && t.startIndex < offset + text.length);
      const token = covered.length && covered.every(t => t.scopes.includes(scope + '.kof'));
      assert(token, `${text} expected ${scope}: ${JSON.stringify(result.tokens)}`);
      found = true;
    }
    assert(found, `Missing fixture ${text}`); checks++;
  }
  check('record Point(Int x, Int y)', 'Point', 'entity.name.type');
  check('class Child extends Parent implements Named {', 'Parent', 'entity.name.type');
  check('enum Color { RED, BLUE }', 'Color', 'entity.name.type');
  check('entity User { id: Long generated unique }', 'User', 'entity.name.type');
  for (const source of ['String greet(String name) {', 'greet(name: String): String {', 'Bool greet(Int x) = x > 0', 'greet(\nname: String\n): String {'])
    check(source, 'greet', 'entity.name.function');
  check('println(join("hi", nested(42)))', '"hi"', 'string.quoted.double');
  check('println(join("hi", nested(42)))', '42', 'constant.numeric');
  check('println("// not a comment") // comment', '// comment', 'comment.line.double-slash');
  check('/* first\nsecond */ println(1)', 'second', 'comment.block');
  check('println("a\\\"b")', '\\"', 'constant.character.escape');
  check("var c = '\\u0041'", '\\u0041', 'constant.character.escape.unicode');
  check('var n = 0xFFL', '0xFFL', 'constant.numeric.hex');
  check('var n = 1.25e-3F', '1.25e-3F', 'constant.numeric');
  for (const op of ['>>>=','>>=','<<=','+=','-=','*=','/=','%=','&=','|=','^=','='])
    check(`x ${op} 1`, op, 'keyword.operator.assignment');
  for (const op of ['>>>','>>','<<','&','|','^']) check(`x ${op} y`, op, 'keyword.operator.bitwise');
  for (const op of ['&&','||','!']) check(`x ${op} y`, op, 'keyword.operator.logical');
  check('var f = (x: Int) -> x + 1', '->', 'keyword.operator.arrow');
  check('for (var x in listOf(1)) println(x)', 'in', 'keyword.operator.word');
  for (const word of ['spawn','await','assert']) check(`${word} task()`, word, 'keyword.control');
  check('@Test(value = "hi")', '@Test', 'storage.type.annotation');
  check('foreign module libc {', 'module', 'keyword.declaration');
  check('sealed class Shape {', 'sealed', 'storage.modifier');
  check('value record Id(Int value)', 'value', 'storage.modifier');
  check('expr email {\n one_or_more { letter }\n "@"\n}', 'letter', 'keyword.other.expr');
  check('Int ação(Int número) = número', 'ação', 'entity.name.function');
  check('Int $work() = 1', '$work', 'entity.name.function');
  for (const word of ['fun','fn','func']) check(`${word} f() {}`, word, 'invalid.illegal.reserved');
  for (const source of ['var sealed = 1', 'var value = 1', 'var expr = 1', 'var audited = 1', 'var inValue = 1', 'var $if = 1']) {
    const word = source.split(' ')[1], offset = source.indexOf(word);
    const tokens = grammar.tokenizeLine(source, tm.INITIAL).tokens;
    assert(!tokens.some(t => t.startIndex <= offset && t.endIndex > offset && t.scopes.some(s => /^(keyword|storage\.modifier)/.test(s))), source);
    checks++;
  }
  // Tokenize bundled fixtures with multiline state and catch stalled regexes.
  let files = 0;
  function walk(dir) {
    for (const e of fs.readdirSync(dir, {withFileTypes:true})) {
      const file = path.join(dir, e.name);
      if (e.isDirectory()) walk(file);
      else if (/\.(kf|kof|ks)$/.test(e.name)) {
        let state = tm.INITIAL;
        for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
          const r = grammar.tokenizeLine(line, state);
          assert(!r.stoppedEarly, file); state = r.ruleStack;
        }
        assert.equal(state.depth, 1, `Unclosed lexical region: ${file}`);
        files++;
      }
    }
  }
  walk(path.join(__dirname, 'fixtures'));
  console.log(`${checks} assertions passed; ${files} fixture files tokenized`);
})().catch(e => { console.error(e); process.exitCode = 1; });
