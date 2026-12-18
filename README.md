# Ikymian Studios

Portfolio di `https://ikymianstudios.si/` — Next.js + Payload CMS + SQLite,
Tailwind CSS v4, dan hero Three.js.

- Rencana: `docs/plans/2026-10-18-ikymian-portfolio.md`
- Inventaris konten & peta field CMS: `docs/plans/2026-10-18-ikymian-content-inventory.md`

## Stack

| Bagian | Teknologi |
| --- | --- |
| App | Next.js 15 (App Router) |
| CMS | Payload 3 + SQLite (`@payloadcms/db-sqlite`) |
| Style | Tailwind CSS v4 (token di `src/app/(frontend)/globals.css`) |
| Font | Bricolage Grotesque (display) + Instrument Sans (body) |
| Hero | Three.js blob cair (`src/components/LiquidScene.tsx`) |
| Bahasa | Cookie `lang` — `en` default, `id` |

## Lokal

```sh
pnpm install
pnpm dev
```

- Landing: `http://localhost:3000/`
- Admin: `http://localhost:3000/adminku`
- Database: `data/ikymian.db` — di luar Git
- Upload: `media/` — di luar Git
- Rahasia: `.env` (contoh di `.env.example`)

Seed idempoten:

```sh
ADMIN_EMAIL=admin@ikymianstudios.si ADMIN_PASSWORD='...' node scripts/seed.mjs
ADMIN_EMAIL=admin@ikymianstudios.si ADMIN_PASSWORD='...' node scripts/seed-editable.mjs
ADMIN_EMAIL=admin@ikymianstudios.si ADMIN_PASSWORD='...' node scripts/update-portfolio-2026-12.mjs
```

`update-portfolio-2026-12.mjs` mengunggah poster karya dan 10 visual character
The Xilvans Family, mengisi Projects, About Me → Image, section Characters, dan
menu Characters (EN/ID). Jalankan setelah dua seed dasar di atas.

Jika database lokal perlu dibuat ulang: hentikan dev, hapus `data/ikymian.db`,
jalankan `pnpm payload migrate`, lalu seed lagi.

## Produksi (VPS EZTOPUP)

| Item | Nilai |
| --- | --- |
| Server | `root@161.97.130.68` (host `vmi3330948`) |
| Domain | `ikymianstudios.si` — Cloudflare A record, DNS only |
| Checkout | `/var/www/ikymianstudios.si` (branch `setup/domain-bootstrap`) |
| Service | `ikymianstudios.service` (systemd, user `ikymian`) |
| App | `next start` di `127.0.0.1:3001` |
| Env | `/etc/ikymianstudios/env` (root:ikymian, 640) |
| Database | `/var/lib/ikymianstudios/data/ikymian.db` |
| Media | `/var/lib/ikymianstudios/media` |
| Nginx | reverse proxy ke `127.0.0.1:3001`, SSL Let's Encrypt |
| Password admin | `/root/ikymian-admin.txt` (root only) |

Port 3000 dipakai proyek lain (`eztu`) lewat PM2. Jangan mengubah PM2 atau
konfigurasi situs lain.

### Deploy pembaruan

```sh
sudo -u ikymian env HOME=/var/lib/ikymianstudios \
  git -C /var/www/ikymianstudios.si pull --ff-only

sudo -u ikymian bash -lc 'export HOME=/var/lib/ikymianstudios; \
  set -a; . /etc/ikymianstudios/env; set +a; \
  cd /var/www/ikymianstudios.si && \
  pnpm install --frozen-lockfile && pnpm payload migrate && pnpm build'

systemctl restart ikymianstudios
systemctl status ikymianstudios --no-pager
curl -sS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:3001/
```

Jalankan `pnpm payload migrate` setiap ada migrasi baru di `src/migrations`.
Saat ini Payload berjalan dengan `push: false` di production, jadi skema hanya
berubah lewat migrasi.

Jika `package.json` dan lockfile tidak berubah, langkah `pnpm install` boleh
dilewati. Pada sesi non-interaktif tanpa TTY, tambahkan `CI=true` di depan
`pnpm install` agar pnpm tidak berhenti meminta konfirmasi purge `node_modules`.

### Backup

```sh
STAMP=$(date +%F-%H%M)
mkdir -p /var/backups/ikymianstudios
sqlite3 /var/lib/ikymianstudios/data/ikymian.db \
  ".backup '/var/backups/ikymianstudios/ikymian-$STAMP.db'"
tar czf /var/backups/ikymianstudios/media-$STAMP.tar.gz \
  -C /var/lib/ikymianstudios media
```

Simpan backup database dan media di direktori tersebut. Database SQLite dan
folder media berada di luar checkout Git dan tidak ikut ter-deploy dari repo.

### Rollback ke halaman statis

```sh
systemctl stop ikymianstudios
cp /root/backups-ikymian-*/nginx.conf.bak /etc/nginx/sites-available/ikymianstudios.si
nginx -t && systemctl reload nginx
```

Backup konfigurasi Nginx dan `index.html` lama ada di `/root/backups-ikymian-*`.

### Nginx

Konfigurasi di repo (`deploy/ikymianstudios.si.nginx.conf`) sudah berupa reverse
proxy. Pasang setelah ditinjau:

```sh
install -m 644 deploy/ikymianstudios.si.nginx.conf /etc/nginx/sites-available/ikymianstudios.si
nginx -t && systemctl reload nginx
```

## Statistik (Phase 4)

Section **Socials Reach** menampilkan dua angka: **Total views** dan **Followers**.
Keduanya dijumlahkan dari kolom per platform di **Globals → Stats → Platforms**:

- **Followers** = jumlah `followers` semua platform yang ditautkan di footer
  (YouTube, TikTok, Instagram, X, Threads).
- **Total views** = jumlah `views` per platform. YouTube memakai agregat kanal publik
  (socialcounts), bukan lagi menjumlahkan view tiap video. TikTok, Instagram, X,
  dan Threads tidak mempublikasikan total views akun, jadi kolom **Views** mereka
  dapat diisi manual dari dashboard analytics; total di situs otomatis ikut
  bertambah. Selama masih ada platform tanpa Views, Impact menampilkan baris
  **Views source** agar cakupannya jelas.

Sumber gratis **tidak resmi** (bisa berubah sewaktu-waktu):

- YouTube: socialcounts channel aggregate (subscribers, total views, video count)
- TikTok: payload `statsV2` profil publik (followers, likes, video count)
- Instagram: JSON profil publik yang terlihat crawler (exact followers)
- X: halaman profil publik (followers)
- Threads: JSON profil publik (followers)

```sh
sudo -u ikymian env HOME=/var/lib/ikymianstudios BASE_URL=http://127.0.0.1:3001 \
  ADMIN_EMAIL=admin@ikymianstudios.si ADMIN_PASSWORD='...' \
  node /var/www/ikymianstudios.si/scripts/sync-stats.mjs
```

Sync menggabungkan hasil baru dengan platform yang sudah ada, sehingga sumber yang
gagal tidak menghapus angka terakhir. Tambahkan `DRY_RUN=1` untuk melihat hasil
tanpa menulis ke CMS. Field `totalViews` lama disembunyikan dan hanya menjadi
fallback. Penjadwalan otomatis belum dipasang.

## Catatan

- Upload REST Payload 3.91 mengirim field tambahan sebagai satu field `_payload`
  berisi JSON, bukan field terpisah.
- Selected Works diambil dari collection Projects sesuai `order`. Carousel
  memutar semua karya published secara seamless tanpa menduplikasi kartu.

## Mengedit konten di admin

Masuk ke `/adminku` → **Globals → Home** untuk mengubah:

- **Hero stage** — teks kecil, ghost word, label CTA
- **About Me** — judul, lead, 3 paragraf, closing, dan **Image** (logo The Xilvans Family)
- **Characters** — kicker, judul, intro, label/link CTA, serta item karakter (nama, gambar, tautan opsional)
- **Process & Partners → Process Words** — kata yang berputar
- **Process & Partners → Partners** — nama, logo (upload Media), invert, square
- **Contact** — email tujuan dan label CTA
- **Footer Marquee** — teks marquee besar
- **SEO** — meta title, meta description, dan gambar Open Graph

Field lama yang tidak dipakai landing page (Hero versi lama, Showreel, Works Intro,
Impact copy, About copy, skills/tools, Contact body) disembunyikan dari admin.
Field **Works → Carousel** juga deprecated dan disembunyikan. Kartu Selected Works
diatur dari **Projects**, bukan dari Home.

Header (nama studio & menu), Footer (social & copyright), Projects, dan Media juga tetap bisa diedit dari admin.
**Globals → Stats → Platforms** mengatur followers dan views tiap platform; total
di section Impact dihitung otomatis dari situ. Metrik lama (Videos created,
Completed campaigns, Nominations) sudah dihapus dari admin dan situs.
Setelah mengubah skema, buat migration (`pnpm payload migrate:create <nama>`) dan jalankan `pnpm payload migrate` di production.

## Portfolio Selected Works

Kartu **Selected Works** diambil otomatis dari koleksi **Projects** (bukan field carousel Home).

Di `/adminku` → **Projects → Create New**:
- **Category**: Series / Film / Short Film / Music Video / Tutorial
- **Title**, **Link** (URL tujuan saat kartu diklik), **Media** (thumbnail/poster, media pertama dipakai)
- **Order** untuk urutan tampil
- Khusus **Series**: isi **Episodes** (judul, durasi, link) di dalam series tersebut

Publish item agar muncul di situs. Semua karya published tampil unik di carousel
sesuai urutan `Order`; tambahkan foto karakter The Xilvans Family di
**Home → Characters** untuk section Visual Character.
