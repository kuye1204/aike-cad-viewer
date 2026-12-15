import type { SupportedExtension } from '../types/viewer'

export const supportedExtensions: readonly SupportedExtension[] = ['step', 'stp', 'stl', 'dxf', 'pdf']
export function getExtension(name: string): SupportedExtension | null {
  const suffix = name.slice(name.lastIndexOf('.') + 1).toLowerCase()
  return supportedExtensions.includes(suffix as SupportedExtension) ? suffix as SupportedExtension : null
}
export function friendlyFileSize(bytes: number): string {
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(2)} MB` : `${(bytes / 1024).toFixed(1)} KB`
}
export function exportBlob(fileName: string, blob: Blob): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1_000)
}
