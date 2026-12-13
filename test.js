const test = require('node:test')
const assert = require('node:assert/strict')
const {spawnSync} = require('node:child_process')
const {pseudo,compare} = require('./core')
const run = (args,input) => spawnSync(process.execPath,['cli.js',...args],{cwd:__dirname,encoding:'utf8',input})

test('token preservation across every mode', () => {
  const a = {nested:['<b>Hi {{name}}</b> ${price} {n} %1$s %d %% https://example.com',false,null,4]}
  for (const mode of ['rtl','long','accent']) {
    const b = pseudo(a,mode)
    assert.deepEqual(compare(a,b),[])
    assert.notEqual(a.nested[0],b.nested[0])
    assert.deepEqual(a.nested.slice(1),b.nested.slice(1))
  }
})
test('isolates RTL runs and preserves whitespace', () => {
  assert.equal(pseudo(' Pay {n}', 'rtl'),' \u2067اختبار Payــ\u2069 {n}')
  assert.ok(pseudo('ABC','long').length > pseudo('ABC','accent').length)
})
test('named arguments can move but duplicates and printf order matter', () => {
  assert.deepEqual(compare('{a} {b}','{b} {a}'),[])
  assert.equal(compare('{a} {a}','{a}')[0].code,'tokens')
  assert.equal(compare('%s %d','%d %s')[0].code,'tokens')
})
test('JSON pointer paths, types, extra and empty translations', () => {
  const issues = compare({'a/b~':1,k:['Hi',false]},{k:[' ',1],x:0})
  assert.deepEqual(issues.map(i=>[i.path,i.code]),[['/a~1b~0','missing'],['/k/0','blank'],['/k/1','type'],['/x','extra']])
})
test('prototype-like keys survive round trip', () => {
  const a = JSON.parse('{"__proto__":"hello"}')
  assert.equal(Object.hasOwn(pseudo(a,'long'),'__proto__'),true)
  assert.equal(compare(a,{})[0].code,'missing')
})
test('CLI example contracts', () => {
  assert.equal(run(['check','examples/en.json','examples/ar.json']).status,0)
  const result = run(['check','examples/en.json','examples/fr-broken.json','--json'])
  assert.equal(result.status,1)
  assert.deepEqual(JSON.parse(result.stdout).map(i=>i.code),['tokens','missing'])
  assert.equal(run(['long','-'],'{').status,2)
  assert.equal(JSON.parse(run(['accent','-'],'"a"').stdout),'⟦á⟧')
})
