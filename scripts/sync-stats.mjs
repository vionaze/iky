#!/usr/bin/env node
/**
 * Best-effort stats sync using free, unofficial sources.
 *
 * - YouTube: public Innertube "videos" tab (sums view counts of long-form uploads)
 *   plus a free subscriber counter endpoint.
 * - TikTok: public profile page markup (followers, likes, video count).
 * - Instagram: public web profile API, with a server-rendered profile-page
 *   fallback for metrics that are visible to crawlers.
 *
 * Coverage is intentionally partial: total views only sums platforms that
 * expose view counts. This is not an official API and may break without notice.
 *
 * Usage:
 *   ADMIN_EMAIL=... ADMIN_PASSWORD=... node scripts/sync-stats.mjs
 *   DRY_RUN=1 ADMIN_EMAIL=... ADMIN_PASSWORD=... node scripts/sync-stats.mjs
 *   SYNC_TOTAL_VIEWS=1 ADMIN_EMAIL=... ADMIN_PASSWORD=... node scripts/sync-stats.mjs
 */
const BASE = process.env.BASE_URL || 'http://localhost:3000'
const EMAIL = process.env.ADMIN_EMAIL
const PASSWORD = process.env.ADMIN_PASSWORD
const YT_CHANNEL_ID = process.env.YT_CHANNEL_ID || 'UCnrT9YuYWe2kgxAHDNjZ7Ag'
const TIKTOK_USER = process.env.TIKTOK_USER || 'caisarttfelix'
const IG_USER = process.env.IG_USER || 'ikymianvt'
const WEB_KEY = 'AIzaSyAO_FJ2SlqU8Q4STEHLGCilw_Y9_11qcW8'
const UA_DESKTOP =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
const UA_MOBILE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
const UA_GOOGLEBOT = 'Googlebot/2.1 (+http://www.google.com/bot.html)'

if (!EMAIL || !PASSWORD) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD')
  process.exit(1)
}

let token = ''

async function api(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `JWT ${token}` } : {}),
      ...(options.headers || {}),
    },
  })
  const text = await res.text()
  const data = text ? JSON.parse(text) : null
  if (!res.ok) throw new Error(`${path} -> ${res.status} ${text.slice(0, 300)}`)
  return data
}

async function login() {
  const res = await fetch(`${BASE}/api/users/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  })
  if (!res.ok) throw new Error(`login failed: ${await res.text()}`)
  token = (await res.json()).token
}

function parseCount(value) {
  if (!value) return null
  const normalized = value.replace(/,/g, '').trim()
  const match = normalized.match(/([\d.]+)\s*([KMB])?/i)
  if (!match) return null
  const number = Number.parseFloat(match[1])
  if (!Number.isFinite(number)) return null
  const suffix = (match[2] || '').toUpperCase()
  const factor = suffix === 'K' ? 1e3 : suffix === 'M' ? 1e6 : suffix === 'B' ? 1e9 : 1
  return Math.round(number * factor)
}

async function innertube(body) {
  const res = await fetch(
    `https://www.youtube.com/youtubei/v1/browse?key=${WEB_KEY}&prettyPrint=false`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'User-Agent': UA_DESKTOP },
      body: JSON.stringify({
        context: {
          client: { clientName: 'WEB', clientVersion: '2.20240101.00.00', hl: 'en', gl: 'US' },
        },
        ...body,
      }),
    },
  )
  if (!res.ok) throw new Error(`innertube ${res.status}`)
  return res.json()
}

function collectViewCounts(raw) {
  const counts = []
  for (const match of raw.matchAll(/"([\d.,]+\s*[KMB]?)\s+views"/gi)) {
    const value = parseCount(match[1])
    if (value !== null) counts.push(value)
  }
  return counts
}

function findContinuation(payload) {
  let found = null
  const walk = (node) => {
    if (!node || found) return
    if (Array.isArray(node)) return node.forEach(walk)
    if (typeof node !== 'object') return
    if (typeof node.continuationCommand?.token === 'string') {
      found = node.continuationCommand.token
      return
    }
    Object.values(node).forEach(walk)
  }
  walk(payload)
  return found
}

async function syncYouTube() {
  const first = await innertube({ browseId: YT_CHANNEL_ID, params: 'EgZ2aWRlb3M=' })
  const pages = [JSON.stringify(first)]
  let continuation = findContinuation(first)
  let page = 1

  while (continuation && page < 8) {
    const next = await innertube({ continuation })
    pages.push(JSON.stringify(next))
    continuation = findContinuation(next)
    page += 1
  }

  const views = pages.flatMap(collectViewCounts)
  // Each video can expose its view count more than once (label + accessibility).
  // Keep the larger half as a conservative estimate of unique videos.
  const uniqueEstimate = Math.ceil(views.length / 2)
  const sorted = [...views].sort((a, b) => b - a).slice(0, uniqueEstimate)
  const totalViews = sorted.reduce((sum, value) => sum + value, 0)

  let subscribers = null
  try {
    const res = await fetch(
      `https://api.socialcounts.org/youtube-live-subscriber-count/${YT_CHANNEL_ID}`,
      { headers: { 'User-Agent': UA_DESKTOP } },
    )
    if (res.ok) {
      const data = await res.json()
      subscribers = data?.counters?.estimation?.subscriberCount ?? null
    }
  } catch {
    /* optional */
  }

  return { totalViews, subscribers, pages: pages.length, viewEntries: views.length, videos: uniqueEstimate }
}

async function syncTikTok() {
  const res = await fetch(`https://www.tiktok.com/@${TIKTOK_USER}`, {
    headers: { 'User-Agent': UA_MOBILE, 'Accept-Language': 'en-US,en;q=0.9' },
  })
  if (!res.ok) throw new Error(`tiktok ${res.status}`)
  const html = await res.text()

  const pick = (key) => {
    const match = html.match(new RegExp(`"${key}":(\\d+)`))
    return match ? Number(match[1]) : null
  }

  return {
    followers: pick('followerCount'),
    likes: pick('heartCount'),
    videos: pick('videoCount'),
  }
}

async function syncInstagram() {
  // The public web-profile API is often login-gated. Try it first, then fall
  // back to the server-rendered profile page, which crawlers can still read.
  let apiError = null
  try {
    const res = await fetch(
      `https://i.instagram.com/api/v1/users/web_profile_info/?username=${IG_USER}`,
      {
        headers: {
          'User-Agent': UA_DESKTOP,
          'x-ig-app-id': '936619743392459',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      },
    )
    if (!res.ok) throw new Error(`instagram ${res.status}`)
    const data = await res.json()
    const user = data?.data?.user
    if (!user) throw new Error('instagram: empty payload')
    return {
      followers: user.edge_followed_by?.count ?? null,
      posts: user.edge_owner_to_timeline_media?.count ?? null,
    }
  } catch (error) {
    apiError = error
  }

  const res = await fetch(`https://www.instagram.com/${IG_USER}/`, {
    headers: { 'User-Agent': UA_GOOGLEBOT, 'Accept-Language': 'en-US,en;q=0.9' },
  })
  if (!res.ok) {
    throw new Error(`instagram profile ${res.status} (api: ${apiError?.message || 'failed'})`)
  }
  const html = await res.text()
  const description =
    metaContent(html, 'name', 'description') || metaContent(html, 'property', 'og:description')
  if (!description) throw new Error('instagram: profile metadata not found')
  const followers = parseCount(description.match(/([\d.,]+\s*[KMB]?)\s+Followers/i)?.[1])
  const posts = parseCount(description.match(/([\d.,]+\s*[KMB]?)\s+Posts/i)?.[1])
  if (followers === null) throw new Error('instagram: follower count not found')
  return { followers, posts }
}

function metaContent(html, attr, value) {
  for (const tag of html.match(/<meta\b[^>]*>/gi) || []) {
    if (!new RegExp(`\\b${attr}=["']${value}["']`, 'i').test(tag)) continue
    const content = tag.match(/\bcontent=["']([\s\S]*?)["']/i)
    if (content) {
      return content[1]
        .replace(/&quot;/g, '"')
        .replace(/&#x27;|&#39;/g, "'")
        .replace(/&amp;/g, '&')
    }
  }
  return null
}

async function main() {
  await login()

  const now = new Date().toISOString()
  const current = await api('/api/globals/stats?depth=0')
  const platforms = Array.isArray(current.platforms)
    ? current.platforms.map((platform) => ({ ...platform }))
    : []
  let totalViews = 0
  let viewCoverage = []
  let freshData = false

  const yt = await syncYouTube().catch((error) => {
    console.error('youtube failed:', error.message)
    return null
  })
  if (yt) {
    const update = {
      name: 'YouTube',
      url: `https://www.youtube.com/channel/${YT_CHANNEL_ID}`,
      metricsUpdatedAt: now,
      source: `unofficial: innertube videos, ${yt.videos} long-form videos / ${yt.pages} pages`,
    }
    if (typeof yt.subscribers === 'number') update.followers = yt.subscribers
    upsertPlatform(platforms, update)
    totalViews += yt.totalViews
    viewCoverage.push(`YouTube long-form (${yt.videos} videos)`)
    freshData = true
  }

  const tt = await syncTikTok().catch((error) => {
    console.error('tiktok failed:', error.message)
    return null
  })
  if (tt) {
    const update = {
      name: 'TikTok',
      url: `https://www.tiktok.com/@${TIKTOK_USER}`,
      metricsUpdatedAt: now,
      source: `unofficial: profile page (${tt.videos ?? '?'} videos, ${tt.likes ?? '?'} likes)`,
    }
    if (typeof tt.followers === 'number') update.followers = tt.followers
    upsertPlatform(platforms, update)
    freshData = true
  }

  const ig = await syncInstagram().catch((error) => {
    console.error('instagram skipped:', error.message)
    return null
  })
  if (ig) {
    upsertPlatform(platforms, {
      name: 'Instagram',
      url: `https://instagram.com/${IG_USER}`,
      followers: ig.followers,
      metricsUpdatedAt: now,
      source: `unofficial: public profile (${ig.posts ?? '?'} posts)`,
    })
    freshData = true
  }

  if (!freshData) {
    console.error('No fresh platform data; leaving stats unchanged.')
    process.exitCode = 1
    return
  }

  const doc = {
    ...current,
    metricsUpdatedAt: freshData ? now : current.metricsUpdatedAt,
    totalViews:
      process.env.SYNC_TOTAL_VIEWS === '1'
        ? totalViews > 0
          ? totalViews
          : current.totalViews
        : current.totalViews,
    platforms,
  }
  delete doc.id
  delete doc.updatedAt
  delete doc.createdAt
  delete doc.globalType

  console.log('Sync result')
  console.log('  totalViews:', totalViews || 'n/a', `(${viewCoverage.join(' + ') || 'no coverage'})`)
  console.log('  platforms:', platforms.map((p) => `${p.name}:${p.followers ?? '?'}`).join(', '))

  if (process.env.DRY_RUN === '1') {
    console.log('  DRY_RUN=1: not written to CMS.')
    return
  }

  await api('/api/globals/stats', { method: 'POST', body: JSON.stringify(doc) })
  console.log('Sync complete')
}

function upsertPlatform(platforms, update) {
  const index = platforms.findIndex((platform) => platform.name === update.name)
  if (index === -1) {
    platforms.push(update)
  } else {
    platforms[index] = { ...platforms[index], ...update, name: update.name }
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
