/** Local-day bounds ("YYYY-MM-DD") as an ISO range, or null when a day is unparsable or `from` is after `to`. */
export function analyticsRange(from: string, to: string): { from: string; to: string } | null {
  const start = new Date(`${from}T00:00:00.000`)
  const end = new Date(`${to}T23:59:59.999`)
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) return null
  return { from: start.toISOString(), to: end.toISOString() }
}
