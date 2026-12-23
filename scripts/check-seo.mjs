import fs from 'node:fs'
import path from 'node:path'

const distDir = path.resolve('docs/.vitepress/dist')
const requiredAssets = [
  'apple-touch-icon.png',
  'brand-mark.svg',
  'favicon-48.png',
  'icon-192.png',
  'icon-512.png',
  'og-image.png',
  'site.webmanifest',
  'sitemap.xml',
  'llms.txt',
  'llms-full.txt'
]

const htmlFiles = []

function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const filePath = path.join(directory, entry.name)
    if (entry.isDirectory() && entry.name !== 'assets') walk(filePath)
    if (entry.isFile() && entry.name.endsWith('.html') && entry.name !== '404.html') {
      htmlFiles.push(filePath)
    }
  }
}

function count(content, fragment) {
  return content.split(fragment).length - 1
}

function fail(message) {
  console.error(`SEO check failed: ${message}`)
  process.exitCode = 1
}

for (const asset of requiredAssets) {
  if (!fs.existsSync(path.join(distDir, asset))) fail(`missing ${asset}`)
}

walk(distDir)

const notFoundHtml = fs.readFileSync(path.join(distDir, '404.html'), 'utf8')
if (
  count(notFoundHtml, 'name="robots"') !== 1 ||
  !notFoundHtml.includes('name="robots" content="noindex, follow"')
) {
  fail('404 page must have one noindex robots directive')
}

for (const filePath of htmlFiles) {
  const html = fs.readFileSync(filePath, 'utf8')
  const relativePath = path.relative(distDir, filePath)
  const normalizedPath = relativePath.replaceAll('\\', '/')
  const requiredFragments = [
    'rel="canonical"',
    'property="og:image"',
    'property="og:locale"',
    'name="twitter:image"',
    'name="twitter:card" content="summary_large_image"',
    'type="application/ld+json"'
  ]

  for (const fragment of requiredFragments) {
    if (count(html, fragment) !== 1) {
      fail(`${normalizedPath} has ${count(html, fragment)} occurrences of ${fragment}`)
    }
  }

  const documentTitle = html.match(/<title>([^<]+)<\/title>/)?.[1]
  const openGraphTitle = html.match(/property="og:title" content="([^"]+)"/)?.[1]
  if (!documentTitle || documentTitle !== openGraphTitle) {
    fail(`${normalizedPath} has inconsistent document and Open Graph titles`)
  }

  const isTW = normalizedPath.startsWith('zh-TW/')
  const expectedLanguage = isTW ? 'zh-Hant-TW' : 'zh-CN'
  const expectedOgLocale = isTW ? 'zh_Hant_TW' : 'zh_CN'
  if (!html.includes(`<html lang="${expectedLanguage}"`)) {
    fail(`${normalizedPath} has the wrong html language`)
  }
  if (!html.includes(`property="og:locale" content="${expectedOgLocale}"`)) {
    fail(`${normalizedPath} has the wrong Open Graph locale`)
  }

  const alternateLinks = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)]
  const alternateLanguages = new Set(alternateLinks.map((match) => match[1]))
  for (const language of ['zh-CN', 'zh-Hant-TW', 'x-default']) {
    if (!alternateLanguages.has(language)) {
      fail(`${normalizedPath} is missing the ${language} alternate`)
    }
  }

  for (const [, language, href] of alternateLinks) {
    if (language === 'x-default') continue
    const targetUrl = new URL(href)
    const cleanPath = decodeURIComponent(targetUrl.pathname)
    const targetFile = cleanPath.endsWith('/')
      ? path.join(distDir, cleanPath, 'index.html')
      : path.join(distDir, `${cleanPath}.html`)
    if (!fs.existsSync(targetFile)) {
      fail(`${normalizedPath} points to missing ${language} alternate ${cleanPath}`)
    }
  }

  const mdAlternateMatch = html.match(/<link rel="alternate" type="text\/markdown" href="([^"]+)">/)
  if (!mdAlternateMatch) {
    fail(`${normalizedPath} is missing text/markdown alternate link`)
  } else {
    const mdTargetUrl = new URL(mdAlternateMatch[1])
    const mdTargetPath = path.join(distDir, decodeURIComponent(mdTargetUrl.pathname))
    if (!fs.existsSync(mdTargetPath)) {
      fail(`${normalizedPath} points to missing markdown alternate ${mdTargetUrl.pathname}`)
    }
  }

  const jsonLdMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)
  if (!jsonLdMatch) continue

  try {
    const data = JSON.parse(jsonLdMatch[1])
    if (normalizedPath === 'index.html' || normalizedPath === 'zh-TW/index.html') {
      if (
        data['@type'] !== 'WebSite' ||
        data.alternateName !== 'PI BLUEBOOK' ||
        data.inLanguage !== expectedLanguage
      ) {
        fail('home page WebSite data is incomplete')
      }
    } else {
      const graphTypes = new Set(data['@graph']?.map((item) => item['@type']))
      const webPage = data['@graph']?.find((item) => item['@type'] === 'WebPage')
      if (
        !graphTypes.has('WebPage') ||
        !graphTypes.has('BreadcrumbList') ||
        webPage?.inLanguage !== expectedLanguage
      ) {
        fail(`${normalizedPath} is missing WebPage or BreadcrumbList data`)
      }
      if (normalizedPath === 'about.html' || normalizedPath === 'zh-TW/about.html') {
        const expectedUrl = `https://pi.xiaomovps.com/${isTW ? 'zh-TW/' : ''}about`
        const expectedAuthorName = isTW ? '小墨同學' : '小墨同学'
        const person = data['@graph']?.find((item) => item['@type'] === 'Person')
        const breadcrumb = data['@graph']?.find((item) => item['@type'] === 'BreadcrumbList')
        if (
          webPage?.url !== expectedUrl ||
          webPage?.mainEntity?.['@id'] !== `${expectedUrl}#person` ||
          person?.['@id'] !== `${expectedUrl}#person` ||
          person?.name !== expectedAuthorName ||
          breadcrumb?.itemListElement?.at(-1)?.item !== expectedUrl ||
          !html.includes(`rel="canonical" href="${expectedUrl}"`) ||
          !html.includes(`property="og:type" content="profile"`)
        ) {
          fail(`${normalizedPath} has incomplete author profile SEO data`)
        }
      }
    }
  } catch (error) {
    fail(`${normalizedPath} has invalid JSON-LD: ${error.message}`)
  }
}

const sitemap = fs.readFileSync(path.join(distDir, 'sitemap.xml'), 'utf8')
const sitemapUrlCount = count(sitemap, '<url>')
if (sitemapUrlCount !== htmlFiles.length) {
  fail(`sitemap has ${sitemapUrlCount} URLs for ${htmlFiles.length} indexable pages`)
}

if (!process.exitCode) {
  console.log(`SEO check passed: ${htmlFiles.length} indexable pages`)
}
