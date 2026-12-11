declare module 'virtual:docs-meta' {
  export const examples: Record<string, { group: 'Actions' | 'Forms' | 'Display' | 'Feedback' | 'Navigation' | 'Overlays' | 'Data'; name: string; description: string }>
  export const apps: Record<string, { name: string; description: string; order: number }>
}
