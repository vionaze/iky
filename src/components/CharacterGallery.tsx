export type CharacterCard = {
  name: string
  image: string
  alt?: string
  href?: string
}

type CharacterGalleryProps = {
  index: string
  sectionLabel: string
  kicker: string
  title: string
  intro: string
  linkLabel?: string
  link?: string
  items: CharacterCard[]
}

export default function CharacterGallery({
  index,
  sectionLabel,
  kicker,
  title,
  intro,
  linkLabel,
  link,
  items,
}: CharacterGalleryProps) {
  if (items.length === 0) return null

  return (
    <section
      id="characters"
      className="relative scroll-mt-24 overflow-hidden border-t border-line py-20 md:py-28"
      style={{
        background:
          'radial-gradient(ellipse 46% 58% at 88% 0%, rgba(255, 138, 193, 0.17), transparent 64%), radial-gradient(ellipse 52% 60% at 2% 100%, rgba(111, 141, 255, 0.16), transparent 62%), #0b0f2e',
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-1/3 h-[420px] w-[420px] rounded-full bg-[#b82f55]/10 blur-3xl"
      />

      <div className="relative mx-auto w-[min(1160px,calc(100%-32px))]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-pink">{kicker}</p>
            <h2 className="mt-3 max-w-[15ch] font-display text-[clamp(2.2rem,4.6vw,3.6rem)] font-medium leading-[0.94] tracking-[-0.045em]">
              {title}
            </h2>
          </div>
          <span className="pt-1 text-[10px] uppercase tracking-[0.22em] text-pink">
            {index} / {sectionLabel}
          </span>
        </div>

        <div className="mt-7 grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <p className="max-w-[58ch] text-[14px] leading-relaxed text-muted">{intro}</p>
          {link && linkLabel ? (
            <a
              href={link}
              target={link.startsWith('http') ? '_blank' : undefined}
              rel={link.startsWith('http') ? 'noopener noreferrer' : undefined}
              className="inline-flex w-fit items-center gap-2 rounded-full border border-line bg-white/[0.04] px-4 py-2.5 text-[10px] font-medium uppercase tracking-[0.18em] text-ink transition-colors hover:border-pink/60 hover:bg-pink/10 focus-visible:border-pink focus-visible:bg-pink/10"
            >
              {linkLabel}
              <span aria-hidden="true" className="text-[13px] leading-none text-pink">
                ↗
              </span>
            </a>
          ) : null}
        </div>

        <ul className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
          {items.map((item) => {
            const content = (
              <>
                <div className="relative overflow-hidden rounded-[18px] border border-white/10 bg-[#070a1e] shadow-[0_34px_70px_-46px_rgba(0,0,0,0.95)]">
                  <img
                    src={item.image}
                    alt={item.alt || `${item.name} — The Xilvans Family`}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[9/16] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[18px] ring-1 ring-inset ring-white/[0.08]"
                  />
                  {item.href ? (
                    <span
                      aria-hidden="true"
                      className="absolute right-3 top-3 inline-flex size-8 items-center justify-center rounded-full border border-white/20 bg-[#070a1e]/75 text-[14px] text-ink backdrop-blur-md transition-colors group-hover:border-pink/60 group-hover:text-pink"
                    >
                      ↗
                    </span>
                  ) : null}
                </div>
              </>
            )

            return (
              <li key={item.name} className="group">
                {item.href ? (
                  <a
                    href={item.href}
                    target={item.href.startsWith('http') ? '_blank' : undefined}
                    rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    aria-label={`${item.name} — The Xilvans Family`}
                    className="block rounded-[18px] focus-visible:ring-2 focus-visible:ring-indigo focus-visible:ring-offset-4 focus-visible:ring-offset-[#0b0f2e]"
                  >
                    {content}
                  </a>
                ) : (
                  content
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
