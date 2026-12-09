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

  // Real Kof shapes: libs/file/FileWriter.kf and libs/enois/Tokens.kf.
  function expectOnLine(source, fragment, text, scope, absent = false) {
    let state = tm.INITIAL, found = false;
    for (const line of source.split('\n')) {
      const result = grammar.tokenizeLine(line, state); state = result.ruleStack;
      if (!line.includes(fragment)) continue;
      let offset = line.indexOf(text, line.indexOf(fragment));
      if (/^[\p{L}\p{Nd}_$]+$/u.test(text)) {
        while (offset >= 0 && (/[\p{L}\p{Nd}_$]/u.test(line[offset - 1] || '') || /[\p{L}\p{Nd}_$]/u.test(line[offset + text.length] || ''))) {
          offset = line.indexOf(text, offset + 1);
        }
      }
      assert(offset >= 0, `Missing token ${text} in ${fragment}`);
      const tokens = result.tokens.filter(t => t.endIndex > offset && t.startIndex < offset + text.length);
      const matches = tokens.length && tokens.every(t => t.scopes.includes(scope + '.kof'));
      assert(absent ? !matches : matches, `${fragment}: ${text} ${absent ? 'must not be' : 'expected'} ${scope}: ${JSON.stringify(result.tokens)}`);
      found = true; checks++;
    }
    assert(found, `Missing line ${fragment}`);
  }
  const writer = fs.readFileSync(path.join(__dirname, 'fixtures/upstream/FileWriter.kf'), 'utf8');
  for (const field of ['path', 'blockSize', 'pending', 'sealed']) {
    const line = writer.split('\n').find(l => new RegExp(`^    [A-Za-z<>]+ ${field}$`).test(l));
    expectOnLine(writer, line, field, 'variable.other.property');
  }
  expectOnLine(writer, 'constructor(String path)', 'path', 'variable.parameter');
  expectOnLine(writer, 'constructor(String path, Int blockSize)', 'blockSize', 'variable.parameter');
  expectOnLine(writer, 'void write(Int[] bytes, Int n)', 'bytes', 'variable.parameter');
  expectOnLine(writer, 'Int n)', 'n', 'variable.parameter');
  expectOnLine(writer, 'this.path = path', 'path', 'variable.other.property');
  expectOnLine(writer, 'this.pending.add(bytes[i])', 'pending', 'variable.other.property');
  expectOnLine(writer, 'this.pending.add(bytes[i])', 'add', 'entity.name.function');
  expectOnLine(writer, 'var out = new Int[n]', 'out', 'variable.other.property', true);
  for (const source of [
    'String greet(String name) {',
    'greet(name: String): String {',
    'greet(\n    name: String\n): String {',
    'greet(\n    String name\n): String {',
    'extern "lib" greet(String name): Int',
    'var callback = (name: String) -> name',
    'String greet(final String name = "hi") {',
    'String greet(@Named("value") String name) {'
  ]) expectOnLine(source, source.includes('name:') ? 'name:' : 'String name', 'name', 'variable.parameter');
  for (const type of ['String?', 'Int[]', 'List<String>', 'Map<String, List<Int>>', '(Int, String) -> Bool', 'List<(Int) -> String>', 'Buffer(U8)', 'pkg.Widget']) {
    expectOnLine(`void use(${type} value) {}`, 'value', 'value', 'variable.parameter');
    expectOnLine(`use(value: ${type}) {}`, 'value:', 'value', 'variable.parameter');
  }
  expectOnLine('void use(List<Map<String, List<Int>>> values) {}', 'values', 'values', 'variable.parameter');
  const record = 'record ThemeColor(Int r, Int g, Int b)';
  for (const field of ['r','g','b']) expectOnLine(record, `Int ${field}`, field, 'variable.other.property');
  for (const source of [
    'class Box { String name }',
    'class Box\n{\n String name\n}',
    'class Box<T> extends Base implements Named { String name }',
    'record Box(String value) { String name }',
    'record Box(String value)\n{\n String name\n}',
    'entity Box { name: String unique }'
  ]) expectOnLine(source, source.includes('name:') ? 'name:' : 'String name', 'name', 'variable.other.property');
  for (const source of ['println(point.x)', 'this.name = name', 'var x = items[0].name', 'obj.\u00e1rea', 'obj.$field']) {
    const text = source.includes('point.x') ? 'x' : source.includes('$field') ? '$field' : source.includes('\u00e1rea') ? '\u00e1rea' : 'name';
    expectOnLine(source, '.' + text, text, 'variable.other.property');
  }
  expectOnLine('println(user.name, next(42))', 'next(', 'next', 'variable.parameter', true);
  expectOnLine('void f(String name = join("hi", suffix(42)), Int count = 1) {}', 'count', 'count', 'variable.parameter');
  expectOnLine('void f(String name = join("hi", suffix(42)), Int count = 1) {}', 'suffix', 'suffix', 'variable.parameter', true);
  expectOnLine('var x = obj.method<Int>(42)', '.method', 'method', 'entity.name.function');
  expectOnLine('var x = obj.method<Int>(42)', '.method', 'method', 'variable.other.property', true);
  expectOnLine('package some.path', 'some.path', 'path', 'variable.other.property', true);
  expectOnLine('import pkg.Widget', 'pkg.Widget', 'Widget', 'variable.other.property', true);
  expectOnLine('class Box { void f() { String local = "x" } String field }', 'String local', 'local', 'variable.other.property', true);
  expectOnLine('record P(Int x)\nvoid f(String name) {}', 'String name', 'name', 'variable.parameter');
  expectOnLine('class Box { void f() { if (true) { println(1) } } String field }', 'String field', 'field', 'variable.other.property');

  expectOnLine('import pkg.Widget as W', 'as W', 'as', 'keyword.operator.word');
  expectOnLine('class P { String name = "field"\n Bool ok = true }', 'String name', 'name', 'variable.other.property');
  expectOnLine('class P { String name = "field"\n Bool ok = true }', '"field"', 'field', 'string.quoted.double');
  expectOnLine('class P { Int run(Int input) = input + 1 }', 'Int input', 'input', 'variable.parameter');
  expectOnLine('class P { List<String> names }', 'names', 'names', 'variable.other.property');
  expectOnLine('class P { String? label }', 'label', 'label', 'variable.other.property');
  expectOnLine('class P { Int[] data }', 'data', 'data', 'variable.other.property');
  expectOnLine('record R(Int value = pick(1, 2), String name = "hi")', 'String name', 'name', 'variable.other.property');
  expectOnLine('var f = (Int n) -> n + 1', 'Int n', 'n', 'variable.parameter');
  expectOnLine('var f = (x: Int, y: Int) -> x + y', 'y:', 'y', 'variable.parameter');
  expectOnLine('class P { P(String name) { this.name = name } }', 'String name', 'name', 'variable.parameter');
  expectOnLine('class P { String f(String name) { if (true) { return name } } String other }', 'String other', 'other', 'variable.other.property');
  expectOnLine('void f(Int a = 1, String b = "literal", Bool c = true) {}', '"literal"', 'literal', 'string.quoted.double');
  expectOnLine('void f(Int a = 1, String b = "literal", Bool c = true) {}', 'Bool c', 'c', 'variable.parameter');
  expectOnLine('void f(Int value) { println(value) }', 'println(value)', 'value', 'variable.parameter', true);
  expectOnLine('println((value + 1), obj.field)', 'value +', 'value', 'variable.parameter', true);
  expectOnLine('println(x as String)', 'as String', 'String', 'variable.parameter', true);
  expectOnLine('println("obj.field")', 'obj.field', 'field', 'variable.other.property', true);
  expectOnLine('// void fake(String name) { obj.field }', 'String name', 'name', 'variable.parameter', true);
  expectOnLine('// void fake(String name) { obj.field }', 'obj.field', 'field', 'variable.other.property', true);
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
