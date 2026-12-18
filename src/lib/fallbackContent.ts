import type { Locale } from './i18n'
import type { WorkCard } from '@/components/WorksCarousel'
import type { CharacterCard } from '@/components/CharacterGallery'

export const FALLBACK_FAMILY_LOGO = '/images/xilvans/the-xilvans-family-logo.webp'

export const FALLBACK_CHARACTERS: CharacterCard[] = [
  { name: 'Zevian', image: '/images/xilvans/zevian.webp' },
  { name: 'Nochertis', image: '/images/xilvans/nochertis.webp' },
  { name: 'Jav', image: '/images/xilvans/jav.webp' },
  { name: 'Vaelric', image: '/images/xilvans/vaelric.webp' },
  { name: 'Helbert', image: '/images/xilvans/helbert.webp' },
  { name: 'Victor', image: '/images/xilvans/victor.webp' },
  { name: 'Aevrion', image: '/images/xilvans/aevrion.webp' },
  { name: 'Felix', image: '/images/xilvans/felix.webp' },
  { name: 'Caelum', image: '/images/xilvans/caelum.webp' },
  { name: 'Aurev', image: '/images/xilvans/aurev.webp' },
]

const categoryLabels: Record<string, Record<Locale, string>> = {
  series: { en: 'Series', id: 'Series' },
  film: { en: 'Film', id: 'Film' },
  tutorial: { en: 'Tutorial AI', id: 'Tutorial AI' },
  'short-film': { en: 'Short Film', id: 'Film Pendek' },
  'music-video': { en: 'Music Video', id: 'Music Video' },
}

export const FALLBACK_CATEGORY_IMAGES: Record<string, string> = {
  series: '/images/works/berondong/ep01.jpg',
  film: '/images/works/vesperion.webp',
  tutorial: '/images/works/zombie-tutorial.webp',
  'short-film': '/images/works/the-fading.webp',
  'music-video': '/images/works/mirage.webp',
}

type FallbackWork = {
  category: string
  title?: string
  titleEn?: string
  titleId?: string
  meta?: string
  img: string
  href: string
}

const works: FallbackWork[] = [
  {
    category: 'series',
    title: 'Berondong Sebelah Rumah',
    meta: '5 Episodes',
    img: '/images/works/berondong/ep01.jpg',
    href: 'https://www.tiktok.com/@damiann101/playlist/BerondongSebelahRumah-7692418796472109844',
  },
  {
    category: 'series',
    title: 'My Mafia Ex-Fiancé Came Back to Punish Me',
    img: '/images/works/my-mafia-ex-fiance.webp',
    href: 'https://www.instagram.com/reel/DgCHNIxyhyp/',
  },
  {
    category: 'film',
    title: 'VESPERION: The Unchained',
    img: '/images/works/vesperion.webp',
    href: 'https://www.instagram.com/reel/DfgQlA8S82k/',
  },
  {
    category: 'music-video',
    title: 'MIRAGE',
    img: '/images/works/mirage.webp',
    href: 'https://www.instagram.com/reel/DejefTNSRs7/',
  },
  {
    category: 'short-film',
    title: 'The Fading',
    img: '/images/works/the-fading.webp',
    href: 'https://www.instagram.com/reel/DcfJ7wEyVAA/',
  },
  {
    category: 'tutorial',
    titleEn: 'Zombie Attack → Romantic Memory',
    titleId: 'Zombie Attack → Romantic Memory',
    img: '/images/works/zombie-tutorial.webp',
    href: 'https://www.instagram.com/reel/Dd89pg1SnHS/',
  },
  {
    category: 'tutorial',
    titleEn: 'Celebrity Arrest — Paparazzi Cinematic',
    titleId: 'Celebrity Arrest — Paparazzi Cinematic',
    img: '/images/works/arrest-tutorial.webp',
    href: 'https://www.instagram.com/reel/DgzNHTpyQtJ/',
  },
]

export function getFallbackWorks(locale: Locale): WorkCard[] {
  return works.map(({ category, titleEn, titleId, ...work }) => ({
    ...work,
    title: (locale === 'id' ? titleId || titleEn : titleEn) || work.title || '',
    kicker: categoryLabels[category]?.[locale] ?? category,
  }))
}

export function getFallbackCharacters(): CharacterCard[] {
  return FALLBACK_CHARACTERS
}

export function getWorkCategoryLabel(category: string, locale: Locale): string {
  return categoryLabels[category]?.[locale] ?? category
}
