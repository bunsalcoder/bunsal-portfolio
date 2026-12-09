/**
 * Resolve a public/ asset path against Vite's configured `base`.
 * Keeps local `base: '/'` and GitHub Pages project-site bases working.
 */
export function publicUrl(path: string): string {
  // Vite statically replaces `import.meta.env.BASE_URL`. Keep that exact
  // access so production builds rewrite correctly. Guard for unit tests that
  // import modules without Vite's env injection.
  const base =
    import.meta.env != null && typeof import.meta.env.BASE_URL === 'string'
      ? import.meta.env.BASE_URL
      : '/'
  const normalized = path.startsWith('/') ? path.slice(1) : path
  return `${base}${normalized}`
}
