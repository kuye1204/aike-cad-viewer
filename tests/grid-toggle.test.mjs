import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const app = readFileSync(new URL('../src/App.vue', import.meta.url), 'utf8')
const viewport = readFileSync(new URL('../src/components/ThreeViewport.vue', import.meta.url), 'utf8')

test('3D grid toggle is wired end-to-end', () => {
  assert.match(app, /const showGrid = ref\(true\)/)
  assert.match(app, /:show-grid="showGrid"/)
  assert.match(app, /showGrid = !showGrid/)
  assert.match(viewport, /showGrid: boolean/)
  assert.match(viewport, /gridHelper\.visible = props\.showGrid/)
  assert.match(viewport, /watch\(\(\) => props\.showGrid/)
  assert.doesNotMatch(viewport, /scene\.add\(new THREE\.GridHelper/)
})
