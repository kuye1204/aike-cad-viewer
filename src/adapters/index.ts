import type { ViewerAdapter, ViewerDocument } from '../types/viewer'
import { getExtension } from '../utils/file'
export const LARGE_FILE_WARNING_BYTES = 200 * 1024 * 1024
export const MAX_FILE_BYTES = 1024 * 1024 * 1024 // Other formats: 1 GiB test cap, success not guaranteed
export const MAX_STL_BYTES = 2 * 1024 * 1024 * 1024 // Large binary STL uses sampled preview

const adapters: Record<string, () => Promise<{ [key: string]: ViewerAdapter }>> = {
  step: () => import('./step'), stp: () => import('./step'), stl: () => import('./stl'),
  dxf: () => import('./dxf'), pdf: () => import('./pdf')
}
export async function importViewerFile(file: File): Promise<ViewerDocument> {
  const ext = getExtension(file.name)
  if (!ext) throw new Error('不支持的格式。请使用 STEP/STP、STL、DXF 或 PDF。')
  const cap = ext === 'stl' ? MAX_STL_BYTES : MAX_FILE_BYTES
  if (file.size > cap) throw new Error(`文件超过当前试验上限（${ext === 'stl' ? '2 GB 二进制 STL 抽样预览' : '1 GB' }）；请使用预处理或进一步拆分模型。`)
  if (file.size === 0) throw new Error('文件内容为空')
  const bundle = await adapters[ext]()
  const adapter = ext === 'step' || ext === 'stp' ? bundle.stepAdapter
    : ext === 'stl' ? bundle.stlAdapter : ext === 'dxf' ? bundle.dxfAdapter : bundle.pdfAdapter
  return adapter.load(file)
}
