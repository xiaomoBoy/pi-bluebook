import fs from 'node:fs'
import path from 'node:path'

const snapshotPath = path.join(
  process.cwd(),
  'docs',
  '.vitepress',
  'data',
  'pi-releases.json'
)

const errors = []

if (!fs.existsSync(snapshotPath)) {
  fail('release snapshot is missing; run npm run sync:pi-releases')
}

const snapshot = JSON.parse(fs.readFileSync(snapshotPath, 'utf8'))
const { meta, releases } = snapshot

if (!meta || !Array.isArray(releases)) fail('release snapshot has an invalid structure')
if (!/^https:\/\/github\.com\/earendil-works\/pi\//.test(meta.sourceUrl)) {
  errors.push('sourceUrl must point to the official earendil-works/pi repository')
}
if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.verifiedAt)) errors.push('verifiedAt is invalid')
if (!/^[a-f\d]{64}$/.test(meta.sourceSha256)) errors.push('sourceSha256 is invalid')
if (meta.releaseCount !== releases.length) errors.push('releaseCount does not match the data')
if (meta.latestVersion !== releases[0]?.version) errors.push('latestVersion does not match')
if (meta.latestVersion !== meta.packageVersion) {
  errors.push(
    `latestVersion (${meta.latestVersion}) does not match packageVersion (${meta.packageVersion})`
  )
}
if (meta.oldestVersion !== releases.at(-1)?.version) errors.push('oldestVersion does not match')

if (/^\d{4}-\d{2}-\d{2}$/.test(meta.verifiedAt)) {
  const verifiedMs = Date.parse(`${meta.verifiedAt}T00:00:00Z`)
  const ageDays = Math.floor((Date.now() - verifiedMs) / 86_400_000)
  if (ageDays > 30) {
    console.warn(
      `Warning: Pi release snapshot verifiedAt (${meta.verifiedAt}) is ${ageDays} days old (> 30 days); consider running npm run sync:pi-releases`
    )
  }
}

const versions = new Set()
for (const [index, release] of releases.entries()) {
  if (versions.has(release.version)) errors.push(`duplicate version: ${release.version}`)
  versions.add(release.version)

  if (!/^\d+\.\d+\.\d+(?:[-+].+)?$/.test(release.version)) {
    errors.push(`invalid version: ${release.version}`)
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(release.date)) {
    errors.push(`invalid date for ${release.version}`)
  }
  if (!release.sourceUrl.startsWith(meta.sourceUrl)) {
    errors.push(`invalid source URL for ${release.version}`)
  }
  if (!Array.isArray(release.sections) || !release.sections.length || !release.itemCount) {
    errors.push(`missing release details for ${release.version}`)
  }

  if (index > 0 && compareVersions(releases[index - 1].version, release.version) < 0) {
    errors.push(`versions are out of order near ${release.version}`)
  }
}

const milestoneChecks = [
  ['0.12.7', /Context Compaction/i],
  ['0.35.0', /extensions system|unifies hooks/i],
  ['0.50.0', /Pi packages/i],
  ['0.79.0', /Project trust/i],
  ['0.84.0', /AGENTS\.override\.md/i],
  ['1.0.0', /Fullscreen by default|default TUI mode to fullscreen/i],
  ['1.2.0', /Published configuration schemas|pi\.dev\/schemas/i],
  ['1.11.0', /Decision and image models in models\.json|@ file completion inserts plain paths/i]
]

for (const [version, pattern] of milestoneChecks) {
  const release = releases.find((entry) => entry.version === version)
  const text = release?.sections.flatMap((section) => section.items).join(' ') || ''
  if (!pattern.test(text)) errors.push(`milestone evidence is missing for ${version}`)
}

if (errors.length) {
  console.error('Pi release snapshot check failed:')
  for (const error of errors) console.error(`- ${error}`)
  process.exit(1)
}

console.log(
  `Pi release snapshot check passed: ${releases.length} versions, ` +
  `${releases.at(-1).version} → ${releases[0].version}, verified ${meta.verifiedAt}`
)

function compareVersions(left, right) {
  const parse = (version) => {
    const withoutBuild = version.split('+', 1)[0]
    const dashIndex = withoutBuild.indexOf('-')
    const coreText = dashIndex === -1 ? withoutBuild : withoutBuild.slice(0, dashIndex)
    const preText = dashIndex === -1 ? '' : withoutBuild.slice(dashIndex + 1)
    return {
      core: coreText.split('.').slice(0, 3).map(Number),
      pre: preText ? preText.split('.') : []
    }
  }

  const a = parse(left)
  const b = parse(right)
  for (let index = 0; index < 3; index += 1) {
    if (a.core[index] !== b.core[index]) return a.core[index] - b.core[index]
  }

  if (!a.pre.length && !b.pre.length) return 0
  if (!a.pre.length) return 1
  if (!b.pre.length) return -1

  const length = Math.min(a.pre.length, b.pre.length)
  for (let index = 0; index < length; index += 1) {
    const idA = a.pre[index]
    const idB = b.pre[index]
    if (idA === idB) continue

    const numA = /^\d+$/.test(idA)
    const numB = /^\d+$/.test(idB)
    if (numA && numB) return Number(idA) - Number(idB)
    if (numA) return -1
    if (numB) return 1
    return idA < idB ? -1 : 1
  }

  return a.pre.length - b.pre.length
}

function fail(message) {
  console.error(`Pi release snapshot check failed: ${message}`)
  process.exit(1)
}
