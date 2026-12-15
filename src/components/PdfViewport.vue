<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import type { PdfDocument } from '../types/viewer'

GlobalWorkerOptions.workerSrc = workerUrl
const props = defineProps<{ model: PdfDocument }>()
const canvas = ref<HTMLCanvasElement | null>(null)
const page = ref(1), pageCount = ref(0), zoom = ref(1)
const loading = ref(false), error = ref('')
let doc: PDFDocumentProxy | null = null
let generation = 0
let currentRender: { cancel: () => void; promise: Promise<void> } | null = null

async function load() {
  const token = ++generation
  currentRender?.cancel()
  await doc?.destroy().catch(() => {})
  doc = null
  page.value = 1; pageCount.value = 0; error.value = ''; loading.value = true
  try {
    const task = getDocument({ data: props.model.bytes.slice() })
    const loaded = await task.promise
    if (token !== generation) { await loaded.destroy(); return }
    doc = loaded
    pageCount.value = loaded.numPages
    await render()
  } catch (cause) {
    if (token === generation) error.value = cause instanceof Error ? cause.message : String(cause)
  } finally { if (token === generation) loading.value = false }
}
async function render() {
  if (!doc || !canvas.value) return
  currentRender?.cancel()
  const token = generation
  try {
    const pdfPage = await doc.getPage(page.value)
    if (token !== generation || !canvas.value) return
    const viewport = pdfPage.getViewport({ scale: zoom.value * 1.4 })
    const target = canvas.value
    target.width = Math.ceil(viewport.width)
    target.height = Math.ceil(viewport.height)
    const context = target.getContext('2d')
    if (!context) return
    currentRender = pdfPage.render({ canvas: target, canvasContext: context, viewport }) as typeof currentRender
    await currentRender?.promise
  } catch (cause) {
    if (!(cause instanceof Error && cause.name === 'RenderingCancelledException'))
      error.value = cause instanceof Error ? cause.message : String(cause)
  }
}
function changePage(delta: number) { page.value = Math.max(1, Math.min(pageCount.value, page.value + delta)); void render() }
function changeZoom(delta: number) { zoom.value = Math.max(0.5, Math.min(3, zoom.value + delta)); void render() }
function resetView(): void { zoom.value = 1; page.value = 1; void render() }
function capture(): string | null { return canvas.value?.toDataURL('image/png') || null }
defineExpose({ capture, resetView })
watch(() => props.model, () => { void load() }, { immediate: true, flush: 'post' })
onBeforeUnmount(() => { generation++; currentRender?.cancel(); void doc?.destroy() })
</script>
<template>
  <div class="pdf-wrapper">
    <div class="pdf-toolbar">
      <button @click="changePage(-1)" :disabled="page <= 1">上一页</button>
      <span>{{ page }} / {{ pageCount || '—' }}</span>
      <button @click="changePage(1)" :disabled="page >= pageCount">下一页</button>
      <span class="toolbar-spacer"/>
      <button @click="changeZoom(-0.2)">−</button>
      <span>{{ Math.round(zoom * 100) }}%</span>
      <button @click="changeZoom(0.2)">+</button>
    </div>
    <div class="pdf-scroll"><canvas ref="canvas" /></div>
    <div v-if="loading" class="viewport-chip left-bottom">解析 PDF 中…</div>
    <div v-if="error" class="viewport-chip right-bottom error">{{ error }}</div>
  </div>
</template>
