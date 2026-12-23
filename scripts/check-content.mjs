import fs from 'node:fs'
import path from 'node:path'

const projectRoot = process.cwd()
const docsDir = path.join(projectRoot, 'docs')
const publicDir = path.join(docsDir, 'public')
const vitepressDir = path.join(docsDir, '.vitepress')
const configFile = path.join(vitepressDir, 'config.mts')
const navigationFiles = [
  path.join(vitepressDir, 'config', 'navigation.mts'),
  path.join(vitepressDir, 'config', 'navigation.zh-tw.mts')
]

const contentFiles = [
  ...walk(projectRoot, (filePath) =>
    filePath.endsWith('.md') &&
    !filePath.includes(`${path.sep}node_modules${path.sep}`) &&
    !filePath.includes(`${path.sep}.git${path.sep}`) &&
    !filePath.startsWith(publicDir) &&
    !filePath.startsWith(vitepressDir)
  ),
  ...navigationFiles,
  ...(fs.existsSync(configFile) ? [configFile] : [])
]

const errors = {
  references: [],
  privacy: [],
  permissions: [],
  legacyPiMono: [],
  unreferencedAssets: []
}

let checkedReferences = 0

// 1. Local reference checks (Markdown, navigation configs, and VitePress config footer links)
for (const filePath of contentFiles) {
  const source = fs.readFileSync(filePath, 'utf8')
  const mode = navigationFiles.includes(filePath)
    ? 'navigation'
    : filePath === configFile
      ? 'config'
      : 'markdown'
  const references = extractReferences(source, mode)

  for (const reference of references) {
    const target = normalizeTarget(reference.target)
    if (!target || isExternalTarget(target)) continue

    checkedReferences += 1
    const candidates = resolveCandidates(filePath, target)
    if (candidates.some((candidate) => fs.existsSync(candidate))) continue

    const relativeFile = path.relative(projectRoot, filePath)
    errors.references.push(`${relativeFile}:${reference.line} -> ${reference.target}`)
  }
}

// 2. Privacy path leak check across docs/**/*.md, docs/public/recordings/**/*.cast, docs/public/examples/**
const privacyPattern = /\/Users\/zp|zp@MacBook|pi-bluebook-screens/i
const privacyFiles = [
  ...walk(docsDir, (filePath) =>
    filePath.endsWith('.md') &&
    !filePath.startsWith(publicDir) &&
    !filePath.startsWith(vitepressDir)
  ),
  ...walkIfExists(path.join(publicDir, 'recordings'), (filePath) =>
    filePath.endsWith('.cast')
  ),
  ...walkIfExists(path.join(publicDir, 'examples'), () => true),
  ...walkIfExists(path.join(publicDir, 'examples-tw'), () => true)
]

for (const filePath of privacyFiles) {
  const source = fs.readFileSync(filePath, 'utf8')
  const lines = source.split('\n')
  for (const [index, line] of lines.entries()) {
    const match = line.match(privacyPattern)
    if (!match) continue
    const relativeFile = path.relative(projectRoot, filePath)
    errors.privacy.push(`${relativeFile}:${index + 1} -> matched "${match[0]}"`)
  }
}

// 3. World-readable permission check for all files in docs/public/
const publicFiles = walkIfExists(publicDir, () => true)
if (process.platform !== 'win32') {
  for (const filePath of publicFiles) {
    const stat = fs.statSync(filePath)
    if ((stat.mode & 0o004) === 0) {
      const mode = (stat.mode & 0o777).toString(8).padStart(3, '0')
      const relativeFile = path.relative(projectRoot, filePath)
      errors.permissions.push(`${relativeFile} (mode ${mode}, expected world-readable)`)
    }
  }
}

// 4. Legacy pi-mono URL check in active docs (excluding docs/tweets/, docs/translations/, docs/releases/)
const legacyPiMonoPattern = /github\.com\/(?:badlogic|earendil-works)\/pi-mono\b/i
const activeDocDirs = ['guide', 'cases', 'reference', 'plugins'].map((dir) =>
  path.join(docsDir, dir)
)
const activeDocFiles = [
  path.join(projectRoot, 'README.md'),
  path.join(projectRoot, 'README_zh-TW.md'),
  ...activeDocDirs.flatMap((dir) =>
    walkIfExists(dir, (filePath) => filePath.endsWith('.md'))
  )
].filter((filePath) => fs.existsSync(filePath))

for (const filePath of activeDocFiles) {
  const source = fs.readFileSync(filePath, 'utf8')
  const lines = source.split('\n')
  for (const [index, line] of lines.entries()) {
    const match = line.match(legacyPiMonoPattern)
    if (!match) continue
    const relativeFile = path.relative(projectRoot, filePath)
    errors.legacyPiMono.push(`${relativeFile}:${index + 1} -> ${match[0]}`)
  }
}

// 5. Unreferenced asset check in docs/public/images/ and docs/public/recordings/
const referenceCorpusFiles = [
  ...walk(docsDir, (filePath) =>
    !filePath.startsWith(publicDir) &&
    /\.(md|mts|ts|mjs|vue|css|json)$/.test(filePath)
  ),
  ...[
    path.join(projectRoot, 'README.md'),
    path.join(projectRoot, 'README_zh-TW.md')
  ].filter((filePath) => fs.existsSync(filePath))
]

const referenceCorpus = referenceCorpusFiles
  .map((filePath) => fs.readFileSync(filePath, 'utf8'))
  .join('\n')

const trackedAssets = [
  ...walkIfExists(path.join(publicDir, 'images'), (filePath) =>
    !path.basename(filePath).startsWith('.')
  ),
  ...walkIfExists(path.join(publicDir, 'recordings'), (filePath) =>
    !path.basename(filePath).startsWith('.')
  )
]

for (const assetPath of trackedAssets) {
  const webPath = `/${path.relative(publicDir, assetPath).split(path.sep).join('/')}`
  const encodedWebPath = encodeURI(webPath)
  if (referenceCorpus.includes(webPath) || referenceCorpus.includes(encodedWebPath)) continue
  errors.unreferencedAssets.push(webPath)
}

const failureSections = [
  ['unresolved local references', errors.references],
  ['privacy path leaks', errors.privacy],
  ['non-world-readable files under docs/public/', errors.permissions],
  ['legacy pi-mono URLs in active docs', errors.legacyPiMono],
  ['unreferenced assets in docs/public/{images,recordings}/', errors.unreferencedAssets]
].filter(([, items]) => items.length > 0)

if (failureSections.length) {
  console.error('Content check failed:')
  for (const [heading, items] of failureSections) {
    console.error(`\n[${heading}] (${items.length})`)
    for (const item of items) console.error(`- ${item}`)
  }
  process.exit(1)
}

console.log(
  `Content check passed: ${contentFiles.length} source files, ${checkedReferences} local references, ` +
  `${privacyFiles.length} privacy-scanned files, ${publicFiles.length} public files, ` +
  `${activeDocFiles.length} active docs, ${trackedAssets.length} tracked assets`
)

function walk(directory, includeFile) {
  const files = []

  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (
      entry.name === 'node_modules' ||
      entry.name === '.git' ||
      entry.name === 'dist' ||
      entry.name === 'cache'
    ) {
      continue
    }

    const filePath = path.join(directory, entry.name)
    if (entry.isDirectory()) files.push(...walk(filePath, includeFile))
    if (entry.isFile() && includeFile(filePath)) files.push(filePath)
  }

  return files
}

function walkIfExists(directory, includeFile) {
  if (!fs.existsSync(directory)) return []
  return walk(directory, includeFile)
}

function extractReferences(source, mode) {
  const patterns =
    mode === 'navigation'
      ? [/\blink:\s*['"]([^'"]+)['"]/g]
      : mode === 'config'
        ? [/\bhref=["'](\/[^"']+)["']/g]
        : [
            /!?\[[^\]]*\]\((?:<([^>]+)>|([^\s)]+))(?:\s+['"][^'"]*['"])?\)/g,
            /\b(?:href|src)=["']([^"']+)["']/g,
            // Download commands in code fences are part of the reader's workflow.
            /https:\/\/pi\.xiaomovps\.com(\/examples(?:-tw)?\/[^\s`"'<>)]*)/g
          ]

  const references = []
  for (const pattern of patterns) {
    for (const match of source.matchAll(pattern)) {
      const target = match.slice(1).find(Boolean)
      if (!target) continue
      // Shell loops resolve these names at runtime; check their concrete files separately.
      if (target.includes('${')) continue

      references.push({
        target,
        line: source.slice(0, match.index).split('\n').length
      })
    }
  }

  return references
}

function normalizeTarget(rawTarget) {
  const withoutFragment = rawTarget.trim().split('#', 1)[0].split('?', 1)[0]
  if (!withoutFragment) return null

  try {
    return decodeURIComponent(withoutFragment)
  } catch {
    return withoutFragment
  }
}

function isExternalTarget(target) {
  return (
    target.startsWith('//') ||
    target.startsWith('data:') ||
    target.startsWith('mailto:') ||
    target.startsWith('tel:') ||
    /^[a-z][a-z\d+.-]*:/i.test(target)
  )
}

function resolveCandidates(sourceFile, target) {
  if (target.startsWith('/')) {
    const relativeTarget = target.slice(1)
    const publicTarget = path.join(publicDir, relativeTarget)
    const pageTarget = path.join(docsDir, relativeTarget)

    return candidateVariants(pageTarget, publicTarget)
  }

  const relativeTarget = path.resolve(path.dirname(sourceFile), target)
  return candidateVariants(relativeTarget)
}

function candidateVariants(primaryTarget, publicTarget) {
  const candidates = [primaryTarget]
  if (publicTarget) candidates.push(publicTarget)

  for (const target of [...candidates]) {
    if (path.extname(target)) continue
    candidates.push(`${target}.md`, path.join(target, 'index.md'))
  }

  return candidates
}
