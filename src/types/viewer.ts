export type ViewerKind = 'three-d' | 'dxf' | 'pdf'
export type ShadingMode = 'shaded' | 'shaded-edges' | 'wireframe'
export type SupportedExtension = 'stp' | 'step' | 'stl' | 'dxf' | 'pdf'
export type Vec2 = { x: number; y: number }

export type MeshData = {
  id: string
  name: string
  positions: number[] | Float32Array
  normals?: number[] | Float32Array
  indices?: number[] | Uint32Array
  color?: [number, number, number]
}
export type ThreeDDocument = {
  kind: 'three-d'
  meshes: MeshData[]
  unit: string
  approximationWarning: string
}
export type DxfShape =
  | { id: string; layer: string; kind: 'line'; from: Vec2; to: Vec2 }
  | { id: string; layer: string; kind: 'polyline'; points: Vec2[]; closed?: boolean }
  | { id: string; layer: string; kind: 'circle'; center: Vec2; radius: number }
  | { id: string; layer: string; kind: 'text'; position: Vec2; text: string; height: number }
export type DxfDocument = {
  kind: 'dxf'
  shapes: DxfShape[]
  layers: string[]
  bounds: { x: number; y: number; width: number; height: number }
  unsupportedCount: number
  unit: string
}
export type PdfDocument = {
  kind: 'pdf'
  bytes: Uint8Array
}
export type ViewerDocument = ThreeDDocument | DxfDocument | PdfDocument
export type LoadedFile = {
  id: string
  name: string
  size: number
  loadedAt: string
  extension: SupportedExtension
  document: ViewerDocument
}
export type Annotation = {
  id: string
  fileId: string
  text: string
  createdAt: string
}
export interface ViewerAdapter {
  extensions: readonly SupportedExtension[]
  load(file: File): Promise<ViewerDocument>
}
