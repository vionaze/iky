import { getPayload } from 'payload'
import config from '@payload-config'
import type { Locale } from './i18n'

type AnyRecord = Record<string, any>

export type CmsContent = {
  header?: AnyRecord
  home?: AnyRecord
  footer?: AnyRecord
  stats?: AnyRecord
  portfolios?: AnyRecord[]
}

/**
 * Reads published content for the active locale.
 * Returns an empty object when the database is unavailable so the page can
 * fall back to the dictionary defaults.
 */
export async function getCmsContent(locale: Locale): Promise<CmsContent> {
  try {
    const payload = await getPayload({ config })
    const [header, home, footer, stats, portfolioResult] = await Promise.all([
      payload.findGlobal({ slug: 'header', locale, depth: 0 }),
      payload.findGlobal({ slug: 'home', locale, depth: 1 }),
      payload.findGlobal({ slug: 'footer', locale, depth: 0 }),
      payload.findGlobal({ slug: 'stats', locale, depth: 0 }),
      payload.find({
        collection: 'projects',
        where: { _status: { equals: 'published' } },
        limit: 50,
        depth: 1,
        locale,
        sort: 'order',
      }),
    ])

    return {
      header,
      home,
      footer,
      stats,
      portfolios: portfolioResult.docs,
    }
  } catch (error) {
    console.error('[cms] unable to read content', error)
    return {}
  }
}
