# AIKE CAD Viewer

[English README](README.md) · [架构说明](docs/ARCHITECTURE.md) · [版本记录](CHANGELOG.md) · [贡献指南](CONTRIBUTING.md)

AIKE CAD Viewer 是一款本地优先的浏览器工业二维/三维看图工具。支持在浏览器内打开 STEP/STP、STL、DXF 与 PDF，提供旋转/平移/缩放、网格与着色控制、图层开关、测量、批注及 PNG/JSON 导出。

> Community edition v0.3.1。文件在本机浏览器解析，不上传服务器。仓库不包含真实客户图纸或项目数据，全部演示文件均为合成数据。

## 案例文档

记录 AIKE 如何从工业 CAD/CAM 与本地软件研发走向多智能体工程，以及两个社区版本的整理与发布过程：

- [English case study](docs/case-study/CASE-STUDY.md)
- [中文案例](docs/case-study/CASE-STUDY.zh-CN.md)
- [六个月维护计划](docs/case-study/MAINTENANCE-ROADMAP.md)

## 功能

- **STEP / STP**：基于 Open CASCADE（`occt-import-js` WASM）的三角网格预览。
- **STL**：支持 ASCII 与二进制 STL，大文件使用分块二进制读取。
- **DXF**：ASCII DXF 子集渲染为 SVG，支持图层显示、平移缩放与自由点测量。
- **PDF**：PDF.js 多页画布查看，支持翻页与缩放。
- **三维工作区**：旋转/平移/缩放、预设视图、网格开关、着色/边线/线框模式、颜色预设与原色保留。
- **检查辅助**：近似测量、网格对象选择、项目批注与批注 JSON 导出。
- **本地优先**：无后端、无账号、无上传、无遥测。

### 格式限制

- STEP/STP 与 STL 为三角网格预览，测量值为近似值。
- STL 没有统一单位，使用尺寸前请确认 mm/in。
- DXF 支持 ASCII 子集（LINE、LWPOLYLINE、POLYLINE、CIRCLE、ARC、TEXT、MTEXT）；块、标注、样条等未完整支持。
- 不支持 DWG、NX PRT、SolidWorks 文件。
- 当前版本是浏览器 Web 应用，不包含桌面安装包。

## 技术栈

- Vue 3、TypeScript、Vite
- Three.js
- `occt-import-js`（Open CASCADE WASM）
- `dxf-parser`
- PDF.js（`pdfjs-dist`）
- Node 内置测试运行器

## 环境要求

- Node.js `^20.19.0 || >=22.12.0`
- npm
- 支持 WebAssembly 的现代浏览器

## 安装与启动

```bash
npm ci
npm run prepare:wasm   # 将 occt-import-js.wasm 复制到 public/（本发布已包含）
npm run dev
```

打开 `http://127.0.0.1:5173`。

生产构建与本地预览：

```bash
npm run build
npm run preview -- --port 4173
```

打开 `http://127.0.0.1:4173`。

## 演示文件

`examples/` 中为合成文件：

| 文件 | 说明 |
|---|---|
| `demo.step` | 带三个孔的板件，由 Open CASCADE 生成 |
| `demo.stl` | 六面锥体 |
| `demo.dxf` | 120 × 80 mm 板件，含四个圆与图层 |
| `demo.pdf` | 两页 PDF 测试文档 |

拖入窗口或点击“打开工程文件”。

## 自动化测试

```bash
npm test
```

测试覆盖入口、适配器、本地 provider 边界、合成演示文件、网格开关接线、界面文案与随包 WASM。v0.3.1 预期：**11 项测试，0 失败**。

```bash
npm run build
```

构建过程会执行 Vue/TypeScript 类型检查并打包。

## 截图

见 [`screenshots/`](screenshots/)：

- `welcome.png`
- `viewer-step.png`
- `viewer-stl.png`
- `viewer-dxf.png`
- `viewer-pdf.png`

全部截图使用合成演示文件。

## 项目结构

```text
aike-cad-viewer/
├── src/
│   ├── adapters/          STEP、STL、DXF、PDF 加载器
│   ├── components/        Three.js、DXF、PDF 视图组件
│   ├── api/               本地 provider 与未来 provider 契约
│   ├── types/             视图类型
│   └── utils/             文件与 ID 工具
├── examples/              合成演示文件
├── public/                随包的 occt-import-js.wasm
├── scripts/               WASM 复制脚本
├── tests/                 Node 测试
├── screenshots/
├── docs/
├── licenses/              第三方许可全文
├── .github/ISSUE_TEMPLATE/
├── AGENTS.md
├── CONTRIBUTING.md
├── CHANGELOG.md
├── LICENSE                Apache License 2.0
└── THIRD_PARTY_NOTICES.md
```

## 第三方许可

项目代码采用 Apache License 2.0。**`occt-import-js` / Open CASCADE 使用 LGPL-2.1**，作为独立 WASM/JS 组件随包分发；许可全文见 `licenses/occt-import-js-LICENSE.md`，源码获取与重新链接说明见 `THIRD_PARTY_NOTICES.md`。商业再分发前请复核。

## 数据与安全

- 文件仅在浏览器会话内处理，不上传服务器。
- 批注仅保存在当前会话，关闭前请导出 JSON。
- 不要提交真实客户图纸或项目文件。
- 本发布不包含原内部 Git 历史。

## 状态

Community edition v0.3.1：由现有 AIKE CAD Viewer 前端整理，补充公开文档、测试、截图与本地优先文案。详见 [CHANGELOG.md](CHANGELOG.md)。
