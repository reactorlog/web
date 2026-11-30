const capacityFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 })

export function capacityLabel(capacityMw: number | null): string | null {
  if (capacityMw === null) return null
  return `${capacityFormat.format(capacityMw)} MW`
}
