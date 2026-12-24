export function matchesSearch(query: string, ...fields: string[]) {
  const term = query.trim().toLowerCase()
  return fields.some(field => field.toLowerCase().includes(term))
}
