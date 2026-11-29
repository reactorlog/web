export function apiUrl(path: string): string {
  const raw: unknown = import.meta.env.VITE_API_ORIGIN
  if (typeof raw !== 'string') {
    return path
  }
  const origin = raw.trim().replace(/\/+$/, '')
  if (origin === '') {
    return path
  }
  return `${origin}${path}`
}
