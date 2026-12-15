import type { MeshData, ThreeDDocument, ViewerAdapter } from '../types/viewer'

// OCCT Emscripten WASM is copied to public/occt-import-js.wasm by npm run prepare:wasm.
// This adapter is intentionally isolated: it can later be swapped for a native OCCT service.
export const stepAdapter: ViewerAdapter = {
  extensions: ['step', 'stp'],
  async load(file: File): Promise<ThreeDDocument> {
    const moduleImport = await import('occt-import-js')
    const factory = (moduleImport as unknown as { default?: (options: unknown) => Promise<any> }).default
      ?? (moduleImport as unknown as (options: unknown) => Promise<any>)
    const wasmUrl = new URL(`${import.meta.env.BASE_URL}occt-import-js.wasm`, window.location.href).toString()
    const occt = await factory({ locateFile: () => wasmUrl })
   const result = occt.ReadStepFile(new Uint8Array(await file.arrayBuffer()), {
  linearUnit: 'millimeter',
  linearDeflectionType: 'absolute_value',
  linearDeflection: 0.1,
  angularDeflection: 0.2
})
    if (!result?.success || !Array.isArray(result.meshes)) throw new Error('STEP 解析失败或文件不含可用几何')
    const meshes: MeshData[] = result.meshes.map((mesh: any, index: number) => ({
      id: `step-${index}`, name: mesh.name || `实体 ${index + 1}`,
      positions: mesh.attributes?.position?.array || [],
      normals: mesh.attributes?.normal?.array,
      indices: mesh.index?.array,
      color: mesh.color && mesh.color.length === 3 ? mesh.color as [number, number, number] : undefined
    })).filter((mesh: MeshData) => mesh.positions.length > 0)
    if (!meshes.length) throw new Error('STEP 导入成功，但没有可绘制的网格')
    return {
      kind: 'three-d', meshes, unit: 'mm（OCCT 默认输出）',
      approximationWarning: '显示由 STEP 转换的三角网格，测量属于近似值；复杂装配位姿尚需实测验证。'
    }
  }
}
