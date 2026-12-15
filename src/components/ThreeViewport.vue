<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'
import type { ShadingMode, ThreeDDocument } from '../types/viewer'

const props = defineProps<{
  model: ThreeDDocument
  measureMode: boolean
  showGrid: boolean
  shadingMode: ShadingMode
  shadingColor: string
  preserveOriginalColor: boolean
}>()
const emit = defineEmits<{ (event: 'measurement', value: string): void; (event: 'selection', value: string): void }>()
const host = ref<HTMLDivElement | null>(null)
let renderer: THREE.WebGLRenderer | null = null
let scene: THREE.Scene | null = null
let camera: THREE.PerspectiveCamera | null = null
let controls: OrbitControls | null = null
let content: THREE.Group | null = null
let gridHelper: THREE.GridHelper | null = null
let observer: ResizeObserver | null = null
let frameId = 0
let meshObjects: THREE.Mesh[] = []
let edgeObjects: THREE.LineSegments[] = []
const edgeNotice = ref('')
// Display-only normal smoothing. Vertices and source CAD files remain unchanged.
const smoothEnabled = ref(false)
const smoothNotice = ref('')
const CREASE_ANGLE_DEGREES = 40
// Recomputing normals for millions of triangles can freeze a browser tab.
const MAX_SMOOTH_TRIANGLES = 250_000
// EdgesGeometry can allocate multiple times the mesh size; avoid it on large scan meshes.
const MAX_EDGE_TRIANGLES = 150_000
let currentBox: THREE.Box3 | null = null
let selectedPoints: THREE.Vector3[] = []
const raycaster = new THREE.Raycaster()
const pointer = new THREE.Vector2()
const measureText = ref('')

function disposeEdges(): void {
  for (const edge of edgeObjects) {
    edge.parent?.remove(edge)
    edge.geometry.dispose()
    ;(edge.material as THREE.Material).dispose()
  }
  edgeObjects = []
  edgeNotice.value = ''
}
function triangleCount(geometry: THREE.BufferGeometry): number {
  const count = geometry.index?.count ?? geometry.getAttribute('position')?.count ?? 0
  return count / 3
}

function disposeMeshResources(): void {
  // A displayed smooth geometry may share position buffers with the original.
  // Dispose both geometry objects, but never modify the original typed arrays.
  for (const object of meshObjects) {
    const base = object.userData.baseGeometry as THREE.BufferGeometry | undefined
    const smooth = object.userData.smoothGeometry as THREE.BufferGeometry | undefined
    if (smooth && smooth !== base) smooth.dispose()
    if (base) base.dispose()
    else object.geometry.dispose()
    ;(object.material as THREE.Material).dispose()
  }
  meshObjects = []
}

function applySmoothNormals(): void {
  if (!meshObjects.length) return
  const total = meshObjects.reduce((sum, obj) => {
    const base = obj.userData.baseGeometry as THREE.BufferGeometry
    return sum + triangleCount(base)
  }, 0)
  if (smoothEnabled.value && total > MAX_SMOOTH_TRIANGLES) {
    smoothEnabled.value = false
    smoothNotice.value = `模型共有 ${Math.round(total).toLocaleString()} 个三角面，光顺重计算限于 ${MAX_SMOOTH_TRIANGLES.toLocaleString()} 面以内，以防浏览器卡死。大模型需要后台分块法线处理。`
  } else if (smoothEnabled.value || total <= MAX_SMOOTH_TRIANGLES) {
    smoothNotice.value = ''
  }

  for (const object of meshObjects) {
    const base = object.userData.baseGeometry as THREE.BufferGeometry
    if (!smoothEnabled.value) {
      object.geometry = base
      continue
    }
    let smooth = object.userData.smoothGeometry as THREE.BufferGeometry | undefined
    if (!smooth) {
      // A proxy shares the source position attribute; toCreasedNormals generates
      // display normals only. This works for STL's non-indexed triangle soup.
      // Indexed geometry is expanded only within the guarded small-model limit.
      const proxy = new THREE.BufferGeometry()
      proxy.setAttribute('position', base.getAttribute('position'))
      if (base.index) proxy.setIndex(base.index)
      smooth = toCreasedNormals(proxy, THREE.MathUtils.degToRad(CREASE_ANGLE_DEGREES))
      if (smooth !== proxy) proxy.dispose()
      object.userData.smoothGeometry = smooth
    }
    object.geometry = smooth
  }
  applyShading()
}
function toggleSmooth(): void {
  smoothEnabled.value = !smoothEnabled.value
  applySmoothNormals()
}

function applyShading(): void {
  if (!meshObjects.length) return
  disposeEdges()
  const mode = props.shadingMode
  const overrideColor = new THREE.Color(props.shadingColor)
  for (const object of meshObjects) {
    const material = object.material as THREE.MeshStandardMaterial
    // Preserve the file's original material color as data, not as a permanent override.
    const original = object.userData.originalColor as THREE.Color
    material.color.copy(props.preserveOriginalColor ? original : overrideColor)
    material.wireframe = mode === 'wireframe'
    material.metalness = 0.12
    material.roughness = 0.55
    material.needsUpdate = true
  }
  if (mode !== 'shaded-edges') return
  const triangleCount = meshObjects.reduce((sum, obj) => {
    const geom = obj.geometry
    const count = geom.index?.count ?? geom.getAttribute('position').count
    return sum + count / 3
  }, 0)
  if (triangleCount > MAX_EDGE_TRIANGLES) {
    edgeNotice.value = '模型面数较多，为避免卡顿已关闭边线；仍可使用着色或线框模式。'
    return
  }
  for (const object of meshObjects) {
    const geometry = new THREE.EdgesGeometry(object.geometry, 25)
    const material = new THREE.LineBasicMaterial({
      color: '#24374a', transparent: true, opacity: 0.72, depthWrite: false
    })
    const edges = new THREE.LineSegments(geometry, material)
    edges.name = `${object.name}-display-edges`
    object.add(edges)
    edgeObjects.push(edges)
  }
}
function redraw(): void {
  if (!scene || !content) return
  disposeEdges()
  disposeMeshResources()
  content.clear()
  selectedPoints = []
  measureText.value = ''
  for (const mesh of props.model.meshes) {
    const geometry = new THREE.BufferGeometry()
    // Reuse Float32Array from STL / OCCT to avoid another expensive JS array conversion.
    const positions = mesh.positions instanceof Float32Array ? mesh.positions : new Float32Array(mesh.positions)
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    // Establish topology first so computed normals reflect the indexed mesh.
    if (mesh.indices && mesh.indices.length) {
      const indices = mesh.indices instanceof Uint32Array ? mesh.indices : new Uint32Array(mesh.indices)
      geometry.setIndex(new THREE.BufferAttribute(indices, 1))
    }
    if (mesh.normals && mesh.normals.length === mesh.positions.length) {
      const normals = mesh.normals instanceof Float32Array ? mesh.normals : new Float32Array(mesh.normals)
      geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3))
    } else geometry.computeVertexNormals()
    const originalColor = mesh.color ? new THREE.Color().setRGB(...mesh.color) : new THREE.Color('#81b8ed')
    const material = new THREE.MeshStandardMaterial({ color: originalColor, metalness: 0.12, roughness: 0.55, side: THREE.DoubleSide })
    const object = new THREE.Mesh(geometry, material)
    object.userData.originalColor = originalColor.clone()
    object.userData.baseGeometry = geometry
    object.userData.meshId = mesh.id
    object.name = mesh.name
    content.add(object)
    meshObjects.push(object)
  }
  // Fit is calculated from the untouched source geometry.
  currentBox = new THREE.Box3().setFromObject(content)
  applySmoothNormals()
  fit()
}
function fit(): void {
  if (!currentBox || !camera || !controls || currentBox.isEmpty()) return
  const center = currentBox.getCenter(new THREE.Vector3())
  const size = currentBox.getSize(new THREE.Vector3())
  const extent = Math.max(size.x, size.y, size.z, 1)
  controls.target.copy(center)
  camera.position.copy(center.clone().add(new THREE.Vector3(1.4, 1, 1.5).normalize().multiplyScalar(extent * 2.1)))
  camera.near = Math.max(extent / 10000, 0.001)
  camera.far = Math.max(extent * 1000, 10000)
  camera.updateProjectionMatrix()
  controls.update()
}
function setView(view: 'front' | 'top' | 'right' | 'iso'): void {
  if (!camera || !controls || !currentBox || currentBox.isEmpty()) return
  const center = currentBox.getCenter(new THREE.Vector3())
  const radius = Math.max(currentBox.getSize(new THREE.Vector3()).length(), 1) * 1.2
  const directions = {
    front: new THREE.Vector3(0, 0, 1), top: new THREE.Vector3(0, 1, 0),
    right: new THREE.Vector3(1, 0, 0), iso: new THREE.Vector3(1, 1, 1).normalize()
  }
  camera.position.copy(center).addScaledVector(directions[view], radius)
  camera.up.set(0, 1, 0)
  controls.target.copy(center)
  controls.update()
}
function onPick(event: PointerEvent): void {
  if (!renderer || !camera || !host.value || !meshObjects.length) return
  const rect = renderer.domElement.getBoundingClientRect()
  pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1)
  raycaster.setFromCamera(pointer, camera)
  const hit = raycaster.intersectObjects(meshObjects, false)[0]
  if (!hit) return
  emit('selection', String(hit.object.userData.meshId || ''))
  if (!props.measureMode) return
  selectedPoints.push(hit.point)
  if (selectedPoints.length === 2) {
    const value = selectedPoints[0].distanceTo(selectedPoints[1])
    const label = `${value.toFixed(3)}（模型单位，网格近似）`
    measureText.value = label
    emit('measurement', label)
    selectedPoints = []
  } else measureText.value = '已选择第 1 个点，请选择第 2 个点'
}
function capture(): string | null { return renderer?.domElement.toDataURL('image/png') || null }
function resetView(): void { fit() }
defineExpose({ capture, resetView, setView })

onMounted(() => {
  if (!host.value) return
  scene = new THREE.Scene()
  scene.background = new THREE.Color('#111a2a')
  camera = new THREE.PerspectiveCamera(45, 1, 0.01, 100000)
  camera.position.set(120, 80, 120)
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  host.value.append(renderer.domElement)
  controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  scene.add(new THREE.AmbientLight('#c7d8f5', 1.9))
  const light = new THREE.DirectionalLight('#ffffff', 2.3)
  light.position.set(2, 4, 3)
  scene.add(light)
  const fill = new THREE.DirectionalLight('#9fc2ef', 0.85)
  fill.position.set(-3, 1, -2)
  scene.add(fill)
  gridHelper = new THREE.GridHelper(300, 30, '#354968', '#203148')
  gridHelper.visible = props.showGrid
  scene.add(gridHelper)
  scene.add(new THREE.AxesHelper(40))
  content = new THREE.Group()
  scene.add(content)
  renderer.domElement.addEventListener('click', onPick)
  observer = new ResizeObserver(() => {
    if (!host.value || !camera || !renderer) return
    const width = Math.max(host.value.clientWidth, 1), height = Math.max(host.value.clientHeight, 1)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    renderer.setSize(width, height)
  })
  observer.observe(host.value)
  redraw()
  function animate() {
    frameId = requestAnimationFrame(animate)
    controls?.update()
    if (scene && camera) renderer?.render(scene, camera)
  }
  animate()
})
watch(() => props.model, redraw)
watch(() => props.showGrid, (visible) => { if (gridHelper) gridHelper.visible = visible })
watch(() => [props.shadingMode, props.shadingColor, props.preserveOriginalColor], applyShading)
onBeforeUnmount(() => {
  cancelAnimationFrame(frameId)
  observer?.disconnect()
  renderer?.domElement.removeEventListener('click', onPick)
  disposeEdges()
  disposeMeshResources()
  controls?.dispose()
  gridHelper?.geometry.dispose()
  if (gridHelper) {
    const materials = Array.isArray(gridHelper.material) ? gridHelper.material : [gridHelper.material]
    materials.forEach(material => material.dispose())
    gridHelper = null
  }
  renderer?.dispose()
  renderer?.domElement.remove()
})
</script>
<template>
  <div class="viewport three-view">
    <div ref="host" class="render-host" />
    <button
      type="button"
      class="smooth-toggle"
      :class="{ 'smooth-toggle--active': smoothEnabled }"
      :aria-pressed="smoothEnabled"
      title="仅改变表面法线和光照，不修改模型几何或测量数据"
      @click.stop="toggleSmooth"
    >{{ smoothEnabled ? '光顺显示：开' : '光顺显示：关' }}</button>
    <div class="viewport-chip left-bottom">鼠标左键旋转 · 滚轮缩放 · 右键平移</div>
    <div v-if="smoothNotice" class="viewport-chip smooth-notice">{{ smoothNotice }}</div>
    <div v-if="measureText" class="viewport-chip right-bottom">{{ measureText }}</div>
    <div v-if="edgeNotice" class="viewport-chip edge-notice">{{ edgeNotice }}</div>
  </div>
</template>

<style scoped>
.three-view { position: relative; }
.smooth-toggle {
  position: absolute;
  z-index: 3;
  top: 12px;
  right: 12px;
  cursor: pointer;
  padding: 7px 11px;
  color: #dbeafe;
  background: rgba(18, 31, 50, .92);
  border: 1px solid #345574;
  border-radius: 7px;
  font-size: 12px;
}
.smooth-toggle--active { border-color: #55b6ef; background: rgba(26, 75, 110, .95); }
.smooth-toggle:focus-visible { outline: 2px solid #79cfff; outline-offset: 2px; }
.smooth-notice {
  position: absolute;
  top: 52px;
  right: 12px;
  left: auto;
  max-width: min(440px, calc(100% - 24px));
  color: #ffdfab;
  z-index: 3;
}
</style>
