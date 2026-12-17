export type Locale = 'en' | 'id'

const seriesHref = 'https://www.tiktok.com/@damiann101/playlist/BerondongSebelahRumah-7692418796472109844'

const en = {
  langLabel: 'Language',
  nav: {
    work: 'Work',
    characters: 'Characters',
    about: 'About',
    contact: 'Contact',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
  },
  skipToWork: 'Skip to work',
  footerNav: 'Explore',
  footerSocial: 'Social',
  footerTop: 'Back to top',
  footerStatus: 'Available for work',
  heroStage: {
    small: 'Small studio,',
    ghost: 'big stories',
    cta: 'Meet the work',
  },
  hero: {
    eyebrow: 'AI Filmmaker & Content Creator',
    title: 'Stories, music, and ideas turned into visuals.',
    lead: 'Series, films, music videos, and tutorials with an AI-driven creative approach.',
    primary: 'View Work',
    secondary: 'Start a Project',
  },
  works: {
    label: 'Selected Works',
    index: '01',
    title: 'Work',
    previous: 'Previous work',
    next: 'Next work',
    series: {
      title: 'Berondong Sebelah Rumah',
      meta: 'Series · 5 episodes',
      desc: 'A five-episode AI micro-drama. Elian and Aurelia, two worlds meeting in one house. Made with CapCut and Seedance 2.5.',
      href: seriesHref,
    },
    episodes: [
      { ep: 'EP 01', title: 'Episode 01', duration: '1:59', href: 'https://www.tiktok.com/@damiann101/video/7692173774682131733' },
      { ep: 'EP 02', title: 'Too Close', duration: '2:01', href: 'https://www.tiktok.com/@damiann101/video/7692619848244890900' },
      { ep: 'EP 03', title: 'The Ex-Husband', duration: '2:03', href: 'https://www.tiktok.com/@damiann101/video/7692863785836678421' },
      { ep: 'EP 04', title: "Don't Make Me Comfortable", duration: '2:03', href: 'https://www.tiktok.com/@damiann101/video/7693810204948974869' },
      { ep: 'EP 05', title: 'Not My Place', duration: '1:56', href: 'https://www.tiktok.com/@damiann101/video/7695612157299379476' },
    ],
    other: 'Other formats',
    platform: 'Instagram',
    formats: [
      { name: 'Tutorial', href: 'https://www.instagram.com/reel/Dd89pg1SnHS/' },
      { name: 'Short Film', href: 'https://www.instagram.com/reel/DcfJ7wEyVAA/' },
      { name: 'Music Video', href: 'https://www.instagram.com/reel/DejefTNSRs7/' },
    ],
  },
  characters: {
    index: '02',
    kicker: 'Visual Character',
    title: 'The Xilvans Family',
    intro:
      'Ten AI visual characters from The Xilvans Family — a dark, cinematic universe built character by character.',
    linkLabel: 'See more on Instagram',
    link: 'https://www.instagram.com/ikymianvt/',
    logoAlt: 'The Xilvans Family logo',
  },
  impact: {
    label: 'SOCIALS REACH',
    section: 'Impact',
    index: '03',
    updatedLabel: 'Updated',
    empty: 'Not available yet',
    note: 'Numbers are not connected yet. Views will sync automatically from official APIs; other metrics come from verified records.',
    metrics: [
      'Total views',
      'Followers',
      'Videos created',
      'Completed campaigns',
      'Nominations',
    ],
  },
  aboutMe: {
    title: 'About Me',
    lead: 'Where imagination meets cinematic innovation.',
    p1: "I'm M. Rizki Firmansyah, the creative mind behind Ikymian Studios — an independent AI Filmmaker, Creative Director, and Visual Storyteller dedicated to redefining how stories are imagined and brought to life.",
    p2: 'My expertise spans AI filmmaking, cinematic storytelling, short films, original series, music videos, creative advertising, character development, and generative visual production. I combine artistic direction, emotional storytelling, and advanced AI technology to create immersive, photorealistic cinematic experiences.',
    p3: 'Beyond filmmaking, I develop creative AI workflows, educational content, and visual concepts that empower creators to push the boundaries of digital storytelling.',
    closing: 'Crafting stories that connect, visuals that inspire, and experiences that stay with you.',
  },
  about: {
    label: 'About',
    index: '04',
    title: 'A small studio for big feelings.',
    lead: 'Series, films, music videos, and tutorials — exploring how ideas become stories and visuals through AI.',
    body: 'Berondong Sebelah Rumah is a five-episode AI micro-drama, made with CapCut and Seedance 2.5.',
    processLabel: 'Process',
    process: ['Story direction', 'Visuals & characters', 'Editing & sound', 'Publishing'],
    partnersLabel: 'Creative Partner',
  },
  contact: {
    label: 'Contact',
    index: '05',
    title: "Let's make something.",
    email: 'ariesiky8@gmail.com',
    cta: 'Start a collaboration',
  },
  socials: [
    { name: 'Instagram', href: 'https://instagram.com/ikymianvt' },
    { name: 'TikTok', href: 'https://www.tiktok.com/@caisarttfelix' },
    { name: 'YouTube', href: 'https://www.youtube.com/@ikymian_dramas' },
    { name: 'X', href: 'https://x.com/ikymianstudios' },
    { name: 'Threads', href: 'https://www.threads.com/@ikymian_series' },
  ],
  footer: '© 2026 Ikymian Studios',
}

export type Dict = typeof en

const id: Dict = {
  langLabel: 'Bahasa',
  nav: {
    work: 'Karya',
    characters: 'Karakter',
    about: 'Tentang',
    contact: 'Kontak',
    openMenu: 'Buka menu',
    closeMenu: 'Tutup menu',
  },
  skipToWork: 'Lewati ke karya',
  footerNav: 'Jelajahi',
  footerSocial: 'Sosial',
  footerTop: 'Kembali ke atas',
  footerStatus: 'Terbuka untuk kolaborasi',
  heroStage: {
    small: 'Studio kecil,',
    ghost: 'cerita besar',
    cta: 'Lihat karya',
  },
  hero: {
    eyebrow: 'AI Filmmaker & Content Creator',
    title: 'Cerita, musik, dan ide yang menjadi visual.',
    lead: 'Series, film, music video, dan tutorial dengan pendekatan kreatif berbasis AI.',
    primary: 'Lihat Karya',
    secondary: 'Diskusi Kolaborasi',
  },
  works: {
    label: 'Karya Pilihan',
    index: '01',
    title: 'Karya',
    previous: 'Karya sebelumnya',
    next: 'Karya berikutnya',
    series: {
      title: 'Berondong Sebelah Rumah',
      meta: 'Series · 5 episode',
      desc: 'AI micro-drama lima episode. Elian dan Aurelia, dua dunia yang bertemu di satu rumah. Dibuat dengan CapCut dan Seedance 2.5.',
      href: seriesHref,
    },
    episodes: [
      { ep: 'EP 01', title: 'Episode 01', duration: '1:59', href: 'https://www.tiktok.com/@damiann101/video/7692173774682131733' },
      { ep: 'EP 02', title: 'Terlalu Dekat', duration: '2:01', href: 'https://www.tiktok.com/@damiann101/video/7692619848244890900' },
      { ep: 'EP 03', title: 'Mantan Suami', duration: '2:03', href: 'https://www.tiktok.com/@damiann101/video/7692863785836678421' },
      { ep: 'EP 04', title: 'Jangan Bikin Gue Nyaman', duration: '2:03', href: 'https://www.tiktok.com/@damiann101/video/7693810204948974869' },
      { ep: 'EP 05', title: 'Bukan Tempat Gue', duration: '1:56', href: 'https://www.tiktok.com/@damiann101/video/7695612157299379476' },
    ],
    other: 'Format lain',
    platform: 'Instagram',
    formats: [
      { name: 'Tutorial', href: 'https://www.instagram.com/reel/Dd89pg1SnHS/' },
      { name: 'Short Film', href: 'https://www.instagram.com/reel/DcfJ7wEyVAA/' },
      { name: 'Music Video', href: 'https://www.instagram.com/reel/DejefTNSRs7/' },
    ],
  },
  characters: {
    index: '02',
    kicker: 'Karakter Visual',
    title: 'The Xilvans Family',
    intro:
      'Sepuluh karakter visual AI dari The Xilvans Family — universe sinematik gelap yang dibangun karakter demi karakter.',
    linkLabel: 'Lihat di Instagram',
    link: 'https://www.instagram.com/ikymianvt/',
    logoAlt: 'Logo The Xilvans Family',
  },
  impact: {
    label: 'SOCIALS REACH',
    section: 'Dampak',
    index: '03',
    updatedLabel: 'Diperbarui',
    empty: 'Belum tersedia',
    note: 'Angka belum terhubung. Views akan diisi otomatis dari API resmi; metrik lain diisi dari data terverifikasi.',
    metrics: [
      'Total tayangan',
      'Pengikut',
      'Video dibuat',
      'Campaign selesai',
      'Nominasi',
    ],
  },
  aboutMe: {
    title: 'Tentang Saya',
    lead: 'Tempat imajinasi bertemu inovasi sinematik.',
    p1: 'Saya M. Rizki Firmansyah, sosok kreatif di balik Ikymian Studios — AI Filmmaker, Creative Director, dan Visual Storyteller independen yang berdedikasi mendefinisikan ulang cara cerita dibayangkan dan diwujudkan.',
    p2: 'Keahlian saya mencakup AI filmmaking, cinematic storytelling, short film, series orisinal, music video, iklan kreatif, pengembangan karakter, dan produksi visual generatif. Saya memadukan arahan artistik, cerita yang emosional, dan teknologi AI untuk menghadirkan pengalaman sinematik yang imersif dan fotorealistis.',
    p3: 'Di luar filmmaking, saya mengembangkan alur kerja AI kreatif, konten edukasi, dan konsep visual yang membantu kreator mendorong batas storytelling digital.',
    closing: 'Merangkai cerita yang menyentuh, visual yang menginspirasi, dan pengalaman yang membekas.',
  },
  about: {
    label: 'Tentang',
    index: '04',
    title: 'Studio kecil untuk cerita yang besar.',
    lead: 'Series, film, music video, dan tutorial — mengeksplorasi cara ide berkembang menjadi cerita dan visual melalui AI.',
    body: 'Berondong Sebelah Rumah adalah AI micro-drama lima episode, dibuat dengan CapCut dan Seedance 2.5.',
    processLabel: 'Proses',
    process: ['Arah cerita', 'Visual & karakter', 'Editing & suara', 'Publikasi'],
    partnersLabel: 'Mitra Kreatif',
  },
  contact: {
    label: 'Kontak',
    index: '05',
    title: 'Mari buat sesuatu.',
    email: 'ariesiky8@gmail.com',
    cta: 'Mulai kolaborasi',
  },
  socials: en.socials,
  footer: '© 2026 Ikymian Studios',
}

export const dictionaries: Record<Locale, Dict> = { en, id }

export function getDict(locale: Locale): Dict {
  return dictionaries[locale]
}
