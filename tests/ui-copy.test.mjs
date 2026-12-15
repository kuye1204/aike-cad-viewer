import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const root = new URL('../', import.meta.url)

test('Grid toggle labels are present in the toolbar', () => {
  const app = readFileSync(new URL('src/App.vue', root), 'utf8')
  assert.match(app, /隐藏网格/)
  assert.match(app, /显示网格/)
})

test('Supported format copy matches the implemented adapters', () => {
  const app = readFileSync(new URL('src/App.vue', root), 'utf8')
  for (const label of ['STEP / STP', 'STL', 'DXF', 'PDF']) assert.ok(app.includes(label), label)
  assert.ok(app.includes('DWG、NX PRT 暂不支持'))
})

test('No internal-only build label remains', () => {
  const app = readFileSync(new URL('src/App.vue', root), 'utf8')
  assert.ok(!app.includes('INTERNAL V'))
  assert.ok(app.includes('COMMUNITY V'))
})
