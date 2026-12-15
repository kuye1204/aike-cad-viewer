/** V1 uses local adapters. These types reserve later server-backed integrations.
 * Future authorization MUST be enforced on the server, never only in the UI.
 */
export interface FileDescriptor {
  id: string
  projectId?: string
  name: string
  size: number
  version?: string
  mimeType?: string
}
export interface FileProvider {
  openLocal(file: File): Promise<FileDescriptor>
  readLocal(file: File): Promise<ArrayBuffer>
  // Future RemoteAdapter: authorized file streaming, not a direct network share path.
}
export interface ProjectDescriptor {
  id: string
  title: string
  orderId?: string
}
export interface ProjectProvider {
  listProjects(): Promise<ProjectDescriptor[]>
  getProject(id: string): Promise<ProjectDescriptor | null>
}
export interface Identity {
  id: string
  scope: 'local' | 'employee' | 'customer'
}
export type Permission = 'preview' | 'annotate' | 'measure' | 'download' | 'publish'
export interface AuthProvider {
  currentIdentity(): Promise<Identity>
  can(permission: Permission, resourceId: string): Promise<boolean>
}
export interface AnnotationDescriptor {
  id: string
  fileId: string
  text: string
  createdAt: string
}
export interface AnnotationProvider {
  list(fileId: string): Promise<AnnotationDescriptor[]>
  save(annotation: AnnotationDescriptor): Promise<void>
}
export interface VersionDescriptor {
  id: string
  fileId: string
  label: string
  publishedAt?: string
}
export interface VersionProvider {
  listVersions(fileId: string): Promise<VersionDescriptor[]>
}
