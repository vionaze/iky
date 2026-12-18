import type { GlobalConfig } from 'payload'

export const Stats: GlobalConfig = {
  slug: 'stats',
  access: { read: () => true },
  fields: [
    {
      name: 'metricsUpdatedAt',
      type: 'date',
      admin: { description: 'Kapan angka terakhir diperbarui (bisa manual).' },
    },
    {
      name: 'totalViews',
      type: 'number',
      label: 'Total views (legacy fallback)',
      admin: {
        hidden: true,
        description:
          'Legacy — total views sekarang dihitung dari jumlah kolom Views tiap platform. Field ini hanya fallback bila platform belum punya angka views.',
      },
    },
    {
      name: 'platforms',
      type: 'array',
      admin: {
        description:
          'Followers dan Views tiap platform dijumlahkan untuk section Impact. Isi Views manual untuk platform yang tidak mempublikasikan total views.',
      },
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'url', type: 'text' },
        { name: 'followers', type: 'number', admin: { description: 'Bisa diedit manual.' } },
        {
          name: 'views',
          type: 'number',
          admin: {
            description:
              'Total views platform bila tersedia dari sumber publik; bisa diisi manual dari data analytics.',
          },
        },
        { name: 'metricsUpdatedAt', type: 'date' },
        { name: 'source', type: 'text' },
      ],
    },
  ],
}
