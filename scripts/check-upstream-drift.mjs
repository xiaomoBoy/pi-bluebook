import fs from 'node:fs'
import path from 'node:path'

const PACKAGE_URL =
  'https://raw.githubusercontent.com/earendil-works/pi/main/packages/coding-agent/package.json'
const CHANGELOG_URL =
  'https://raw.githubusercontent.com/earendil-works/pi/main/packages/coding-agent/CHANGELOG.md'
const ATOM_FEED_URL = 'https://earendil.com/posts/feed.atom'
const SCHEMA_URLS = [
  'https://pi.dev/schemas/settings.schema.json',
  'https://pi.dev/schemas/models.schema.json',
  'https://pi.dev/schemas/keybindings.schema.json',
  'https://pi.dev/schemas/theme.schema.json',
  'https://pi.dev/schemas/mcp.schema.json'
]

const USER_AGENT = 'Pi-Bluebook-upstream-monitor/1.0'
const FETCH_TIMEOUT_MS = 15_000

const args = process.argv.slice(2)
const outputJson = args.includes('--json')
const checkExternalLinks = args.includes('--check-external-links')
const jsonOutPath = readFlagValue(args, '--json-out')
const markdownOutPath = readFlagValue(args, '--markdown-out')

const projectRoot = process.cwd()
const releaseSnapshotPath = path.join(
  projectRoot,
  'docs',
  '.vitepress',
  'data',
  'pi-releases.json'
)
const translationsIndexPath = path.join(
  projectRoot,
  'docs',
  'translations',
  'index.md'
)

const releaseSnapshot = JSON.parse(fs.readFileSync(releaseSnapshotPath, 'utf8'))
const translationsIndex = fs.readFileSync(translationsIndexPath, 'utf8')

const [packageText, changelogText, feedXml, schemaResults] = await Promise.all([
  fetchText(PACKAGE_URL),
  fetchText(CHANGELOG_URL),
  fetchText(ATOM_FEED_URL),
  Promise.all(SCHEMA_URLS.map((url) => checkSchema(url)))
])

const upstreamPackage = JSON.parse(packageText)
const localPackageVersion = releaseSnapshot.meta?.packageVersion || null
const localVersions = new Set(
  (releaseSnapshot.releases || []).map((entry) => entry.version)
)

const upstreamChangelogReleases = parseChangelogVersions(changelogText)
const newChangelogVersions = upstreamChangelogReleases.filter(
  (entry) => !localVersions.has(entry.version)
)

const releaseDrift =
  upstreamPackage.version !== localPackageVersion || newChangelogVersions.length > 0

const localPostUrls = extractLocalEarendilPostUrls(translationsIndex)
const feedEntries = parseAtomEntries(feedXml)
const untrackedPosts = feedEntries.filter(
  (entry) => !localPostUrls.has(normalizePostUrl(entry.url))
)
const postsDrift = untrackedPosts.length > 0

const brokenSchemas = schemaResults.filter((item) => !item.ok)
const schemasDrift = brokenSchemas.length > 0

let externalLinkAudit = null
if (checkExternalLinks) {
  externalLinkAudit = await auditExternalLinks(path.join(projectRoot, 'docs'))
}

const externalLinksDrift = Boolean(externalLinkAudit && externalLinkAudit.broken.length > 0)
const driftDetected = releaseDrift || postsDrift || schemasDrift || externalLinksDrift
const checkedAt = new Date().toISOString()

const report = {
  checkedAt,
  driftDetected,
  releases: {
    drift: releaseDrift,
    localPackageVersion,
    upstreamPackageVersion: upstreamPackage.version,
    localLatestVersion: releaseSnapshot.meta?.latestVersion || null,
    localVerifiedAt: releaseSnapshot.meta?.verifiedAt || null,
    newChangelogVersions
  },
  posts: {
    drift: postsDrift,
    feedCount: feedEntries.length,
    referencedCount: localPostUrls.size,
    untrackedPosts
  },
  schemas: {
    drift: schemasDrift,
    results: schemaResults,
    brokenCount: brokenSchemas.length
  },
  ...(externalLinkAudit ? { externalLinks: externalLinkAudit } : {})
}

const markdown = renderMarkdown(report)
report.markdown = markdown

if (jsonOutPath) {
  fs.mkdirSync(path.dirname(path.resolve(jsonOutPath)), { recursive: true })
  fs.writeFileSync(jsonOutPath, `${JSON.stringify(report, null, 2)}\n`)
}

if (markdownOutPath) {
  fs.mkdirSync(path.dirname(path.resolve(markdownOutPath)), { recursive: true })
  fs.writeFileSync(markdownOutPath, `${markdown}\n`)
}

if (process.env.GITHUB_OUTPUT) {
  fs.appendFileSync(
    process.env.GITHUB_OUTPUT,
    `drift_detected=${driftDetected ? 'true' : 'false'}\n`
  )
}

if (outputJson) {
  console.log(JSON.stringify(report, null, 2))
} else {
  console.log(markdown)
  console.log(`\nDRIFT_DETECTED=${driftDetected ? 'true' : 'false'}`)
}

function readFlagValue(argv, flag) {
  const index = argv.indexOf(flag)
  if (index === -1 || index + 1 >= argv.length) return null
  return argv[index + 1]
}

async function fetchText(url) {
  const response = await fetch(url, {
    headers: {
      Accept: 'text/plain, application/json, application/atom+xml, application/xml;q=0.9',
      'User-Agent': USER_AGENT
    },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS)
  })

  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: HTTP ${response.status}`)
  }

  return response.text()
}

async function checkSchema(url) {
  try {
    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': USER_AGENT
      },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS)
    })

    if (response.status !== 200) {
      return { url, status: response.status, ok: false, error: `HTTP ${response.status}` }
    }

    const body = await response.text()
    try {
      JSON.parse(body)
    } catch {
      return { url, status: response.status, ok: false, error: 'Invalid JSON payload' }
    }

    return { url, status: response.status, ok: true, error: null }
  } catch (error) {
    return {
      url,
      status: 0,
      ok: false,
      error: error instanceof Error ? error.message : String(error)
    }
  }
}

function parseChangelogVersions(source) {
  const pattern = /^## \[([^\]]+)\](?: - (\d{4}-\d{2}-\d{2}))?$/gm
  const entries = []

  for (const match of source.matchAll(pattern)) {
    const version = match[1]
    const date = match[2] || null
    if (version.toLowerCase() === 'unreleased' || !date) continue
    entries.push({ version, date })
  }

  return entries
}

function extractLocalEarendilPostUrls(markdownSource) {
  const urls = new Set()
  const pattern = /https:\/\/earendil\.com\/posts\/[^\s)"'>]+/g
  for (const match of markdownSource.matchAll(pattern)) {
    urls.add(normalizePostUrl(match[0]))
  }
  return urls
}

function parseAtomEntries(xml) {
  const entries = []
  const entryPattern = /<entry\b[^>]*>([\s\S]*?)<\/entry>/gi

  for (const match of xml.matchAll(entryPattern)) {
    const block = match[1]
    const linkMatch =
      block.match(/<link\b[^>]*\brel=["']alternate["'][^>]*\bhref=["']([^"']+)["'][^>]*\/?>/i) ||
      block.match(/<link\b[^>]*\bhref=["']([^"']+)["'][^>]*\/?>/i)
    const idMatch = block.match(/<id>([\s\S]*?)<\/id>/i)
    const titleMatch = block.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)
    const publishedMatch =
      block.match(/<published>([\s\S]*?)<\/published>/i) ||
      block.match(/<updated>([\s\S]*?)<\/updated>/i)

    const url = decodeXmlEntities((linkMatch?.[1] || idMatch?.[1] || '').trim())
    if (!url || !url.startsWith('https://earendil.com/posts/')) continue

    const title = decodeXmlEntities((titleMatch?.[1] || url).trim())
    const publishedRaw = (publishedMatch?.[1] || '').trim()
    const published = publishedRaw ? publishedRaw.slice(0, 10) : null

    entries.push({ title, url, published })
  }

  return entries
}

function normalizePostUrl(rawUrl) {
  const withoutQuery = rawUrl.trim().split('#', 1)[0].split('?', 1)[0]
  return withoutQuery.endsWith('/') ? withoutQuery : `${withoutQuery}/`
}

function decodeXmlEntities(text) {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([a-f\d]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
}

async function auditExternalLinks(docsDir) {
  const skipHosts = new Set([
    'localhost',
    '127.0.0.1',
    'example.com',
    'x.com',
    'twitter.com',
    'pi.xiaomovps.com'
  ])

  const urlSources = new Map()
  for (const filePath of walkMarkdown(docsDir)) {
    const content = fs.readFileSync(filePath, 'utf8')
    const rel = path.relative(projectRoot, filePath)
    for (const match of content.matchAll(/https:\/\/[^\s)"'<>`]+/g)) {
      const cleaned = match[0].replace(/[.,;:!?]+$/, '')
      if (cleaned.includes('${') || cleaned.includes('*')) continue
      let parsed
      try {
        parsed = new URL(cleaned)
      } catch {
        continue
      }
      if (skipHosts.has(parsed.hostname)) continue
      if (!urlSources.has(cleaned)) urlSources.set(cleaned, new Set())
      urlSources.get(cleaned).add(rel)
    }
  }

  const urls = [...urlSources.keys()].sort()
  const broken = []
  const concurrency = 8
  let cursor = 0

  await Promise.all(
    Array.from({ length: Math.min(concurrency, urls.length) }, async () => {
      while (cursor < urls.length) {
        const index = cursor
        cursor += 1
        const url = urls[index]
        const outcome = await probeExternalUrl(url)
        if (!outcome.ok) {
          broken.push({
            url,
            status: outcome.status,
            error: outcome.error,
            sources: [...urlSources.get(url)].slice(0, 3)
          })
        }
      }
    })
  )

  return {
    checkedCount: urls.length,
    broken
  }
}

async function probeExternalUrl(url) {
  for (const method of ['HEAD', 'GET']) {
    try {
      const response = await fetch(url, {
        method,
        redirect: 'follow',
        headers: { 'User-Agent': USER_AGENT },
        signal: AbortSignal.timeout(10_000)
      })
      if (response.ok) return { ok: true, status: response.status, error: null }
      if (method === 'HEAD' && [403, 405, 429, 501].includes(response.status)) continue
      // Rate-limited endpoints are noisy rather than confirmed dead links.
      if (response.status === 429) return { ok: true, status: 429, error: null }
      return { ok: false, status: response.status, error: `HTTP ${response.status}` }
    } catch (error) {
      if (method === 'HEAD') continue
      return {
        ok: false,
        status: 0,
        error: error instanceof Error ? error.message : String(error)
      }
    }
  }
  return { ok: false, status: 0, error: 'Request failed' }
}

function walkMarkdown(directory) {
  const files = []
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (['node_modules', '.git', 'dist', 'cache', 'public', 'zh-TW'].includes(entry.name)) {
      continue
    }
    const filePath = path.join(directory, entry.name)
    if (entry.isDirectory()) files.push(...walkMarkdown(filePath))
    else if (entry.isFile() && entry.name.endsWith('.md')) files.push(filePath)
  }
  return files
}

function renderMarkdown(data) {
  const lines = [
    '# Upstream Drift Check',
    '',
    `- **Checked at**: \`${data.checkedAt}\``,
    `- **Overall status**: ${data.driftDetected ? '⚠️ Drift detected' : '✅ Up to date'}`,
    '',
    '## 1. Pi Coding Agent Release Snapshot',
    '',
    `- Local \`pi-releases.json\` \`packageVersion\`: \`${data.releases.localPackageVersion}\` (verified \`${data.releases.localVerifiedAt}\`)`,
    `- Upstream \`package.json\` version: \`${data.releases.upstreamPackageVersion}\``,
    `- New \`CHANGELOG.md\` versions not in snapshot: **${data.releases.newChangelogVersions.length}**`
  ]

  if (data.releases.newChangelogVersions.length) {
    lines.push('')
    for (const item of data.releases.newChangelogVersions) {
      lines.push(`  - \`${item.version}\` (${item.date})`)
    }
  }

  lines.push(
    '',
    '## 2. Earendil Posts Atom Feed vs `docs/translations/index.md`',
    '',
    `- Atom feed entries: **${data.posts.feedCount}**`,
    `- Referenced in \`docs/translations/index.md\`: **${data.posts.referencedCount}**`,
    `- Untracked upstream posts: **${data.posts.untrackedPosts.length}**`
  )

  if (data.posts.untrackedPosts.length) {
    lines.push('')
    for (const post of data.posts.untrackedPosts) {
      const dateSuffix = post.published ? ` (${post.published})` : ''
      lines.push(`  - [${post.title}](${post.url})${dateSuffix}`)
    }
  }

  lines.push(
    '',
    '## 3. Official Pi JSON Schemas (`https://pi.dev/schemas/*.schema.json`)',
    '',
    '| Schema | Status | Result |',
    '| --- | --- | --- |'
  )

  for (const item of data.schemas.results) {
    lines.push(
      `| \`${item.url}\` | ${item.status || 'ERR'} | ${item.ok ? '✅ OK' : `❌ ${item.error}`} |`
    )
  }

  if (data.externalLinks) {
    lines.push(
      '',
      '## 4. On-Demand External Link Audit',
      '',
      `- Unique external HTTPS URLs checked: **${data.externalLinks.checkedCount}**`,
      `- Failing URLs: **${data.externalLinks.broken.length}**`
    )
    if (data.externalLinks.broken.length) {
      lines.push('')
      for (const item of data.externalLinks.broken) {
        lines.push(`  - ${item.url} — ${item.error} (in ${item.sources.join(', ')})`)
      }
    }
  }

  return lines.join('\n')
}
