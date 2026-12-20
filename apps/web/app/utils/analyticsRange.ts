/** Local-day bounds ("YYYY-MM-DD") as an ISO range, or null when a day is unparsable, `from` is after `to`, or the `from` year is still being typed. */
export function analyticsRange(from: string, to: string): { from: string; to: string } | null {
  const start = new Date(`${from}T00:00:00.000`)
  const end = new Date(`${to}T23:59:59.999`)
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) return null
  // A half-typed `from` year ("0002", "0020", "0202") still sorts before `to`, but the
  // overview API rejects the resulting span (> 366 days) with a 400.
  if (start.getFullYear() < 1000) return null
  return { from: start.toISOString(), to: end.toISOString() }
}
