import type { GlobalConfig } from 'payload'

export const Header: GlobalConfig = {
  slug: 'header',
  access: { read: () => true },
  fields: [
    { name: 'studioName', type: 'text', required: true, localized: true, defaultValue: 'Ikymian Studios' },
    { name: 'tagline', type: 'text', localized: true, admin: { hidden: true } },
    { name: 'logo', type: 'upload', relationTo: 'media', admin: { hidden: true } },
    {
      name: 'navItems',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', required: true, localized: true },
        { name: 'href', type: 'text', required: true },
      ],
    },
    {
      name: 'cta',
      type: 'group',
      admin: { hidden: true },
      fields: [
        { name: 'label', type: 'text', localized: true },
        { name: 'href', type: 'text' },
      ],
    },
  ],
}
