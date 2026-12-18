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
      label: 'Total views (gabungan)',
      admin: {
        description:
          'Angka Total views yang tampil di section Impact. Isi manual, mis. gabungan views Instagram + TikTok. Jika dikosongkan, situs menjumlahkan kolom Views tiap platform. Sync otomatis tidak menimpa field ini.',
      },
    },
    {
      name: 'viewsSource',
      type: 'text',
      label: 'Views source',
      admin: {
        description:
          'Label sumber yang tampil di Impact, mis. "Instagram · TikTok". Kosongkan untuk otomatis dari platform yang punya Views.',
      },
    },
    {
      name: 'platforms',
      type: 'array',
      admin: {
        description:
          'Followers dijumlahkan dari semua platform. Kolom Views dipakai untuk hitungan otomatis jika Total views (gabungan) dikosongkan.',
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
