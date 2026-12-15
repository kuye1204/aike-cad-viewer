import { copyFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
const src = join('node_modules', 'occt-import-js', 'dist', 'occt-import-js.wasm')
const dest = join('public', 'occt-import-js.wasm')
if (!existsSync(src)) {
  console.error(`未找到 ${src}，请先在该项目目录执行 npm install。`)
  process.exitCode = 1
} else {
  copyFileSync(src, dest)
  console.log(`WASM 资源已复制至 ${dest}`)
}
