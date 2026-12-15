/// <reference types="vite/client" />
declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<object, object, any>
  export default component
}
declare module 'dxf-parser' {
  export default class DxfParser {
    parseSync(text: string): {
      entities?: Array<Record<string, any>>
      tables?: Record<string, any>
      header?: Record<string, unknown>
    }
  }
}
declare module 'occt-import-js' {
  interface OcctImport {
    ReadStepFile(bytes: Uint8Array, params: null | Record<string, unknown>): any
    ReadIgesFile(bytes: Uint8Array, params: null | Record<string, unknown>): any
  }
  const init: (options?: { locateFile?: (filename: string) => string }) => Promise<OcctImport>
  export = init
}
