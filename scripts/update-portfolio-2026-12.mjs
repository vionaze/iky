#!/usr/bin/env node
/**
 * Sync the December 2026 portfolio update into Payload.
 *
 * - uploads/reuses the new work posters and The Xilvans Family character art
 * - fills the Projects collection with the current portfolio works
 * - replaces the About visual with the family logo and fills the Characters section
 * - stores CapCut/AKOOL partner logos in Media and updates Home partners + SEO fields
 * - adds the Characters anchor to the header navigation (EN + ID)
 *
 * Usage:
 *   ADMIN_EMAIL=admin@ikymianstudios.si ADMIN_PASSWORD='...' \
 *   BASE_URL=http://localhost:3000 node scripts/update-portfolio-2026-12.mjs
 */
import { readFile } from 'node:fs/promises'

const BASE = process.env.BASE_URL || 'http://localhost:3000'
const EMAIL = process.env.ADMIN_EMAIL || 'admin@ikymianstudios.si'
const PASSWORD = process.env.ADMIN_PASSWORD || 'Ikymian!2026#Studio'
const FAMILY_LINK = 'https://www.instagram.com/ikymianvt/'
const SEO_TITLE = 'Ikymian Studios — AI Filmmaker & Content Creator'
const SEO_DESCRIPTION = {
  en: 'Portfolio of Ikymian Studios — series, film, music video, and tutorial with an AI-driven creative approach.',
  id: 'Portfolio Ikymian Studios — series, film, music video, dan tutorial dengan pendekatan kreatif berbasis AI.',
}

const mimeFor = (filename) =>
  ({
    '.webp': 'image/webp',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.svg': 'image/svg+xml',
  })[filename.slice(filename.lastIndexOf('.')).toLowerCase()] || 'application/octet-stream'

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
  if (!res.ok) {
    throw new Error(`${options.method || 'GET'} ${path} -> ${res.status}: ${text.slice(0, 500)}`)
  }
  return data
}

async function login() {
  const res = await fetch(`${BASE}/api/users/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  })
  if (!res.ok) throw new Error(`login failed: ${await res.text()}`)
  const data = await res.json()
  token = data.token
}

async function findMedia(title) {
  const params = new URLSearchParams({ limit: '1', depth: '0' })
  params.set('where[title][equals]', title)
  const result = await api(`/api/media?${params.toString()}`)
  return result.docs?.[0] ?? null
}

async function uploadMedia({ title, file, filename, altEn, altId }) {
  const bytes = await readFile(file)
  const form = new FormData()
  form.append(
    '_payload',
    JSON.stringify({ title, sourceType: 'upload', mediaType: 'image' }),
  )
  form.append('file', new Blob([bytes], { type: mimeFor(filename) }), filename)

  const res = await fetch(`${BASE}/api/media`, {
    method: 'POST',
    headers: { Authorization: `JWT ${token}` },
    body: form,
  })
  const data = await res.json()
  if (!res.ok) throw new Error(`media upload failed (${title}): ${JSON.stringify(data)}`)
  return data.doc
}

async function ensureMedia(spec) {
  let doc = spec.lookupTitle ? await findMedia(spec.lookupTitle) : await findMedia(spec.title)
  if (!doc) {
    doc = await uploadMedia(spec)
    console.log(`uploaded media: ${spec.title}`)
  } else {
    console.log(`media exists: ${doc.title}`)
  }

  if (spec.altEn) {
    await api(`/api/media/${doc.id}?locale=en`, {
      method: 'PATCH',
      body: JSON.stringify({ alt: spec.altEn }),
    })
  }
  if (spec.altId) {
    await api(`/api/media/${doc.id}?locale=id`, {
      method: 'PATCH',
      body: JSON.stringify({ alt: spec.altId }),
    })
  }

  return doc.id
}

async function findProject(slug) {
  const params = new URLSearchParams({ limit: '1', depth: '0' })
  params.set('where[slug][equals]', slug)
  const result = await api(`/api/projects?${params.toString()}`)
  return result.docs?.[0] ?? null
}

async function upsertProject(work, mediaId) {
  const existing = await findProject(work.slug)
  const base = {
    category: work.category,
    link: work.link,
    media: [mediaId],
    order: work.order,
    tools: (work.tools || []).map((name) => ({ name })),
    featured: Boolean(work.featured),
    _status: 'published',
  }

  let id = existing?.id
  if (id) {
    await api(`/api/projects/${id}?locale=en`, {
      method: 'PATCH',
      body: JSON.stringify({
        ...base,
        title: work.title.en,
        context: work.context.en,
        linkLabel: work.linkLabel.en,
      }),
    })
  } else {
    const created = await api('/api/projects?locale=en', {
      method: 'POST',
      body: JSON.stringify({
        ...base,
        slug: work.slug,
        title: work.title.en,
        context: work.context.en,
        linkLabel: work.linkLabel.en,
      }),
    })
    id = created.doc.id
    console.log(`created project: ${work.slug}`)
  }

  await api(`/api/projects/${id}?locale=id`, {
    method: 'PATCH',
    body: JSON.stringify({
      title: work.title.id,
      context: work.context.id,
      linkLabel: work.linkLabel.id,
    }),
  })

  return id
}

function documentForUpdate(doc, data) {
  const next = { ...doc, ...data }
  delete next.id
  delete next.updatedAt
  delete next.createdAt
  delete next.globalType
  return next
}

async function updateGlobal(slug, data, locale = 'en') {
  const current = await api(`/api/globals/${slug}?locale=${locale}&depth=0`)
  const next = documentForUpdate(current, data)
  await api(`/api/globals/${slug}?locale=${locale}`, {
    method: 'POST',
    body: JSON.stringify(next),
  })
}

const characters = [
  { name: 'Zevian', file: 'public/images/xilvans/zevian.webp' },
  { name: 'Nochertis', file: 'public/images/xilvans/nochertis.webp' },
  { name: 'Jav', file: 'public/images/xilvans/jav.webp' },
  { name: 'Vaelric', file: 'public/images/xilvans/vaelric.webp' },
  { name: 'Helbert', file: 'public/images/xilvans/helbert.webp' },
  { name: 'Victor', file: 'public/images/xilvans/victor.webp' },
  { name: 'Aevrion', file: 'public/images/xilvans/aevrion.webp' },
  { name: 'Felix', file: 'public/images/xilvans/felix.webp' },
  { name: 'Caelum', file: 'public/images/xilvans/caelum.webp' },
  { name: 'Aurev', file: 'public/images/xilvans/aurev.webp' },
]

const works = [
  {
    slug: 'berondong-sebelah-rumah',
    category: 'series',
    order: 1,
    link: 'https://www.tiktok.com/@damiann101/playlist/BerondongSebelahRumah-7692418796472109844',
    media: { lookupTitle: 'Berondong key art' },
    tools: ['CapCut', 'Seedance 2.5'],
    title: { en: 'Berondong Sebelah Rumah', id: 'Berondong Sebelah Rumah' },
    context: {
      en: 'A five-episode AI micro-drama. Elian and Aurelia, two worlds meeting in one house. Made with CapCut and Seedance 2.5.',
      id: 'AI micro-drama lima episode. Elian dan Aurelia, dua dunia yang bertemu di satu rumah. Dibuat dengan CapCut dan Seedance 2.5.',
    },
    linkLabel: { en: 'Watch the series', id: 'Tonton series' },
  },
  {
    slug: 'my-mafia-ex-fiance',
    category: 'series',
    order: 2,
    link: 'https://www.instagram.com/reel/DgCHNIxyhyp/',
    media: {
      title: 'My Mafia Ex-Fiancé poster',
      file: 'public/images/works/my-mafia-ex-fiance.webp',
      filename: 'my-mafia-ex-fiance.webp',
      altEn: 'Poster for My Mafia Ex-Fiancé Came Back to Punish Me',
      altId: 'Poster My Mafia Ex-Fiancé Came Back to Punish Me',
    },
    tools: ['OpenArt AI'],
    title: {
      en: 'My Mafia Ex-Fiancé Came Back to Punish Me',
      id: 'My Mafia Ex-Fiancé Came Back to Punish Me',
    },
    context: {
      en: 'Five years after losing everything, Angelin returns under a new identity — engaged to her ex-fiancé’s greatest enemy. A dark romance of revenge, betrayal, and hidden secrets.',
      id: 'Lima tahun setelah kehilangan segalanya, Angelin kembali dengan identitas baru — bertunangan dengan musuh terbesar mantan tunangannya. Romansa gelap tentang balas dendam, pengkhianatan, dan rahasia yang tersembunyi.',
    },
    linkLabel: { en: 'Watch on Instagram', id: 'Tonton di Instagram' },
  },
  {
    slug: 'vesperion-the-unchained',
    category: 'film',
    order: 3,
    link: 'https://www.instagram.com/reel/DfgQlA8S82k/',
    media: {
      title: 'VESPERION: The Unchained poster',
      file: 'public/images/works/vesperion.webp',
      filename: 'vesperion-the-unchained.webp',
      altEn: 'VESPERION: The Unchained film poster',
      altId: 'Poster film VESPERION: The Unchained',
    },
    tools: ['AKOOL'],
    title: { en: 'VESPERION: The Unchained', id: 'VESPERION: The Unchained' },
    context: {
      en: 'In an empire where warriors are enslaved and freedom is forbidden, a butterfly descends on a battlefield and transforms into Vesperion, a cursed winged warrior born to break every chain.',
      id: 'Di sebuah kekaisaran tempat para pejuang diperbudak dan kebebasan dilarang, seekor kupu-kupu turun ke medan perang dan berubah menjadi Vesperion, pejuang bersayap terkutuk yang lahir untuk memutus setiap rantai.',
    },
    linkLabel: { en: 'Watch the film', id: 'Tonton film' },
  },
  {
    slug: 'music-video',
    category: 'music-video',
    order: 4,
    link: 'https://www.instagram.com/reel/DejefTNSRs7/',
    media: {
      title: 'MIRAGE poster',
      file: 'public/images/works/mirage.webp',
      filename: 'mirage.webp',
      altEn: 'MIRAGE music video poster',
      altId: 'Poster music video MIRAGE',
    },
    tools: ['OiiOii AI'],
    title: { en: 'MIRAGE', id: 'MIRAGE' },
    context: {
      en: 'Seven idols caught inside a palace of illusion — a dark K-pop music video built around cinematic storytelling, precise lip-sync, and synchronized choreography.',
      id: 'Tujuh idol terjebak di istana ilusi — music video K-pop gelap dengan storytelling sinematik, lip-sync presisi, dan koreografi tersinkron.',
    },
    linkLabel: { en: 'Watch the music video', id: 'Tonton music video' },
  },
  {
    slug: 'short-film',
    category: 'short-film',
    order: 5,
    link: 'https://www.instagram.com/reel/DcfJ7wEyVAA/',
    media: {
      title: 'The Fading poster',
      file: 'public/images/works/the-fading.webp',
      filename: 'the-fading.webp',
      altEn: 'The Fading short film poster',
      altId: 'Poster film pendek The Fading',
    },
    tools: ['Seedance 2.5', 'CapCut'],
    title: { en: 'The Fading', id: 'The Fading' },
    context: {
      en: 'A dark fantasy about a force emerging from the shadows and consuming everything in its path — a Seedance 2.5 experiment in worldbuilding, character continuity, and action.',
      id: 'Fantasi gelap tentang kekuatan yang muncul dari bayangan dan melahap segala hal di jalurnya — eksperimen Seedance 2.5 dalam worldbuilding, kontinuitas karakter, dan aksi.',
    },
    linkLabel: { en: 'Watch the short film', id: 'Tonton film pendek' },
  },
  {
    slug: 'tutorial',
    category: 'tutorial',
    order: 6,
    link: 'https://www.instagram.com/reel/Dd89pg1SnHS/',
    media: {
      title: 'Zombie Attack tutorial poster',
      file: 'public/images/works/zombie-tutorial.webp',
      filename: 'zombie-attack-tutorial.webp',
      altEn: 'Zombie attack tutorial poster',
      altId: 'Poster tutorial zombie attack',
    },
    tools: ['CapCut', 'Seedance 2.5'],
    title: {
      en: 'Zombie Attack → Romantic Memory',
      id: 'Zombie Attack → Romantic Memory',
    },
    context: {
      en: 'A CapCut × Seedance 2.5 tutorial on turning a cinematic zombie attack into a tender romantic memory.',
      id: 'Tutorial CapCut × Seedance 2.5 untuk mengubah serangan zombie sinematik menjadi kenangan romantis.',
    },
    linkLabel: { en: 'Watch the tutorial', id: 'Tonton tutorial' },
  },
  {
    slug: 'tutorial-iconic-celebrity',
    category: 'tutorial',
    order: 7,
    link: 'https://www.instagram.com/reel/DgzNHTpyQtJ/',
    media: {
      title: 'Celebrity Arrest tutorial poster',
      file: 'public/images/works/arrest-tutorial.webp',
      filename: 'arrest-tutorial.webp',
      altEn: 'Celebrity Arrest tutorial poster',
      altId: 'Poster tutorial Celebrity Arrest',
    },
    tools: ['CapCut', 'Seedance 2.5 Flash'],
    title: {
      en: 'Celebrity Arrest — Paparazzi Cinematic',
      id: 'Celebrity Arrest — Paparazzi Cinematic',
    },
    context: {
      en: 'A CapCut AI Lab × Seedance 2.5 Flash tutorial that turns a favorite photo into a dramatic paparazzi arrest scene — flashes, crowds, police escorts, and raw handheld movement.',
      id: 'Tutorial CapCut AI Lab × Seedance 2.5 Flash yang mengubah foto favorit menjadi adegan penangkapan paparazzi dramatis — kilat kamera, kerumunan, pengawalan polisi, dan gerak handheld mentah.',
    },
    linkLabel: { en: 'Watch the tutorial', id: 'Tonton tutorial' },
  },
]

async function main() {
  await login()

  const mediaIds = {}
  for (const work of works) {
    const spec = work.media
    const media = spec.lookupTitle
      ? {
          lookupTitle: spec.lookupTitle,
          altEn: 'Berondong Sebelah Rumah key art',
          altId: 'Key art Berondong Sebelah Rumah',
        }
      : spec
    mediaIds[work.slug] = await ensureMedia(media)
  }

  for (const work of works) {
    await upsertProject(work, mediaIds[work.slug])
  }

  const logoId = await ensureMedia({
    title: 'The Xilvans Family logo',
    file: 'public/images/xilvans/the-xilvans-family-logo.webp',
    filename: 'the-xilvans-family-logo.webp',
    altEn: 'The Xilvans Family logo',
    altId: 'Logo The Xilvans Family',
  })

  const characterItems = []
  for (const character of characters) {
    const mediaId = await ensureMedia({
      title: `${character.name} — The Xilvans Family`,
      file: character.file,
      filename: `${character.name.toLowerCase()}.webp`,
      altEn: `${character.name}, visual character from The Xilvans Family`,
      altId: `${character.name}, karakter visual dari The Xilvans Family`,
    })
    characterItems.push({ name: character.name, image: mediaId })
  }

  const partnerLogos = [
    {
      name: 'CapCut',
      title: 'CapCut partner logo',
      file: 'public/images/partners/capcut.svg',
      filename: 'capcut.svg',
      invert: true,
      altEn: 'CapCut',
      altId: 'CapCut',
    },
    {
      name: 'AKOOL',
      title: 'AKOOL partner logo',
      file: 'public/images/partners/akool.png',
      filename: 'akool.png',
      invert: false,
      altEn: 'AKOOL',
      altId: 'AKOOL',
    },
  ]
  const partnerIds = {}
  for (const logo of partnerLogos) {
    partnerIds[logo.name] = await ensureMedia(logo)
  }

  const homeEn = await api('/api/globals/home?locale=en&depth=0')
  const aboutMeEn = homeEn.aboutMe || {}
  const currentPartners = Array.isArray(homeEn.about?.partners) ? homeEn.about.partners : []
  const partners = partnerLogos.map((logo) => {
    const existingPartner = currentPartners.find((partner) => partner.name === logo.name)
    return {
      ...(existingPartner?.id ? { id: existingPartner.id } : {}),
      name: logo.name,
      logo: partnerIds[logo.name],
      invert: Boolean(logo.invert),
      square: false,
    }
  })
  await updateGlobal('home', {
    aboutMe: { ...aboutMeEn, image: logoId },
    characters: {
      kicker: 'Visual Character',
      title: 'The Xilvans Family',
      intro:
        'Ten AI visual characters from The Xilvans Family — a dark, cinematic universe built character by character.',
      linkLabel: 'See more on Instagram',
      link: FAMILY_LINK,
      items: characterItems,
    },
    about: { ...(homeEn.about || {}), partners },
    works: {
      ...(homeEn.works || {}),
      intro: 'Series, films, music videos, and tutorials from the Ikymian Studios universe.',
    },
    seo: {
      ...(homeEn.seo || {}),
      metaTitle: SEO_TITLE,
      metaDescription: SEO_DESCRIPTION.en,
    },
  })

  const homeId = await api('/api/globals/home?locale=id&depth=0')
  const aboutMeId = homeId.aboutMe || {}
  await updateGlobal(
    'home',
    {
      aboutMe: { ...aboutMeId, image: logoId },
      characters: {
        ...(homeId.characters || {}),
        kicker: 'Karakter Visual',
        title: 'The Xilvans Family',
        intro:
          'Sepuluh karakter visual AI dari The Xilvans Family — universe sinematik gelap yang dibangun karakter demi karakter.',
        linkLabel: 'Lihat di Instagram',
        link: FAMILY_LINK,
      },
      works: {
        ...(homeId.works || {}),
        intro: 'Series, film, music video, dan tutorial dari universe Ikymian Studios.',
      },
      seo: {
        ...(homeId.seo || {}),
        metaTitle: SEO_TITLE,
        metaDescription: SEO_DESCRIPTION.id,
      },
    },
    'id',
  )

  await updateHeaderNavigation()

  console.log(`Portfolio update complete: ${works.length} works, ${characterItems.length} characters, logo.`)
}

async function updateHeaderNavigation() {
  const headerEn = await api('/api/globals/header?locale=en&depth=0')
  const rowsEn = Array.isArray(headerEn.navItems) ? headerEn.navItems : []
  const findRow = (href) => rowsEn.find((row) => row.href === href)
  const navEn = [
    { ...(findRow('#work') || {}), label: 'Work', href: '#work' },
    { ...(findRow('#characters') || {}), label: 'Characters', href: '#characters' },
    { ...(findRow('#about') || {}), label: 'About', href: '#about' },
    { ...(findRow('#contact') || {}), label: 'Contact', href: '#contact' },
  ]
  await updateGlobal('header', { navItems: navEn })

  const headerId = await api('/api/globals/header?locale=id&depth=0')
  const rowsId = Array.isArray(headerId.navItems) ? headerId.navItems : []
  const byHref = (href) => rowsId.find((row) => row.href === href)
  const labels = [
    ['#work', 'Karya'],
    ['#characters', 'Karakter'],
    ['#about', 'Tentang'],
    ['#contact', 'Kontak'],
  ]
  const navId = labels.map(([href, label]) => ({
    ...(byHref(href) || {}),
    label,
    href,
  }))
  await updateGlobal('header', { navItems: navId }, 'id')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
