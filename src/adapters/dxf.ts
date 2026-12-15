import DxfParser from 'dxf-parser'
import type { DxfDocument, DxfShape, Vec2, ViewerAdapter } from '../types/viewer'

type Entity = Record<string, any>
const v2 = (p: Entity): Vec2 => ({ x: Number(p.x) || 0, y: -(Number(p.y) || 0) })
function arcSegments(center: Vec2, radius: number, startAngle: number, endAngle: number): Vec2[] {
  let sweep = endAngle - startAngle
  while (sweep <= 0) sweep += 360
  const steps = Math.max(12, Math.ceil(sweep / 6))
  return Array.from({ length: steps + 1 }, (_, i) => {
    const theta = (startAngle + sweep * i / steps) * Math.PI / 180
    return { x: center.x + radius * Math.cos(theta), y: center.y - radius * Math.sin(theta) }
  })
}
function getBounds(shapes: DxfShape[]): DxfDocument['bounds'] {
  const points: Vec2[] = []
  for (const s of shapes) {
    if (s.kind === 'line') points.push(s.from, s.to)
    else if (s.kind === 'polyline') points.push(...s.points)
    else if (s.kind === 'circle') points.push(
      { x: s.center.x - s.radius, y: s.center.y - s.radius },
      { x: s.center.x + s.radius, y: s.center.y + s.radius })
    else points.push(s.position)
  }
  if (!points.length) return { x: -100, y: -100, width: 200, height: 200 }
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
  for (const p of points) {
    minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x)
    minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y)
  }
  const pad = Math.max(maxX - minX, maxY - minY, 10) * 0.06
  return { x: minX - pad, y: minY - pad, width: Math.max(maxX - minX, 1) + 2 * pad,
    height: Math.max(maxY - minY, 1) + 2 * pad }
}
export const dxfAdapter: ViewerAdapter = {
  extensions: ['dxf'],
  async load(file: File): Promise<DxfDocument> {
    // ASCII DXF first; DWG and unsupported DXF entities are deliberately out-of-scope.
    const text = await file.text()
    const parser = new DxfParser()
    const dxf = parser.parseSync(text)
    if (!dxf || !Array.isArray(dxf.entities)) throw new Error('DXF 无法解析或实体表为空')
    const shapes: DxfShape[] = []
    let unsupportedCount = 0
    for (const [index, entity] of dxf.entities.entries()) {
      const id = `dxf-${index}`, layer = String(entity.layer ?? '0')
      try {
        switch (entity.type) {
          case 'LINE':
            if (entity.vertices?.length >= 2) shapes.push({ id, layer, kind: 'line', from: v2(entity.vertices[0]), to: v2(entity.vertices[1]) })
            else unsupportedCount++
            break
          case 'LWPOLYLINE': case 'POLYLINE':
            if (entity.vertices?.length >= 2) shapes.push({ id, layer, kind: 'polyline', points: entity.vertices.map(v2), closed: Boolean(entity.shape || entity.closed) })
            else unsupportedCount++
            break
          case 'CIRCLE':
            if (entity.center && Number(entity.radius) > 0) shapes.push({ id, layer, kind: 'circle', center: v2(entity.center), radius: Number(entity.radius) })
            else unsupportedCount++
            break
          case 'ARC':
            if (entity.center && Number(entity.radius) > 0) shapes.push({ id, layer, kind: 'polyline', points: arcSegments(v2(entity.center), Number(entity.radius), Number(entity.startAngle), Number(entity.endAngle)) })
            else unsupportedCount++
            break
          case 'TEXT': case 'MTEXT':
            shapes.push({ id, layer, kind: 'text', position: v2(entity.startPoint ?? entity.position ?? { x: 0, y: 0 }), text: String(entity.text ?? '').replace(/\\P/g, ' '), height: Number(entity.textHeight) || 2.5 })
            break
          default: unsupportedCount++
        }
      } catch { unsupportedCount++ }
    }
    const layers = Array.from(new Set(shapes.map(s => s.layer))).sort()
    const unitCodes: Record<string, string> = { '1': 'in', '2': 'ft', '4': 'mm', '5': 'cm', '6': 'm' }
    const unitValue = String(dxf.header?.['$INSUNITS'] ?? '')
    return { kind: 'dxf', shapes, layers, unsupportedCount,
      bounds: getBounds(shapes), unit: unitCodes[unitValue] || '未知（请核对单位）' }
  }
}
