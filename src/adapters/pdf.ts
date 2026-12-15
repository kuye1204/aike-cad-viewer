import type { PdfDocument, ViewerAdapter } from '../types/viewer'
export const pdfAdapter: ViewerAdapter = {
  extensions: ['pdf'],
  async load(file: File): Promise<PdfDocument> {
    const bytes = new Uint8Array(await file.arrayBuffer())
    const signature = new TextDecoder('ascii').decode(bytes.slice(0, 5))
    if (signature !== '%PDF-') throw new Error('这不是有效的 PDF 文件头')
    return { kind: 'pdf', bytes }
  }
}
