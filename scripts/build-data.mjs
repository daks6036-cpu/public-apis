#!/usr/bin/env node
/**
 * smartoai.apis — data build step
 *
 * Parses the full public-apis README.md (the foundation of this project) into
 * a structured JSON directory used by the website:
 *
 *   - every `### Category` table after the `## Index` section
 *     (Name | Description | Auth | HTTPS | CORS)
 *   - the `## MCP Servers` table (Name | Description | Auth | Transport | Install)
 *
 * Output (git-ignored, regenerated on every `npm run dev` / `npm run build`):
 *   src/data/directory.json       — imported by server components / API routes
 *   public/data/directory.json    — fetched by the browser for live search
 *
 * Security: only http(s) URLs are ever accepted; anything else is dropped.
 */
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const README = join(ROOT, 'README.md')
const KEYFREE_SUPPLEMENT = join(ROOT, 'src', 'data', 'keyfree-supplement.json')

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')

const isSafeUrl = (u) => /^https?:\/\/[^\s<>"']+$/i.test(u)

const normalizeUrl = (u) => {
  try {
    const url = new URL(u)
    url.hash = ''
    url.search = ''
    url.hostname = url.hostname.replace(/^www\./, '')
    url.pathname = url.pathname.replace(/\/$/, '')
    return url.toString()
  } catch {
    return u
  }
}

/** Strip markdown links/lists from a description so it renders as plain text. */
const plainText = (s) =>
  s
    .replace(/\[([^\]]*)\]\(([^)]+)\)/g, '$1')
    .replace(/[*_`]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

const normalizeAuth = (raw) => {
  const a = String(raw || '')
    .replace(/`/g, '')
    .trim()
  if (!a || /^no$/i.test(a)) return { auth: 'No', authType: 'none' }
  if (/api[ -]?key/i.test(a)) return { auth: a, authType: 'apiKey' }
  if (/oauth/i.test(a)) return { auth: a, authType: 'oauth' }
  if (/user-agent/i.test(a)) return { auth: a, authType: 'userAgent' }
  return { auth: a, authType: 'other' }
}

const normalizeYesNo = (raw, unknownValue) => {
  const v = String(raw || '').replace(/`/g, '').trim().toLowerCase()
  if (v === 'yes') return true
  if (v === 'no') return false
  return unknownValue
}

/**
 * Parse one markdown table row: | [Name](url) | desc | auth | https | cors |
 * Returns null for malformed / unsafe rows.
 */
function parseRow(line, { kind, category }) {
  const trimmed = line.trim()
  if (!trimmed.startsWith('|')) return null
  const cells = trimmed
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim())
  if (cells.length < 5) return null

  const nameMatch = cells[0].match(/^\[([^\]]+)\]\((.+)\)$/)
  if (!nameMatch) return null
  const name = nameMatch[1].trim()
  const url = nameMatch[2].trim()
  if (!name || !isSafeUrl(url)) return null

  const description = plainText(cells.slice(1, cells.length - 3).join(' | '))
  const { auth, authType } = normalizeAuth(cells[cells.length - 3])

  if (kind === 'mcp') {
    const transport = cells[cells.length - 2].replace(/`/g, '').trim()
    const installCell = cells[cells.length - 1]
    const install = []
    const linkRe = /\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g
    let m
    while ((m = linkRe.exec(installCell)) !== null) {
      if (isSafeUrl(m[2])) install.push({ label: m[1].trim(), url: m[2].trim() })
    }
    return { name, description, url, auth, authType, transport, install, kind, category }
  }

  const https = normalizeYesNo(cells[cells.length - 2], false)
  const corsRaw = String(cells[cells.length - 1] || '')
    .replace(/`/g, '')
    .trim()
    .toLowerCase()
  const cors = corsRaw === 'yes' ? 'yes' : corsRaw === 'no' ? 'no' : 'unknown'

  return { name, description, url, auth, authType, https, cors, kind, category }
}

function build() {
  const md = readFileSync(README, 'utf8')

  // ---- category API tables (only those after the `## Index` heading) -------
  const indexPos = md.indexOf('\n## Index')
  const catsStart = indexPos === -1 ? -1 : md.indexOf('\n### ', indexPos)
  const licensePos = md.indexOf('\n## License', catsStart)
  if (catsStart === -1) throw new Error('Could not locate category section in README.md')

  const region = md.slice(catsStart, licensePos === -1 ? undefined : licensePos)
  const sections = region.split(/\n### /).slice(1)

  const apis = []
  const categories = []
  const seenSlugs = new Set()

  for (const section of sections) {
    const nl = section.indexOf('\n')
    let categoryName = (nl === -1 ? section : section.slice(0, nl)).trim()
    if (!categoryName) continue
    // canonical taxonomy: one label for all ML material across sources
    if (categoryName === 'Machine Learning') categoryName = 'AI & Machine Learning'
    const body = nl === -1 ? '' : section.slice(nl + 1)

    let slug = slugify(categoryName)
    if (!slug || seenSlugs.has(slug)) slug = `${slug}-${categories.length}`
    seenSlugs.add(slug)

    const rows = body.split('\n').filter((l) => l.trim().startsWith('| ['))
    for (const row of rows) {
      const entry = parseRow(row, { kind: 'api', category: categoryName })
      if (entry) apis.push(entry)
    }
    categories.push({ name: categoryName, slug, count: 0 })
  }

  // ---- MCP servers table ---------------------------------------------------
  const mcpStart = md.indexOf('\n## MCP Servers')
  const mcpEnd = md.indexOf('\n## Learn more', mcpStart)
  const mcp = []
  if (mcpStart !== -1) {
    const mcpRegion = md.slice(mcpStart, mcpEnd === -1 ? undefined : mcpEnd)
    for (const row of mcpRegion.split('\n')) {
      if (!row.trim().startsWith('| [')) continue
      const entry = parseRow(row, { kind: 'mcp', category: 'MCP Servers' })
      if (entry) mcp.push(entry)
    }
  }

  // ---- reviewed key-free supplement ---------------------------------------
  // The supplement is source-controlled; directory.json remains generated and
  // ignored. Only entries with anonymous/key-free access are accepted here.
  const supplement = JSON.parse(readFileSync(KEYFREE_SUPPLEMENT, 'utf8'))
  const supplementApis = Array.isArray(supplement.apis) ? supplement.apis : []
  const categoryNames = new Set(categories.map((category) => category.name))
  const existingUrls = new Set(apis.map((entry) => normalizeUrl(entry.url)))
  const existingNames = new Set(apis.map((entry) => entry.name.trim().toLowerCase()))
  const supplementUrls = new Set()
  const supplementNames = new Set()
  let supplementAdded = 0

  for (const entry of supplementApis) {
    if (entry.authType !== 'none') {
      throw new Error(`Key-free supplement contains a non-key-free entry: ${entry.name || entry.url}`)
    }
    if (entry.kind !== 'api' || !isSafeUrl(entry.url)) {
      throw new Error(`Key-free supplement contains an invalid API URL: ${entry.name || entry.url}`)
    }
    if (
      typeof entry.name !== 'string' || !entry.name.trim() ||
      typeof entry.description !== 'string' || !entry.description.trim() ||
      typeof entry.category !== 'string' || !categoryNames.has(entry.category)
    ) {
      throw new Error(`Key-free supplement contains incomplete metadata: ${entry.name || entry.url}`)
    }
    const normalizedUrl = normalizeUrl(entry.url)
    const normalizedName = entry.name.trim().toLowerCase()
    if (supplementUrls.has(normalizedUrl) || existingUrls.has(normalizedUrl)) {
      throw new Error(`Key-free supplement contains a duplicate URL: ${entry.url}`)
    }
    if (supplementNames.has(normalizedName) || existingNames.has(normalizedName)) {
      throw new Error(`Key-free supplement contains a duplicate name: ${entry.name}`)
    }

    apis.push({
      name: entry.name.trim(),
      description: entry.description.trim(),
      url: entry.url,
      auth: String(entry.auth || 'No').trim(),
      authType: 'none',
      https: entry.https === true,
      cors: ['yes', 'no', 'unknown'].includes(entry.cors) ? entry.cors : 'unknown',
      kind: 'api',
      category: entry.category,
    })
    existingUrls.add(normalizedUrl)
    existingNames.add(normalizedName)
    supplementUrls.add(normalizedUrl)
    supplementNames.add(normalizedName)
    supplementAdded++
  }

  if (supplementAdded !== supplementApis.length) {
    throw new Error('Key-free supplement did not merge every reviewed entry')
  }

  // ---- counts, ids, ordering ------------------------------------------------
  const countByCategory = new Map()
  for (const api of apis) {
    countByCategory.set(api.category, (countByCategory.get(api.category) || 0) + 1)
  }
  for (const cat of categories) cat.count = countByCategory.get(cat.name) || 0

  // Drop empty categories (defensive: keeps navigation tidy).
  const activeCategories = categories.filter((c) => c.count > 0)

  const withIds = (list) =>
    list.map((e, i) => ({
      id: `${slugify(e.category)}-${slugify(e.name)}-${i}`.slice(0, 120),
      ...e,
    }))

  const finalApis = withIds(apis)
  const finalMcp = withIds(mcp)

  const stats = {
    apis: finalApis.length,
    mcp: finalMcp.length,
    categories: activeCategories.length,
    free: finalApis.filter((a) => a.authType === 'none').length,
    https: finalApis.filter((a) => a.https).length,
  }

  const directory = {
    name: 'smartoai.apis',
    generatedAt: new Date().toISOString(),
    source: {
      repo: 'https://github.com/daks6036-cpu/public-apis',
      license: 'MIT',
      ...(supplement.source ? { keyfreeSupplement: supplement.source } : {}),
    },
    stats,
    categories: activeCategories,
    apis: finalApis,
    mcp: finalMcp,
  }

  const json = JSON.stringify(directory)
  for (const out of [join(ROOT, 'src', 'data'), join(ROOT, 'public', 'data')]) {
    mkdirSync(out, { recursive: true })
    writeFileSync(join(out, 'directory.json'), json)
  }

  console.log(
    `[smartoai.apis] README.md → directory.json  ·  ${stats.apis} APIs  ·  ` +
      `${stats.mcp} MCP servers  ·  ${stats.categories} categories  ·  ` +
      `${stats.free} key-free (+${supplementAdded} supplement)  ·  ${(json.length / 1024).toFixed(0)} KB`
  )
}

build()
