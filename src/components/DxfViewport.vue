<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { DxfDocument, Vec2 } from '../types/viewer'
const props = defineProps<{ model: DxfDocument; measureMode: boolean }>()
const emit = defineEmits<{ (event: 'measurement', value: string): void }>()
const svg = ref<SVGSVGElement | null>(null)
const zoom = ref(1)
const pan = ref<Vec2>({ x: 0, y: 0 })
const hiddenLayers = ref<string[]>([])
const dragStart = ref<{ x: number; y: number } | null>(null)
const firstMeasure = ref<Vec2 | null>(null)
const measureText = ref('')
const activeShapes = computed(() => props.model.shapes.filter(s => !hiddenLayers.value.includes(s.layer)))
const box = computed(() => {
  const b = props.model.bounds
  const width = b.width / zoom.value, height = b.height / zoom.value
  return `${b.x + (b.width - width) / 2 + pan.value.x} ${b.y + (b.height - height) / 2 + pan.value.y} ${width} ${height}`
})
function resetView(): void { zoom.value = 1; pan.value = { x: 0, y: 0 } }
function onWheel(event: WheelEvent): void {
  zoom.value = Math.max(0.05, Math.min(50, zoom.value * (event.deltaY > 0 ? 0.88 : 1.12)))
}
function toModelPoint(event: PointerEvent): Vec2 {
  if (!svg.value) return { x: 0, y: 0 }
  const rect = svg.value.getBoundingClientRect()
  const [x, y, w, h] = box.value.split(' ').map(Number)
  // SVG xMidYMid meet introduces margins when aspect ratios differ.
  const scale = Math.min(rect.width / w, rect.height / h)
  const drawnW = w * scale, drawnH = h * scale
  return { x: x + (event.clientX - rect.left - (rect.width - drawnW) / 2) / scale,
    y: y + (event.clientY - rect.top - (rect.height - drawnH) / 2) / scale }
}
function onPointerDown(event: PointerEvent): void {
  if (props.measureMode) {
    const point = toModelPoint(event)
    if (!firstMeasure.value) { firstMeasure.value = point; measureText.value = '已选第 1 个点（无捕捉）' }
    else {
      const dist = Math.hypot(point.x - firstMeasure.value.x, point.y - firstMeasure.value.y)
      const label = `${dist.toFixed(3)} ${props.model.unit}（自由点近似）`
      measureText.value = label
      emit('measurement', label)
      firstMeasure.value = null
    }
    return
  }
  dragStart.value = { x: event.clientX, y: event.clientY }
  svg.value?.setPointerCapture(event.pointerId)
}
function onPointerMove(event: PointerEvent): void {
  if (!dragStart.value || !svg.value) return
  const rect = svg.value.getBoundingClientRect()
  const width = props.model.bounds.width / zoom.value
  const height = props.model.bounds.height / zoom.value
  const scale = Math.min(rect.width / width, rect.height / height)
  pan.value = { x: pan.value.x - (event.clientX - dragStart.value.x) / scale,
    y: pan.value.y - (event.clientY - dragStart.value.y) / scale }
  dragStart.value = { x: event.clientX, y: event.clientY }
}
function onPointerUp(): void { dragStart.value = null }
function toggleLayer(name: string): void {
  hiddenLayers.value = hiddenLayers.value.includes(name)
    ? hiddenLayers.value.filter(x => x !== name) : [...hiddenLayers.value, name]
}
async function capture(): Promise<string | null> {
  if (!svg.value) return null
  const xml = new XMLSerializer().serializeToString(svg.value)
  const url = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml;charset=utf-8' }))
  try {
    const img = new Image()
    await new Promise<void>((resolve, reject) => { img.onload = () => resolve(); img.onerror = () => reject(new Error('SVG 截图失败')); img.src = url })
    const canvas = document.createElement('canvas')
    canvas.width = 1600; canvas.height = 1000
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#111a2a'; ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/png')
  } finally { URL.revokeObjectURL(url) }
}
watch(() => props.model, () => { resetView(); hiddenLayers.value = []; firstMeasure.value = null; measureText.value = '' })
defineExpose({ capture, resetView, toggleLayer })
</script>
<template>
  <div class="viewport dxf-view">
    <svg ref="svg" xmlns="http://www.w3.org/2000/svg" :viewBox="box" preserveAspectRatio="xMidYMid meet"
      @wheel.prevent="onWheel" @pointerdown="onPointerDown" @pointermove="onPointerMove"
      @pointerup="onPointerUp" @pointercancel="onPointerUp">
      <g fill="none" stroke="#9ac9f9" :stroke-width="Math.max(model.bounds.width, model.bounds.height)/750" stroke-linecap="round" stroke-linejoin="round">
        <template v-for="shape in activeShapes" :key="shape.id">
          <line v-if="shape.kind === 'line'" :x1="shape.from.x" :y1="shape.from.y" :x2="shape.to.x" :y2="shape.to.y"/>
          <polyline v-else-if="shape.kind === 'polyline'" :points="shape.points.map(p=>p.x+','+p.y).join(' ') + (shape.closed ? ' '+shape.points[0].x+','+shape.points[0].y : '')" />
          <circle v-else-if="shape.kind === 'circle'" :cx="shape.center.x" :cy="shape.center.y" :r="shape.radius" />
          <text v-else :x="shape.position.x" :y="shape.position.y" :font-size="shape.height" fill="#dbeafe" stroke="none">{{ shape.text }}</text>
        </template>
      </g>
    </svg>
    <div class="viewport-chip left-bottom">二维 DXF · 拖动平移 · 滚轮缩放</div>
    <div v-if="measureText" class="viewport-chip right-bottom">{{ measureText }}</div>
  </div>
</template>
