import { STLLoader } from 'three/addons/loaders/STLLoader.js'
import type { ViewerAdapter, ThreeDDocument, MeshData } from '../types/viewer'

/**
 * Lossless-geometry display path for binary STL: never skip triangles.
 * Splitting the mesh keeps individual typed arrays manageable, but does NOT
 * reduce total RAM or GPU memory needed to display the full model.
 */
const STREAMING_START_BYTES = 64 * 1024 * 1024
const READ_CHUNK_TRIANGLES = 160_000
const STL_HEADER_BYTES = 84
const STL_TRIANGLE_BYTES = 50
// The expanded positions + normals are ~72 bytes per triangle, *before* GPU copies.
// Desktop-only experimental guard. A larger number is not a memory guarantee.
const MAX_DESKTOP_EXPANDED_BYTES = 1200 * 1024 * 1024
const MAX_MOBILE_EXPANDED_BYTES = 96 * 1024 * 1024

function isMobile(): boolean {
  return typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
}

function readBinaryHeader(header: ArrayBuffer, fileSize: number): number {
  if (header.byteLength !== STL_HEADER_BYTES) throw new Error('STL 文件头不完整')
  const count = new DataView(header).getUint32(80, true)
  if (count < 1) throw new Error('二进制 STL 没有三角面')
  const expectedSize = STL_HEADER_BYTES + count * STL_TRIANGLE_BYTES
  // Allow only a small trailing extension, as in the previous implementation.
  if (expectedSize > fileSize || fileSize - expectedSize > 512) {
    throw new Error('大文件目前仅支持标准二进制 STL，且文件长度必须与三角面数一致；不支持大型 ASCII STL。')
  }
  return count
}

async function loadLargeBinaryStl(file: File): Promise<ThreeDDocument> {
  const header = await file.slice(0, STL_HEADER_BYTES).arrayBuffer()
  const triangleCount = readBinaryHeader(header, file.size)
  const expandedBytes = triangleCount * 9 * Float32Array.BYTES_PER_ELEMENT * 2
  const budgetBytes = isMobile() ? MAX_MOBILE_EXPANDED_BYTES : MAX_DESKTOP_EXPANDED_BYTES
  if (expandedBytes > budgetBytes) {
    const totalMiB = Math.round(expandedBytes / 1024 / 1024)
    throw new Error(`该 STL 共 ${triangleCount.toLocaleString()} 个三角面，预计仅几何数组就需要约 ${totalMiB} MiB，超过当前设备的完整显示安全阈值。未执行跳面抽样；请先在本机使用专业工具生成保形简化模型。`)
  }

  const meshes: MeshData[] = []
  let loadedCount = 0
  const parts = Math.ceil(triangleCount / READ_CHUNK_TRIANGLES)
  try {
    for (let first = 0; first < triangleCount; first += READ_CHUNK_TRIANGLES) {
      const count = Math.min(READ_CHUNK_TRIANGLES, triangleCount - first)
      const byteOffset = STL_HEADER_BYTES + first * STL_TRIANGLE_BYTES
      const bytes = await file.slice(byteOffset, byteOffset + count * STL_TRIANGLE_BYTES).arrayBuffer()
      if (bytes.byteLength !== count * STL_TRIANGLE_BYTES) throw new Error(`STL 分块读取不完整（第 ${meshes.length + 1} 块）`)

      const view = new DataView(bytes)
      const positions = new Float32Array(count * 9)
      const normals = new Float32Array(count * 9)
      for (let i = 0; i < count; i++) {
        const r = i * STL_TRIANGLE_BYTES
        const o = i * 9
        for (let vertex = 0; vertex < 3; vertex++) {
          const input = r + 12 + vertex * 12
          const output = o + vertex * 3
          const x = view.getFloat32(input, true)
          const y = view.getFloat32(input + 4, true)
          const z = view.getFloat32(input + 8, true)
          if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
            throw new Error(`STL 包含无效顶点坐标（三角面 ${first + i + 1}），已停止加载。`)
          }
          positions[output] = x
          positions[output + 1] = y
          positions[output + 2] = z
        }
        let nx = view.getFloat32(r, true)
        let ny = view.getFloat32(r + 4, true)
        let nz = view.getFloat32(r + 8, true)
        let length = Math.hypot(nx, ny, nz)
        if (!Number.isFinite(length) || length < 1e-12) {
          const ax = positions[o + 3] - positions[o]
          const ay = positions[o + 4] - positions[o + 1]
          const az = positions[o + 5] - positions[o + 2]
          const bx = positions[o + 6] - positions[o]
          const by = positions[o + 7] - positions[o + 1]
          const bz = positions[o + 8] - positions[o + 2]
          nx = ay * bz - az * by
          ny = az * bx - ax * bz
          nz = ax * by - ay * bx
          length = Math.hypot(nx, ny, nz)
        }
        if (Number.isFinite(length) && length > 1e-12) {
          nx /= length
          ny /= length
          nz /= length
        } else {
          nx = ny = nz = 0
        }
        for (let v = 0; v < 3; v++) {
          const j = o + v * 3
          normals[j] = nx
          normals[j + 1] = ny
          normals[j + 2] = nz
        }
      }
      meshes.push({
        id: `stl-part-${meshes.length + 1}`,
        name: `${file.name}（分块 ${meshes.length + 1}/${parts}）`,
        positions,
        normals
      })
      loadedCount += count
      // Each file.slice().arrayBuffer() yields to the browser between chunks;
      // this is NOT a worker thread and heavy models may still be slow.
    }
  } catch (error) {
    meshes.length = 0
    throw error
  }
  if (loadedCount !== triangleCount) throw new Error('STL 全量读取计数不一致，拒绝显示不完整模型')

  return {
    kind: 'three-d',
    unit: '未定义（请自行核对 mm/in）',
    approximationWarning: `二进制 STL 已完整读取 ${triangleCount.toLocaleString()} 个三角面（${parts} 个渲染分块），未跳面抽样。STL 为三角网格且无标准长度单位，测量不适用于工程验收。源文件未修改。`,
    meshes
  }
}

export const stlAdapter: ViewerAdapter = {
  extensions: ['stl'],
  async load(file: File): Promise<ThreeDDocument> {
    if (file.size > STREAMING_START_BYTES) return loadLargeBinaryStl(file)
    const bytes = await file.arrayBuffer()
    const geometry = new STLLoader().parse(bytes)
    const pos = geometry.getAttribute('position')
    const normal = geometry.getAttribute('normal')
    if (!pos || pos.count === 0) throw new Error('STL 文件没有可显示的三角面')
    const result: ThreeDDocument = {
      kind: 'three-d',
      unit: '未定义（请自行核对 mm/in）',
      approximationWarning: 'STL 是三角网格，测量结果仅供参考；文件本身没有标准长度单位。',
      meshes: [{
        id: 'mesh-0',
        name: file.name,
        positions: pos.array instanceof Float32Array ? pos.array : Float32Array.from(pos.array),
        normals: normal ? (normal.array instanceof Float32Array ? normal.array : Float32Array.from(normal.array)) : undefined,
        indices: geometry.index ? Uint32Array.from(geometry.index.array) : undefined
      }]
    }
    geometry.dispose()
    return result
  }
}
