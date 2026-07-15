# BlackMamer Studio — Marketplace + License System

Satu project Netlify lengkap: website marketplace (frontend) + backend
lisensi (Netlify Functions) + schema database + script Roblox.

## Isi folder

```
├── index.html                  → halaman utama website
├── styles.css                  → semua styling
├── products.js                 → data produk (mock, ganti sesuai katalog asli)
├── store.js                    → cart, auth, order (localStorage, MVP)
├── app.js                      → router & semua tampilan (jelajahi, detail,
│                                  cart, akun, checkout, riwayat, admin)
├── netlify.toml                → konfigurasi Netlify Functions
├── package.json                → dependency (@supabase/supabase-js)
├── .env.example                → daftar environment variable yang perlu diisi
├── netlify/functions/
│   ├── generate-license.js     → generate license key setelah bayar sukses
│   └── validate-license.js     → validasi key, dipanggil dari Roblox
├── supabase-schema.sql         → tabel `licenses` + `license_validation_logs`
└── roblox-LicenseChecker.lua   → script Roblox siap pakai (ServerScriptService)
```

## Cara deploy

1. **Push folder ini ke satu repo Git** (GitHub/GitLab), lalu connect ke Netlify —
   atau drag-drop langsung folder ini ke Netlify dashboard (Deploys > drag & drop).
2. Jalankan `npm install` (Netlify otomatis jalanin ini saat build karena ada `package.json`).
3. Jalankan isi `supabase-schema.sql` di Supabase SQL Editor.
4. Di Netlify: **Site settings > Environment variables**, isi 4 variabel
   dari `.env.example`:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY` (service_role key, bukan anon key)
   - `INTERNAL_API_SECRET` (string random, buatan sendiri)
   - `ROBLOX_API_SECRET` (string random lain, buatan sendiri)
5. Deploy. Website otomatis jalan di `https://SITE-LO.netlify.app`,
   dan endpoint lisensi otomatis jadi:
   - `https://SITE-LO.netlify.app/.netlify/functions/generate-license`
   - `https://SITE-LO.netlify.app/.netlify/functions/validate-license`

## Yang masih perlu di-wiring manual

Website ini MVP — struktur & alur sudah lengkap, tapi beberapa bagian
masih pakai data lokal/simulasi supaya bisa langsung di-demo tanpa backend
penuh. Semua titik ini sudah ditandai `TODO` di kode:

| Bagian | Status sekarang | Perlu diganti jadi |
|---|---|---|
| Data produk (`products.js`) | Array statis | Fetch dari tabel Supabase `products` |
| Auth (`store.js`) | localStorage, login selalu sukses | Supabase Auth (`signUp`/`signInWithPassword`) |
| Checkout QRIS | Tombol manual "Saya Sudah Bayar" | Webhook otomatis dari payment gateway QRIS |
| Generate license | Dipanggil langsung dari browser | Dipanggil dari **server webhook** kamu, bukan client — supaya `INTERNAL_API_SECRET` tidak terekspos |
| Download file produk | Toast placeholder | Signed URL dari storage (Supabase Storage/S3) setelah key tervalidasi |
| Panel Admin | UI + data statis | CRUD sungguhan ke Supabase (`products`, `licenses`) |

## Alur license key

1. Pembeli checkout → webhook payment gateway konfirmasi sukses
2. Webhook manggil `generate-license` → key unik dibuat & disimpan di Supabase
3. Key ditampilkan di halaman **Riwayat & Download** website
4. Untuk produk Roblox: key di-input ke script (`roblox-LicenseChecker.lua`,
   taro di **ServerScriptService**), yang manggil `validate-license` lewat HttpService
5. Kalau key gak valid/di-revoke → fitur di produk itu disable otomatis

## Keamanan

- `SUPABASE_SERVICE_ROLE_KEY` cuma boleh dipakai di Netlify Functions (server-side),
  jangan pernah taro di file yang dikirim ke browser.
- `ROBLOX_API_SECRET` taro di **ServerScriptService**, jangan di LocalScript —
  kalau di client, bisa dibongkar lewat decompile.
- Sebelum production, pindahin logic `generate-license` supaya dipanggil dari
  webhook server payment gateway kamu, bukan langsung dari JS di browser.
