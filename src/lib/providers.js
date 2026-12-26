/** Provider ownership is separate from authentication and price. */
export const PROVIDER_FILTERS = [
  { id: '', label: 'Any provider' },
  { id: 'external', label: 'External provider' },
  { id: 'own-key', label: 'Own key' },
]

export const PROVIDER_IDS = new Set(['external', 'own-key'])

export function matchesProvider(entry, provider) {
  if (!provider) return true
  if (provider === 'external') return entry?.providerType === 'external'
  if (provider === 'own-key') return entry?.keyOwnership === 'user'
  return true
}

export function providerOwnershipLabel(entry) {
  if (entry?.keyOwnership === 'user') return 'Your own provider key'
  if (entry?.keyOwnership === 'browser-user-pays') return 'Browser user-pays / own server token'
  if (entry?.keyOwnership === 'none') return 'No provider key for documented access'
  return 'Directory entry'
}
