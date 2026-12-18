import { cache } from 'react'
import { cookies } from 'next/headers'
import type { Metadata } from 'next'
import type { Locale } from '@/lib/i18n'
import { getCmsContent } from '@/lib/cms'
import LandingPage from '@/components/LandingPage'

const getCms = cache(getCmsContent)

const fallbackTitle = 'Ikymian Studios — AI Filmmaker & Content Creator'

export async function generateMetadata(): Promise<Metadata> {
  const cookieStore = await cookies()
  const locale: Locale = cookieStore.get('lang')?.value === 'id' ? 'id' : 'en'
  const cms = await getCms(locale)
  const seo = cms.home?.seo

  const title = seo?.metaTitle || fallbackTitle
  const description =
    seo?.metaDescription ||
    (locale === 'id'
      ? 'Portfolio Ikymian Studios — series, film, music video, dan tutorial dengan pendekatan kreatif berbasis AI.'
      : 'Portfolio of Ikymian Studios — series, film, music video, and tutorial with an AI-driven creative approach.')
  const ogImage = seo?.ogImage

  return {
    title,
    description,
    alternates: { canonical: 'https://ikymianstudios.si/' },
    openGraph: {
      title,
      description,
      type: 'website',
      url: 'https://ikymianstudios.si/',
      ...(ogImage?.url
        ? {
            images: [{ url: ogImage.url, alt: ogImage.alt || title }],
          }
        : {}),
    },
  }
}

export default async function HomePage() {
  const cookieStore = await cookies()
  const locale: Locale = cookieStore.get('lang')?.value === 'id' ? 'id' : 'en'

  const [cmsEn, cmsId] = await Promise.all([getCms('en'), getCms('id')])

  return <LandingPage initialLocale={locale} cmsEn={cmsEn} cmsId={cmsId} />
}
