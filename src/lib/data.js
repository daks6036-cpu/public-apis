import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/** Server-side access to the generated public API + MCP directory. */
let cache = null

export function getDirectory() {
  if (!cache) {
    cache = JSON.parse(
      readFileSync(join(process.cwd(), 'src', 'data', 'directory.json'), 'utf8')
    )
  }
  return cache
}

export function getCategory(slug) {
  return getDirectory().categories.find((c) => c.slug === slug) || null
}

export function getApisByCategory(name) {
  return getDirectory().apis.filter((a) => a.category === name)
}
