import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiUrl } from './apiUrl'

describe('apiUrl', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('returns the path when VITE_API_ORIGIN is unset', () => {
    vi.stubEnv('VITE_API_ORIGIN', undefined)
    expect(apiUrl('/api/sites')).toBe('/api/sites')
  })

  it('returns the path when VITE_API_ORIGIN is blank', () => {
    vi.stubEnv('VITE_API_ORIGIN', '   ')
    expect(apiUrl('/api/sites')).toBe('/api/sites')
  })

  it('joins an absolute origin to the path', () => {
    vi.stubEnv('VITE_API_ORIGIN', 'https://api.reactorlog.com')
    expect(apiUrl('/api/sites')).toBe('https://api.reactorlog.com/api/sites')
    expect(apiUrl('/api/sites/abc')).toBe('https://api.reactorlog.com/api/sites/abc')
  })

  it('strips a trailing slash on the origin before joining', () => {
    vi.stubEnv('VITE_API_ORIGIN', 'https://api.reactorlog.com/')
    expect(apiUrl('/api/sites')).toBe('https://api.reactorlog.com/api/sites')
    expect(apiUrl('/api/sites/abc')).toBe('https://api.reactorlog.com/api/sites/abc')
  })
})
