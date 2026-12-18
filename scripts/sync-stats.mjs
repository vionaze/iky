#!/usr/bin/env node
/**
 * Best-effort stats sync using free, unofficial public sources.
 *
 * - YouTube: socialcounts channel aggregate (subscribers, account-wide views,
 *   video count). This replaces the old "sum every video" heuristic, which
 *   double-counted videos and produced an inflated views number.
 * - TikTok: public profile statsV2 (followers, likes, video count).
 * - Instagram: crawler-visible public profile JSON (exact follower count).
 * - X: public profile HTML (follower count).
 * - Threads: crawler-visible public profile JSON (follower count).
 *
 * Followers are summed across every platform in the Stats global. Account-wide
 * view totals are only published publicly by YouTube; TikTok, Instagram, X and
 * Threads only expose per-post view counts. The combined Total views and its
 * Views source label are therefore managed manually in the CMS (e.g. an
 * Instagram + TikTok total from the owner's analytics); this sync never
 * overwrites `totalViews` or `viewsSource`. The per-platform `views` cells are
 * only used as an automatic fallback when `totalViews` is empty.
 *
 * Usage:
 *   ADMIN_EMAIL=... ADMIN_PASSWORD=... node scripts/sync-stats.mjs
 *   DRY_RUN=1 ADMIN_EMAIL=... ADMIN_PASSWORD=... node scripts/sync-stats.mjs
 */
const BASE = process.env.BASE_URL || 'http://localhost:3000'
const EMAIL = process.env.ADMIN_EMAIL
const PASSWORD = process.env.ADMIN_PASSWORD
const YT_CHANNEL_ID = process.env.YT_CHANNEL_ID || 'UCnrT9YuYWe2kgxAHDNjZ7Ag'
const TIKTOK_USER = process.env.TIKTOK_USER || 'caisarttfelix'
const IG_USER = process.env.IG_USER || 'ikymianvt'
const X_USER = process.env.X_USER || 'ikymianstudios'
const THREADS_USER = process.env.THREADS_USER || 'ikymian_series'
const UA_DESKTOP =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const UA_MOBILE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
const UA_GOOGLEBOT = 'Googlebot/2.1 (+http://www.google.com/bot.html)'

if (!EMAIL || !PASSWORD) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD')
  process.exit(1)
}

let token = ''

async function request(url, options = {}, timeoutMs = 30000) {
  return fetch(url, { ...options, signal: AbortSignal.timeout(timeoutMs) })
}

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

function toNumber(value) {
  const number = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(number) ? Math.round(number) : null
}

function parseCount(value) {
  if (!value) return null
  const normalized = value.replace(/\u00a0/g, ' ').replace(/,/g, '').trim()
  const match = normalized.match(/([\d.]+)\s*([KMB])?/i)
  if (!match) return null
  const number = Number.parseFloat(match[1])
  if (!Number.isFinite(number)) return null
  const suffix = (match[2] || '').toUpperCase()
  const factor = suffix === 'K' ? 1e3 : suffix === 'M' ? 1e6 : suffix === 'B' ? 1e9 : 1
  return Math.round(number * factor)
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

async function getText(url, headers) {
  const res = await request(url, { headers })
  if (!res.ok) throw new Error(`${res.status} ${url}`)
  return res.text()
}

function hasTikTokProfileStats(html) {
  const v2 = [...html.matchAll(/"statsV2":\{([^}]*)\}/g)].some((match) =>
    /"followerCount":"\d+"/.test(match[1]),
  )
  const v1 = [...html.matchAll(/"stats":\{([^}]*)\}/g)].some((match) =>
    /"followerCount":\d+/.test(match[1]),
  )
  return v2 || v1
}

async function syncYouTube() {
  const res = await request(
    `https://api.socialcounts.org/youtube-live-subscriber-count/${YT_CHANNEL_ID}`,
    { headers: { 'User-Agent': UA_DESKTOP, Accept: 'application/json' } },
  )
  if (!res.ok) throw new Error(`socialcounts ${res.status}`)
  const data = await res.json()
  const counts = data?.counters?.api || data?.api
  if (!counts) throw new Error('socialcounts: empty payload')
  return {
    followers: toNumber(counts.subscriberCount),
    views: toNumber(counts.viewCount),
    videos: toNumber(counts.videoCount),
  }
}

async function syncTikTok() {
  // TikTok intermittently serves a tiny empty shell to desktop crawlers; the
  // mobile profile page keeps the embedded stats payload. Try both in order.
  let html = ''
  let lastError = null
  for (const [userAgent, url] of [
    [UA_MOBILE, `https://www.tiktok.com/@${TIKTOK_USER}`],
    [UA_DESKTOP, `https://www.tiktok.com/@${TIKTOK_USER}`],
    [UA_MOBILE, `https://www.tiktok.com/@${TIKTOK_USER}?lang=en`],
  ]) {
    try {
      html = await getText(url, {
        'User-Agent': userAgent,
        'Accept-Language': 'en-US,en;q=0.9',
      })
    } catch (error) {
      lastError = error
      continue
    }
    if (hasTikTokProfileStats(html)) break
    lastError = new Error('tiktok: profile stats not found')
    await new Promise((resolve) => setTimeout(resolve, 800))
  }
  const statsV2 = [...html.matchAll(/"statsV2":\{([^}]*)\}/g)]
    .map((match) => match[1])
    .find((block) => /"followerCount":"\d+"/.test(block))
  const stats = [...html.matchAll(/"stats":\{([^}]*)\}/g)]
    .map((match) => match[1])
    .find((block) => /"followerCount":\d+/.test(block))
  const block = statsV2 || stats
  if (!block) throw lastError || new Error('tiktok: profile stats not found')
  const pick = (key) => {
    const match = block.match(new RegExp(`"${key}":"?(\\d+)"?`))
    return match ? Number(match[1]) : null
  }
  const followers = pick('followerCount')
  if (followers === null) throw new Error('tiktok: follower count not found')
  return {
    followers,
    likes: pick('heartCount'),
    videos: pick('videoCount'),
  }
}

async function syncInstagram() {
  const html = await getText(`https://www.instagram.com/${IG_USER}/`, {
    'User-Agent': UA_GOOGLEBOT,
    'Accept-Language': 'en-US,en;q=0.9',
  })
  const description =
    metaContent(html, 'name', 'description') || metaContent(html, 'property', 'og:description')
  const exact = html.match(/"follower_count":(\d+)/)?.[1]
  const followers = exact ? Number(exact) : parseCount(description?.match(/([\d.,]+\s*[KMB]?)\s+Followers/i)?.[1])
  const posts = parseCount(description?.match(/([\d.,]+\s*[KMB]?)\s+Posts/i)?.[1])
  if (followers === null) throw new Error('instagram: follower count not found')
  return { followers, posts }
}

async function syncX() {
  const html = await getText(`https://x.com/${X_USER}`, {
    'User-Agent': UA_DESKTOP,
    'Accept-Language': 'en-US,en;q=0.9',
  })
  const rendered = html.match(
    new RegExp(`href="/${X_USER}/verified_followers"[^>]*>[\\s\\S]{0,800}?<span[^>]*>([\\d.,]+)</span>`, 'i'),
  )?.[1]
  const escaped = html.match(/\\"relationship_counts\\":\{\\"followers\\":(\d+)/)?.[1]
  const followers = rendered ? parseCount(rendered) : escaped ? Number(escaped) : null
  if (followers === null) throw new Error('x: follower count not found')
  return { followers }
}

async function syncThreads() {
  const html = await getText(`https://www.threads.com/@${THREADS_USER}`, {
    'User-Agent': UA_GOOGLEBOT,
    'Accept-Language': 'en-US,en;q=0.9',
  })
  const description = metaContent(html, 'property', 'og:description') || metaContent(html, 'name', 'description')
  const exact = html.match(/"follower_count":(\d+)/)?.[1]
  const followers = exact ? Number(exact) : parseCount(description?.match(/•\s*([\d.,]+\s*[KMB]?)\s+Followers/i)?.[1])
  const threads = toNumber(description?.match(/•\s*(\d+)\s+Threads/i)?.[1])
  if (followers === null) throw new Error('threads: follower count not found')
  return { followers, threads }
}

async function main() {
  await login()

  const now = new Date().toISOString()
  const current = await api('/api/globals/stats?depth=0')
  const platforms = Array.isArray(current.platforms)
    ? current.platforms.map((platform) => ({ ...platform }))
    : []
  let freshData = false

  const [yt, tt, ig, x, threads] = await Promise.all([
    syncYouTube().catch((error) => {
      console.error('youtube failed:', error.message)
      return null
    }),
    syncTikTok().catch((error) => {
      console.error('tiktok failed:', error.message)
      return null
    }),
    syncInstagram().catch((error) => {
      console.error('instagram failed:', error.message)
      return null
    }),
    syncX().catch((error) => {
      console.error('x failed:', error.message)
      return null
    }),
    syncThreads().catch((error) => {
      console.error('threads failed:', error.message)
      return null
    }),
  ])

  if (yt) {
    const update = {
      name: 'YouTube',
      url: `https://www.youtube.com/channel/${YT_CHANNEL_ID}`,
      metricsUpdatedAt: now,
      source: `unofficial: socialcounts channel aggregate (${yt.videos ?? '?'} videos)`,
    }
    if (typeof yt.followers === 'number') update.followers = yt.followers
    if (typeof yt.views === 'number') update.views = yt.views
    upsertPlatform(platforms, update)
    freshData = true
  }

  if (tt) {
    const update = {
      name: 'TikTok',
      url: `https://www.tiktok.com/@${TIKTOK_USER}`,
      metricsUpdatedAt: now,
      source: `unofficial: profile statsV2 (${tt.videos ?? '?'} videos, ${tt.likes ?? '?'} likes)`,
    }
    if (typeof tt.followers === 'number') update.followers = tt.followers
    upsertPlatform(platforms, update)
    freshData = true
  }

  if (ig) {
    const update = {
      name: 'Instagram',
      url: `https://instagram.com/${IG_USER}`,
      metricsUpdatedAt: now,
      source: `unofficial: public profile JSON (${ig.posts ?? '?'} posts)`,
    }
    if (typeof ig.followers === 'number') update.followers = ig.followers
    upsertPlatform(platforms, update)
    freshData = true
  }

  if (x) {
    const update = {
      name: 'X',
      url: `https://x.com/${X_USER}`,
      metricsUpdatedAt: now,
      source: 'unofficial: public profile page',
    }
    if (typeof x.followers === 'number') update.followers = x.followers
    upsertPlatform(platforms, update)
    freshData = true
  }

  if (threads) {
    const update = {
      name: 'Threads',
      url: `https://www.threads.com/@${THREADS_USER}`,
      metricsUpdatedAt: now,
      source: `unofficial: public profile${threads.threads === 0 ? ' (0 threads)' : ''}`,
    }
    if (typeof threads.followers === 'number') update.followers = threads.followers
    upsertPlatform(platforms, update)
    freshData = true
  }

  if (!freshData) {
    console.error('No fresh platform data; leaving stats unchanged.')
    process.exitCode = 1
    return
  }

  const autoViews = platforms.reduce(
    (sum, platform) => sum + (typeof platform.views === 'number' ? platform.views : 0),
    0,
  )
  const autoFollowers = platforms.reduce(
    (sum, platform) => sum + (typeof platform.followers === 'number' ? platform.followers : 0),
    0,
  )
  const missingViews = platforms
    .filter((platform) => typeof platform.views !== 'number')
    .map((platform) => platform.name)

  // Manual aggregate fields (totalViews + viewsSource) are owned by the CMS
  // editor. Preserve them exactly as they are; only per-platform metrics and
  // the update timestamp are refreshed here.
  const doc = {
    ...current,
    metricsUpdatedAt: now,
    platforms,
  }
  delete doc.id
  delete doc.updatedAt
  delete doc.createdAt
  delete doc.globalType

  console.log('Sync result')
  console.log(
    '  manual totalViews:',
    typeof current.totalViews === 'number' ? current.totalViews : 'not set',
    current.viewsSource ? `(source: ${current.viewsSource})` : '',
  )
  console.log('  auto platform views:', autoViews, '(fallback only)')
  console.log('  followers:', autoFollowers)
  console.log(
    '  platforms:',
    platforms
      .map(
        (p) =>
          `${p.name}:${p.followers ?? '?'} followers${typeof p.views === 'number' ? `, ${p.views} views` : ''}`,
      )
      .join(' | '),
  )
  if (missingViews.length) {
    console.log(
      `  note: no public account-wide views for ${missingViews.join(', ')}; fill their Views in CMS or use manual Total views.`,
    )
  }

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
