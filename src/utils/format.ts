export function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

// API names use hyphens, e.g. 'thick-fat' → 'Thick fat'.
export function formatName(value: string): string {
  return capitalize(value.replaceAll('-', ' '))
}
