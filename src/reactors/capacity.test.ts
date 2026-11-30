import { describe, expect, it } from 'vitest'
import { capacityLabel } from './capacity'

describe('capacityLabel', () => {
  it('formats finite megawatts and hides null', () => {
    expect(capacityLabel(null)).toBeNull()
    expect(capacityLabel(0)).toBe('0 MW')
    expect(capacityLabel(1101)).toBe('1,101 MW')
    expect(capacityLabel(1138.5)).toBe('1,138.5 MW')
    expect(capacityLabel(-1)).toBe('-1 MW')
  })
})
