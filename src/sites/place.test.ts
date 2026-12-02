import { describe, expect, it } from 'vitest'
import {
  SITE_PLACE_UNKNOWN_LABEL,
  cityState,
  displaySitePlace,
  formatCityState,
  formatCoordinates,
  formatPostalLine,
  resolveSitePlace,
  type SitePlaceSource,
} from './place'

const NRC = '6 miles WNW of Russellville, AR'

function source(overrides: Partial<SitePlaceSource> = {}): SitePlaceSource {
  return {
    address_line_1: null,
    address_line_2: null,
    city: null,
    state: null,
    zip: null,
    latitude: null,
    longitude: null,
    ...overrides,
  }
}

function assertNoNrc(value: unknown) {
  expect(JSON.stringify(value)).not.toContain('WNW')
  expect(JSON.stringify(value)).not.toContain(NRC)
}

describe('cityState and formatCityState', () => {
  it('builds city-state, city-only, and state-only variants', () => {
    expect(cityState('Braceville', 'IL')).toEqual({
      kind: 'city-state',
      city: 'Braceville',
      state: 'IL',
    })
    expect(formatCityState({ kind: 'city-state', city: 'Braceville', state: 'IL' })).toBe(
      'Braceville · IL',
    )
    expect(cityState('Braceville', null)).toEqual({ kind: 'city', city: 'Braceville' })
    expect(formatCityState({ kind: 'city', city: 'Braceville' })).toBe('Braceville')
    expect(cityState(null, 'IL')).toEqual({ kind: 'state', state: 'IL' })
    expect(formatCityState({ kind: 'state', state: 'IL' })).toBe('IL')
    expect(cityState('  ', '  ')).toBeNull()
  })
})

describe('formatPostalLine', () => {
  it('joins city, state, and zip without a zip-only line', () => {
    expect(formatPostalLine('Waynesboro', 'GA', '30830')).toBe('Waynesboro, GA 30830')
    expect(formatPostalLine('Waynesboro', 'GA', null)).toBe('Waynesboro, GA')
    expect(formatPostalLine(null, 'GA', '30830')).toBe('GA 30830')
    expect(formatPostalLine('Waynesboro', null, '30830')).toBe('Waynesboro 30830')
    expect(formatPostalLine(null, null, '30830')).toBeNull()
    expect(formatPostalLine(null, null, null)).toBeNull()
  })
})

describe('formatCoordinates', () => {
  it('uses hemisphere letters and absolute degrees', () => {
    expect(formatCoordinates({ latitude: 35.6, longitude: -84.7894 })).toBe(
      '35.6000° N, 84.7894° W',
    )
    expect(formatCoordinates({ latitude: -33.5, longitude: 151.2 })).toBe(
      '33.5000° S, 151.2000° E',
    )
    expect(formatCoordinates({ latitude: 0, longitude: 0 })).toBe('0.0000° N, 0.0000° E')
  })
})

describe('resolveSitePlace and displaySitePlace', () => {
  it('prefers street address over locality, coordinates, and NRC location', () => {
    const place = resolveSitePlace(
      source({
        address_line_1: '7821 River Road',
        city: 'Waynesboro',
        state: 'GA',
        zip: '30830',
        latitude: 33.1415,
        longitude: -81.7625,
      }),
    )
    expect(place).toEqual({
      kind: 'address',
      street: ['7821 River Road'],
      city: 'Waynesboro',
      state: 'GA',
      zip: '30830',
    })
    const display = displaySitePlace(place)
    expect(display).toEqual({
      kind: 'lines',
      tone: 'place',
      lines: ['7821 River Road', 'Waynesboro, GA 30830'],
    })
    assertNoNrc(display)
  })

  it('keeps a second street line and collapses duplicates', () => {
    expect(
      resolveSitePlace(
        source({
          address_line_1: '1448 SR 333',
          address_line_2: 'Gate B',
        }),
      ),
    ).toEqual({
      kind: 'address',
      street: ['1448 SR 333', 'Gate B'],
      city: null,
      state: null,
      zip: null,
    })
    expect(
      resolveSitePlace(
        source({
          address_line_1: '1448 SR 333',
          address_line_2: '1448 SR 333',
        }),
      ).kind === 'address' &&
        resolveSitePlace(
          source({
            address_line_1: '1448 SR 333',
            address_line_2: '1448 SR 333',
          }),
        ),
    ).toEqual({
      kind: 'address',
      street: ['1448 SR 333'],
      city: null,
      state: null,
      zip: null,
    })
  })

  it('treats address_line_2 alone as a street', () => {
    expect(resolveSitePlace(source({ address_line_2: 'Gate B' }))).toEqual({
      kind: 'address',
      street: ['Gate B'],
      city: null,
      state: null,
      zip: null,
    })
  })

  it('falls through whitespace street to locality and never leaks NRC text', () => {
    const place = resolveSitePlace(
      source({
        address_line_1: '   ',
        city: 'Braceville',
        state: 'IL',
        latitude: 41.5,
        longitude: -88.2,
      }),
    )
    expect(place).toEqual({
      kind: 'locality',
      where: { kind: 'city-state', city: 'Braceville', state: 'IL' },
    })
    const display = displaySitePlace(place)
    expect(display).toEqual({
      kind: 'lines',
      tone: 'place',
      lines: ['Braceville · IL'],
    })
    assertNoNrc(place)
    assertNoNrc(display)
  })

  it('lets state-only locality beat coordinates', () => {
    const place = resolveSitePlace(
      source({
        state: 'IL',
        latitude: 41.5,
        longitude: -88.2,
      }),
    )
    expect(place).toEqual({ kind: 'locality', where: { kind: 'state', state: 'IL' } })
    expect(displaySitePlace(place).kind === 'lines' && displaySitePlace(place)).toEqual({
      kind: 'lines',
      tone: 'place',
      lines: ['IL'],
    })
  })

  it('uses coordinates when no street or locality exists', () => {
    const place = resolveSitePlace(
      source({
        zip: '30830',
        latitude: 33.1415,
        longitude: -81.7625,
      }),
    )
    expect(place).toEqual({ kind: 'coordinates', latitude: 33.1415, longitude: -81.7625 })
    expect(displaySitePlace(place)).toEqual({
      kind: 'lines',
      tone: 'coordinates',
      lines: ['33.1415° N, 81.7625° W'],
    })
  })

  it('returns unknown for a single axis, out-of-range pair, or NRC-only site', () => {
    expect(
      resolveSitePlace(source({ latitude: 33.1, longitude: null })),
    ).toEqual({ kind: 'unknown' })
    expect(resolveSitePlace(source({ latitude: 91, longitude: -81 }))).toEqual({
      kind: 'unknown',
    })
    expect(displaySitePlace({ kind: 'unknown' })).toEqual({ kind: 'unknown' })
    expect(SITE_PLACE_UNKNOWN_LABEL).toBe('Location unknown')
  })

  it('accepts coordinate range edges', () => {
    const place = resolveSitePlace(source({ latitude: -90, longitude: 180 }))
    expect(place).toEqual({ kind: 'coordinates', latitude: -90, longitude: 180 })
    expect(displaySitePlace(place)).toEqual({
      kind: 'lines',
      tone: 'coordinates',
      lines: ['90.0000° S, 180.0000° E'],
    })
  })

  it('omits a zip-only postal line under a street', () => {
    const place = resolveSitePlace(
      source({
        address_line_1: '1448 SR 333',
        zip: '72802',
      }),
    )
    expect(displaySitePlace(place)).toEqual({
      kind: 'lines',
      tone: 'place',
      lines: ['1448 SR 333'],
    })
  })
})
