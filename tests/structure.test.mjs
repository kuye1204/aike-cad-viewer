import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const root = process.cwd()
const read = (path) => readFileSync(join(root, path), 'utf8')

test('Vue and Vite entry points are present', () => {
  for (const file of ['index.html', 'src/App.vue', 'src/main.ts', 'src/style.css', 'vite.config.ts', 'tsconfig.json']) {
    assert.equal(existsSync(join(root, file)), true, file)
  }
})

test('All four viewer adapters and a dispatcher are present', () => {
  const adapters = readdirSync(join(root, 'src/adapters'))
  for (const file of ['step.ts', 'stl.ts', 'dxf.ts', 'pdf.ts', 'index.ts']) assert.ok(adapters.includes(file))
  for (const ext of ['step', 'stp', 'stl', 'dxf', 'pdf']) assert.ok(read('src/utils/file.ts').includes(`'${ext}'`))
})

test('Local providers do not silently call the network', () => {
  const api = read('src/api/contracts.ts')
  for (const name of ['FileProvider', 'ProjectProvider', 'AuthProvider', 'AnnotationProvider', 'VersionProvider']) assert.ok(api.includes(name))
  const local = read('src/api/local.ts')
  assert.ok(local.includes('LocalAuthProvider'))
  assert.ok(!local.includes('fetch('), 'local provider must not silently call network')
})

test('Synthetic STL and DXF demonstration files are available', () => {
  const stl = read('examples/demo.stl')
  const dxf = read('examples/demo.dxf')
  assert.equal((stl.match(/facet normal/g) || []).length, 6)
  assert.ok(dxf.includes('ENTITIES'))
  assert.ok(dxf.includes('CIRCLE'))
  assert.ok(dxf.trim().endsWith('EOF'))
})

test('Synthetic STEP and PDF sample files are available', () => {
  assert.ok(existsSync(join(root, 'examples/demo.step')))
  assert.ok(read('examples/demo.step').startsWith('ISO-10303-21'))
  const pdf = readFileSync(join(root, 'examples/demo.pdf'))
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-')
})

test('No desktop compiler or global installation scripts are included', () => {
  const scripts = JSON.parse(read('package.json')).scripts
  assert.ok(!Object.values(scripts).some(v => /cargo|rustup|winget|choco|setx|vswhere/i.test(v)))
  assert.ok(!existsSync(join(root, 'src-tauri')))
})

test('The shipped STEP WASM asset is present', () => {
  assert.ok(existsSync(join(root, 'public/occt-import-js.wasm')))
})
