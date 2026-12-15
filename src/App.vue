<script setup lang="ts">
import { createLocalId } from './utils/id'
import { computed, ref, shallowRef, watch } from 'vue'
import ThreeViewport from './components/ThreeViewport.vue'
import DxfViewport from './components/DxfViewport.vue'
import PdfViewport from './components/PdfViewport.vue'
import { importViewerFile, LARGE_FILE_WARNING_BYTES } from './adapters'
import { localProviders } from './api/local'
import { exportBlob, friendlyFileSize, getExtension } from './utils/file'
import type { Annotation, DxfDocument, LoadedFile, PdfDocument, ShadingMode, ThreeDDocument } from './types/viewer'

type ViewHandle = {
  capture: () => Promise<string | null> | string | null
  resetView: () => void
  setView?: (view: 'front' | 'top' | 'right' | 'iso') => void
  toggleLayer?: (layer: string) => void
}
const picker = ref<HTMLInputElement | null>(null)
const threeRef = ref<ViewHandle | null>(null)
const dxfRef = ref<ViewHandle | null>(null)
const pdfRef = ref<ViewHandle | null>(null)
const files = shallowRef<LoadedFile[]>([])
const selectedId = ref('')
const busy = ref(false)
const status = ref('等待打开文件')
const statusType = ref<'info' | 'error' | 'success'>('info')
const measureMode = ref(false)
const showGrid = ref(true)
const shadingMode = ref<ShadingMode>('shaded')
const shadingColor = ref('#a9b8c8')
const preserveOriginalColor = ref(false)
const shadingPalettes = [
  { name: '金属灰', color: '#a9b8c8' },
  { name: '工业蓝', color: '#4a93d4' },
  { name: '银白', color: '#dfe7ee' },
  { name: '暖灰', color: '#b9a999' }
] as const
const lastMeasure = ref('')
const selectedMesh = ref('')
const noteInput = ref('')
const notes = ref<Annotation[]>([])
const layersHidden = ref<string[]>([])
const active = computed(() => files.value.find(f => f.id === selectedId.value) ?? null)
const threeModel = computed<ThreeDDocument | null>(() => active.value?.document.kind === 'three-d' ? active.value.document : null)
const dxfModel = computed<DxfDocument | null>(() => active.value?.document.kind === 'dxf' ? active.value.document : null)
const pdfModel = computed<PdfDocument | null>(() => active.value?.document.kind === 'pdf' ? active.value.document : null)
const view = computed<ViewHandle | null>(() => threeModel.value ? threeRef.value : dxfModel.value ? dxfRef.value : pdfRef.value)
const modelUnit = computed(() => threeModel.value?.unit ?? dxfModel.value?.unit ?? 'PDF 页面坐标')
const modelSummary = computed(() => {
  if (threeModel.value) return `${threeModel.value.meshes.length} 个网格对象`
  if (dxfModel.value) return `${dxfModel.value.shapes.length} 个实体 · ${dxfModel.value.layers.length} 个图层`
  if (pdfModel.value) return '多页 PDF 文档'
  return '—'
})
watch(selectedId, async (id) => {
  measureMode.value = false; lastMeasure.value = ''; selectedMesh.value = ''; layersHidden.value = []
  notes.value = id ? await localProviders.annotations.list(id) : []
})
function showStatus(text: string, kind: 'info' | 'error' | 'success' = 'info') {
  status.value = text; statusType.value = kind
}
async function openFiles(collection: FileList | File[]): Promise<void> {
  if (busy.value) return
  const candidates = Array.from(collection)
  if (!candidates.length) return
  busy.value = true
  let success = 0, failure = 0
  for (const file of candidates.slice(0, 10)) {
    try {
      if (!getExtension(file.name)) throw new Error('格式不支持')
      if (file.size > LARGE_FILE_WARNING_BYTES) {
        const sizeMB = Math.round(file.size / 1024 / 1024)
        const approved = window.confirm(`文件约 ${sizeMB} MB。大模型解析可能占用数倍于文件大小的内存，并可能造成页面卡顿或崩溃。\n\n是否仍要尝试打开？`)
        if (!approved) { showStatus(`已取消大文件导入：${file.name}`); continue }
      }
      showStatus(`读取 ${file.name}…`)
      await localProviders.files.openLocal(file)
      const document = await importViewerFile(file)
      const item: LoadedFile = {
        id: createLocalId(), name: file.name, size: file.size,
        loadedAt: new Date().toISOString(), extension: getExtension(file.name)!, document
      }
      files.value = [...files.value, item]
      selectedId.value = item.id
      success++
    } catch (cause) {
      failure++
      showStatus(`${file.name}：${cause instanceof Error ? cause.message : String(cause)}`, 'error')
    }
  }
  busy.value = false
  if (failure === 0) showStatus(`成功打开 ${success} 个文件`, 'success')
  else if (success > 0) showStatus(`成功 ${success} 个，失败 ${failure} 个。请检查控制台错误或文件格式。`, 'error')
}
function onFileInput(event: Event) {
  const input = event.target as HTMLInputElement
  if (input.files) void openFiles(input.files)
  input.value = ''
}
function onDrop(event: DragEvent) { if (event.dataTransfer?.files) void openFiles(event.dataTransfer.files) }
function closeFile(id: string) {
  files.value = files.value.filter(f => f.id !== id)
  if (selectedId.value === id) selectedId.value = files.value[files.value.length - 1]?.id ?? ''
  showStatus(files.value.length ? '文件已关闭（原件未改动）' : '等待打开文件')
}
async function screenshot() {
  const data = await view.value?.capture()
  if (!data || !active.value) { showStatus('截图不可用，请先打开文件', 'error'); return }
  const link = document.createElement('a')
  link.href = data
  link.download = `${active.value.name.replace(/\.[^/.]+$/, '')}_预览.png`
  document.body.append(link); link.click(); link.remove()
  showStatus('截图已保存到浏览器下载目录', 'success')
}
async function addNote() {
  if (!active.value || !noteInput.value.trim()) return
  const note: Annotation = { id: createLocalId(), fileId: active.value.id,
    text: noteInput.value.trim(), createdAt: new Date().toISOString() }
  await localProviders.annotations.save(note)
  notes.value = await localProviders.annotations.list(active.value.id)
  noteInput.value = ''
  showStatus('批注已添加到当前会话；请导出 JSON 进行保存', 'info')
}
function exportNotes() {
  if (!active.value) return
  const payload = { app: 'AIKE CAD Viewer', schemaVersion: 1, file: active.value.name,
    generatedAt: new Date().toISOString(), annotations: notes.value }
  exportBlob(`${active.value.name.replace(/\.[^/.]+$/, '')}.aike-annotations.json`,
    new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }))
  showStatus('批注 JSON 已导出。此版本不自动写入原始文件。', 'success')
}
function toggleLayer(layer: string) {
  layersHidden.value = layersHidden.value.includes(layer) ? layersHidden.value.filter(x => x !== layer) : [...layersHidden.value, layer]
  dxfRef.value?.toggleLayer?.(layer)
}
function viewPreset(name: 'front' | 'top' | 'right' | 'iso') { threeRef.value?.setView?.(name) }
</script>
<template>
  <div class="app-shell" @dragover.prevent @drop.prevent="onDrop">
    <header class="topbar">
      <div class="brand"><div class="brand-mark">A<span>·</span></div><div class="brand-text">AIKE <strong>CAD</strong> <span>VIEWER</span></div></div>
      <div class="top-subtitle">研发工具 / 工程文件查看</div>
      <div class="top-spacer" />
      <div class="offline-indicator"><span class="offline-dot"/> 本地离线模式</div>
      <span class="build-tag">COMMUNITY V0.3.1</span>
    </header>

    <div class="workspace">
      <aside class="sidebar">
        <div class="sidebar-title">文件工作区 <span>{{ files.length }}</span></div>
        <button class="primary-button full" @click="picker?.click()" :disabled="busy">
          <span class="button-plus">＋</span> {{ busy ? '正在解析…' : '打开工程文件' }}
        </button>
        <input ref="picker" type="file" multiple accept=".stp,.step,.stl,.dxf,.pdf" hidden @change="onFileInput" />
        <div class="section-caption">当前会话</div>
        <div class="file-list">
          <div v-if="!files.length" class="empty-list">还没有打开任何文件。<br />拖入文件，或点击上方按钮。</div>
          <div v-for="file in files" :key="file.id" class="file-row" :class="{ selected: selectedId === file.id }" @click="selectedId = file.id">
            <div class="file-icon" :class="file.document.kind">{{ file.extension.toUpperCase().slice(0, 3) }}</div>
            <div class="file-meta"><div class="file-name" :title="file.name">{{ file.name }}</div><small>{{ friendlyFileSize(file.size) }} · {{ file.document.kind === 'three-d' ? '三维' : '二维' }}</small></div>
            <button class="icon-button close-file" :aria-label="`关闭 ${file.name}`" @click.stop="closeFile(file.id)">×</button>
          </div>
        </div>
        <div class="sidebar-footer">
          <div class="section-caption">支持格式</div>
          <div class="format-grid"><span>STEP / STP</span><span>STL</span><span>DXF</span><span>PDF</span></div>
          <div class="storage-note">文件在本机内解析，不上传服务器。<br />DWG、NX PRT 暂不支持。</div>
        </div>
      </aside>

      <main class="main-stage">
        <div class="stage-toolbar">
          <div class="document-title"><span class="document-dot" />{{ active?.name || '未打开项目' }}</div>
          <div class="stage-spacer" />
          <button class="tool-button" :disabled="!active" @click="view?.resetView()">适配视图</button>
          <button class="tool-button" type="button" :disabled="!threeModel" :aria-pressed="!showGrid" @click="showGrid = !showGrid">{{ showGrid ? '隐藏网格' : '显示网格' }}</button>
          <button class="tool-button" :disabled="!threeModel" @click="viewPreset('front')">正视</button>
          <button class="tool-button" :disabled="!threeModel" @click="viewPreset('top')">俯视</button>
          <button class="tool-button" :disabled="!threeModel" @click="viewPreset('right')">右视</button>
          <button class="tool-button" :disabled="!active || !!pdfModel" :class="{ active: measureMode }" @click="measureMode = !measureMode">测距</button>
          <button class="tool-button" :disabled="!active" @click="screenshot">截图</button>
        </div>
        <div class="stage-content">
          <template v-if="active">
            <ThreeViewport v-if="threeModel" :key="active.id" ref="threeRef" :model="threeModel" :measure-mode="measureMode"
              :shading-mode="shadingMode" :shading-color="shadingColor" :preserve-original-color="preserveOriginalColor" :show-grid="showGrid"
              @measurement="lastMeasure = $event" @selection="selectedMesh = $event" />
            <DxfViewport v-else-if="dxfModel" :key="active.id" ref="dxfRef" :model="dxfModel" :measure-mode="measureMode"
              @measurement="lastMeasure = $event" />
            <PdfViewport v-else-if="pdfModel" :key="active.id" ref="pdfRef" :model="pdfModel" />
          </template>
          <div v-else class="welcome-stage" @click="picker?.click()">
            <div class="hero-decoration"><div class="hero-cube"><div/><div/><div/></div></div>
            <div class="welcome-label">AIKE CAD · 本地工程查看器</div>
            <h1>一个窗口，查看二维与三维</h1>
            <p>导入工程图纸和三维模型。<br />本地解析、只读预览、测量批注。</p>
            <div class="drop-zone">＋ &nbsp;点击此处选择文件，或拖放到窗口</div>
            <div class="supported">STEP · STP · STL · DXF · PDF</div>
          </div>
          <div v-if="busy" class="busy-cover"><div class="spinner"/><span>正在解析文件，请勿关闭窗口…</span></div>
        </div>
        <div class="statusbar">
          <span :class="['status-indicator', statusType]" />
          <span class="status-message" :title="status">{{ status }}</span>
          <span class="status-right">{{ active ? modelSummary : '就绪' }}</span>
        </div>
      </main>

      <aside class="inspector">
        <div class="inspector-heading">属性与批注</div>
        <template v-if="active">
          <div class="inspector-section">
            <div class="inspector-section-title">文件信息</div>
            <div class="kv"><span>文件格式</span><strong>{{ active.extension.toUpperCase() }}</strong></div>
            <div class="kv"><span>大小</span><strong>{{ friendlyFileSize(active.size) }}</strong></div>
            <div class="kv"><span>工作单位</span><strong>{{ modelUnit }}</strong></div>
            <div class="kv"><span>对象信息</span><strong>{{ modelSummary }}</strong></div>
            <div v-if="selectedMesh" class="kv"><span>选中对象</span><strong>{{ selectedMesh }}</strong></div>
          </div>
          <div v-if="threeModel" class="inspector-section shading-panel">
            <div class="inspector-section-title">三维着色</div>
            <div class="shading-modes" role="group" aria-label="三维显示方式">
              <button type="button" :class="{ active: shadingMode === 'shaded' }" @click="shadingMode = 'shaded'">着色</button>
              <button type="button" :class="{ active: shadingMode === 'shaded-edges' }" @click="shadingMode = 'shaded-edges'">着色+边线</button>
              <button type="button" :class="{ active: shadingMode === 'wireframe' }" @click="shadingMode = 'wireframe'">线框</button>
            </div>
            <label class="color-setting" for="model-shading-color"><span>模型颜色</span>
              <input id="model-shading-color" type="color" v-model="shadingColor" :disabled="preserveOriginalColor" aria-label="模型显示颜色" />
            </label>
            <div class="shading-palettes">
              <button v-for="swatch in shadingPalettes" :key="swatch.name" type="button"
                :title="swatch.name" :aria-label="`使用${swatch.name}着色`"
                :class="{ selected: shadingColor === swatch.color && !preserveOriginalColor }"
                :style="{ backgroundColor: swatch.color }"
                @click="shadingColor = swatch.color; preserveOriginalColor = false" />
            </div>
            <label class="original-color-setting"><input type="checkbox" v-model="preserveOriginalColor" />保留 STEP 模型原色（如有）</label>
            <div class="minor-note">仅改变预览效果，不修改 STEP/STL 源文件。大模型的边线可能自动关闭。</div>
          </div>
          <div v-if="threeModel" class="inspector-section">
            <div class="inspector-section-title">模型对象</div>
            <div class="mesh-item" v-for="mesh in threeModel.meshes.slice(0, 30)" :key="mesh.id"><span class="mesh-dot"/>{{ mesh.name }}</div>
            <div v-if="threeModel.meshes.length > 30" class="minor-note">仅展示前 30 个对象</div>
          </div>
          <div v-if="dxfModel" class="inspector-section">
            <div class="inspector-section-title">图层管理</div>
            <label class="layer-row" v-for="layer in dxfModel.layers" :key="layer"><input type="checkbox" :checked="!layersHidden.includes(layer)" @change="toggleLayer(layer)"/>{{ layer }}</label>
            <div v-if="dxfModel.unsupportedCount" class="minor-note warning">有 {{ dxfModel.unsupportedCount }} 个实体类型未在基础预览中绘制；复杂图纸需 CAD 软件复核。</div>
          </div>
          <div v-if="(threeModel || dxfModel) && lastMeasure" class="inspector-section">
            <div class="inspector-section-title">最近测量</div><div class="measurement-value">{{ lastMeasure }}</div>
          </div>
          <div v-if="threeModel?.approximationWarning" class="warning-box">{{ threeModel.approximationWarning }}</div>
          <div class="inspector-section note-section">
            <div class="inspector-section-title">项目批注 <span>{{ notes.length }}</span></div>
            <div v-if="!notes.length" class="minor-note">当前文件还没有文字批注。</div>
            <div v-for="note in notes" :key="note.id" class="annotation-item">{{ note.text }}<small>{{ new Date(note.createdAt).toLocaleString('zh-CN') }}</small></div>
            <textarea v-model="noteInput" maxlength="1000" placeholder="记录待修改尺寸、问题或交付意见…" rows="3" />
            <button class="secondary-button" :disabled="!noteInput.trim()" @click="addNote">添加批注</button>
            <button class="outline-button" :disabled="!notes.length" @click="exportNotes">导出批注 JSON</button>
            <div class="minor-note">批注暂存于本次会话，关闭前请导出。</div>
          </div>
        </template>
        <div v-else class="inspector-empty">打开文件后显示<br />模型信息、图层和批注。</div>
        <div class="inspector-bottom">本地优先 · 文件仅在本机解析<br /><strong>不上传服务器</strong></div>
      </aside>
    </div>
  </div>
</template>
