export const PICKUP_QUERY_LIMIT = 120
export function sanitizePickupQuery(value: string): string {
  return value.replace(/[\u0000-\u001f\u007f<>]/g, '').slice(0, PICKUP_QUERY_LIMIT)
}
export type PreviewPoint = { id: number; name: string; address: string }
export type PickupPreviewState = {
  status: 'initial' | 'loading' | 'results' | 'empty' | 'unavailable'
  points: PreviewPoint[]
}
export const initialPickupPreview: PickupPreviewState = { status: 'initial', points: [] }
export function parsePreviewPoints(data: unknown): PreviewPoint[] {
  if (!data || typeof data !== 'object' || !('delivery_points' in data) || !Array.isArray(data.delivery_points)) throw new Error('INVALID_PICKUP_RESPONSE')
  const seen = new Set<number>()
  return data.delivery_points.flatMap((point: unknown): PreviewPoint[] => {
    if (!point || typeof point !== 'object') return []
    const row = point as Record<string, unknown>
    if (typeof row.delivery_point_id !== 'number' || !Number.isSafeInteger(row.delivery_point_id) || row.delivery_point_id <= 0 || seen.has(row.delivery_point_id)
      || row.is_active === false || !Array.isArray(row.shipment_method_ids) || !row.shipment_method_ids.some((id: unknown) => typeof id === 'number' && Number.isSafeInteger(id) && id > 0)
      || typeof row.name !== 'string' || !row.name.trim() || typeof row.full_address !== 'string' || !row.full_address.trim()) return []
    seen.add(row.delivery_point_id)
    return [{ id: row.delivery_point_id, name: row.name.trim(), address: row.full_address.trim() }]
  }).slice(0, 5)
}
/** Only explicit submit searches; edits invalidate in-flight results. */
export function createPickupPreview(update: (state: PickupPreviewState) => void, fetcher: typeof fetch = fetch) {
  let version = 0
  let pending = false
  let controller: AbortController | undefined
  function invalidate() { version += 1; pending = false; controller?.abort() }
  return {
    reset() { invalidate(); update(initialPickupPreview) },
    dispose: invalidate,
    async submit(value: string) {
      const query = sanitizePickupQuery(value).trim()
      if (query.length < 2 || pending) return
      const current = ++version
      pending = true
      controller = new AbortController()
      update({ status: 'loading', points: [] })
      try {
        const response = await fetcher('/api/ozon/pickup-points', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query }), signal: controller.signal,
        })
        if (!response.ok) throw new Error('PICKUP_UNAVAILABLE')
        const points = parsePreviewPoints(await response.json())
        if (current === version) update({ status: points.length ? 'results' : 'empty', points })
      } catch {
        if (current === version) update({ status: 'unavailable', points: [] })
      } finally {
        if (current === version) pending = false
      }
    },
  }
}
