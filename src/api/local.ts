import type {
  AnnotationDescriptor, AnnotationProvider, AuthProvider, FileDescriptor,
  FileProvider, Identity, Permission, ProjectDescriptor, ProjectProvider,
  VersionDescriptor, VersionProvider
} from './contracts'

export class LocalFileProvider implements FileProvider {
  async openLocal(file: File): Promise<FileDescriptor> {
    return { id: `${file.name}:${file.size}:${file.lastModified}`, name: file.name, size: file.size }
  }
  readLocal(file: File): Promise<ArrayBuffer> { return file.arrayBuffer() }
}
export class LocalProjectProvider implements ProjectProvider {
  async listProjects(): Promise<ProjectDescriptor[]> { return [] }
  async getProject(_id: string): Promise<ProjectDescriptor | null> { return null }
}
export class LocalAuthProvider implements AuthProvider {
  async currentIdentity(): Promise<Identity> { return { id: 'local-user', scope: 'local' } }
  async can(permission: Permission, _resourceId: string): Promise<boolean> {
    // Scope: local app only. No server or remote authorization is implied.
    return ['preview', 'annotate', 'measure', 'download'].includes(permission)
  }
}
export class LocalAnnotationProvider implements AnnotationProvider {
  private records = new Map<string, AnnotationDescriptor[]>()
  async list(fileId: string): Promise<AnnotationDescriptor[]> { return [...(this.records.get(fileId) ?? [])] }
  async save(note: AnnotationDescriptor): Promise<void> {
    this.records.set(note.fileId, [...(this.records.get(note.fileId) ?? []), note])
  }
}
export class LocalVersionProvider implements VersionProvider {
  async listVersions(_fileId: string): Promise<VersionDescriptor[]> { return [] }
}
export const localProviders = {
  files: new LocalFileProvider(),
  projects: new LocalProjectProvider(),
  auth: new LocalAuthProvider(),
  annotations: new LocalAnnotationProvider(),
  versions: new LocalVersionProvider()
}
