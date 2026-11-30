export type SitePlaceSource = {
  address_line_1: string | null
  address_line_2: string | null
  city: string | null
  state: string | null
  zip: string | null
  latitude: number | null
  longitude: number | null
}

export type CityState =
  | { kind: 'city-state'; city: string; state: string }
  | { kind: 'city'; city: string }
  | { kind: 'state'; state: string }

export type SitePlace =
  | {
      kind: 'address'
      street: readonly [string, ...string[]]
      city: string | null
      state: string | null
      zip: string | null
    }
  | { kind: 'locality'; where: CityState }
  | { kind: 'coordinates'; latitude: number; longitude: number }
  | { kind: 'unknown' }

export type SitePlaceDisplay =
  | {
      kind: 'lines'
      lines: readonly [string, ...string[]]
      tone: 'place' | 'coordinates'
    }
  | { kind: 'unknown' }

export const SITE_PLACE_UNKNOWN_LABEL = 'Location unknown'

function trimField(value: string | null): string | null {
  if (value === null) return null
  const trimmed = value.trim()
  return trimmed === '' ? null : trimmed
}

export function cityState(city: string | null, state: string | null): CityState | null {
  const c = trimField(city)
  const s = trimField(state)
  if (c !== null && s !== null) return { kind: 'city-state', city: c, state: s }
  if (c !== null) return { kind: 'city', city: c }
  if (s !== null) return { kind: 'state', state: s }
  return null
}

export function formatCityState(where: CityState): string {
  switch (where.kind) {
    case 'city-state':
      return `${where.city} · ${where.state}`
    case 'city':
      return where.city
    case 'state':
      return where.state
  }
}

export function formatPostalLine(
  city: string | null,
  state: string | null,
  zip: string | null,
): string | null {
  const c = trimField(city)
  const s = trimField(state)
  const z = trimField(zip)
  if (c !== null && s !== null) {
    return z !== null ? `${c}, ${s} ${z}` : `${c}, ${s}`
  }
  if (c !== null) {
    return z !== null ? `${c} ${z}` : c
  }
  if (s !== null) {
    return z !== null ? `${s} ${z}` : s
  }
  return null
}

export function formatCoordinates(point: { latitude: number; longitude: number }): string {
  const latHemisphere = point.latitude < 0 ? 'S' : 'N'
  const lonHemisphere = point.longitude < 0 ? 'W' : 'E'
  return `${Math.abs(point.latitude).toFixed(4)}° ${latHemisphere}, ${Math.abs(point.longitude).toFixed(4)}° ${lonHemisphere}`
}

function buildStreet(
  addressLine1: string | null,
  addressLine2: string | null,
): readonly [string, ...string[]] | null {
  const lines: string[] = []
  for (const raw of [addressLine1, addressLine2]) {
    const line = trimField(raw)
    if (line === null) continue
    if (lines.includes(line)) continue
    lines.push(line)
  }
  if (lines.length === 0) return null
  return lines as [string, ...string[]]
}

function inCoordinateRange(latitude: number, longitude: number): boolean {
  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  )
}

export function resolveSitePlace(source: SitePlaceSource): SitePlace {
  const street = buildStreet(source.address_line_1, source.address_line_2)
  const city = trimField(source.city)
  const state = trimField(source.state)
  const zip = trimField(source.zip)

  if (street !== null) {
    return { kind: 'address', street, city, state, zip }
  }

  const where = cityState(city, state)
  if (where !== null) {
    return { kind: 'locality', where }
  }

  if (
    source.latitude !== null &&
    source.longitude !== null &&
    inCoordinateRange(source.latitude, source.longitude)
  ) {
    return { kind: 'coordinates', latitude: source.latitude, longitude: source.longitude }
  }

  return { kind: 'unknown' }
}

export function displaySitePlace(place: SitePlace): SitePlaceDisplay {
  switch (place.kind) {
    case 'address': {
      const postal = formatPostalLine(place.city, place.state, place.zip)
      const lines = postal === null ? place.street : ([...place.street, postal] as [string, ...string[]])
      return { kind: 'lines', lines, tone: 'place' }
    }
    case 'locality':
      return { kind: 'lines', lines: [formatCityState(place.where)], tone: 'place' }
    case 'coordinates':
      return {
        kind: 'lines',
        lines: [formatCoordinates(place)],
        tone: 'coordinates',
      }
    case 'unknown':
      return { kind: 'unknown' }
    default: {
      const _exhaustive: never = place
      return _exhaustive
    }
  }
}
