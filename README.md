# Abdi & Nur — website starter

## Isi paket
- `index.html` — website publik
- `admin.html` — dashboard admin dengan login email/password
- `style.css` — tampilan responsif cream/beige + scroll reveal
- `app.js`, `admin.js` — logika website dan dashboard
- `supabase-setup.sql` — tabel, RLS, dan bucket media

## Setup Supabase baru
1. Buat project baru di https://supabase.com/dashboard.
2. Buka SQL Editor, jalankan seluruh isi `supabase-setup.sql`.
3. Buka Project Settings → API, salin Project URL dan `anon` / publishable key.
4. Project URL dan Publishable Key sudah dimasukkan ke `app.js` dan `admin.js` pada paket konfigurasi ini.
5. Buka Authentication → Providers → Email. Aktifkan Email provider.
6. Buat akun admin dari Authentication → Users → Add user. Gunakan email dan password milikmu. Jangan menaruh password di kode.
7. Untuk pengujian lokal, jalankan server statis (mis. VS Code Live Server). Untuk publik, upload file-file ini ke GitHub Pages atau hosting statis lain.

## Link
- Publik: `https://USERNAME.github.io/REPOSITORY/`
- Admin: `https://USERNAME.github.io/REPOSITORY/admin.html`

## Fitur dan catatan
- Scroll reveal menggunakan IntersectionObserver.
- Album mendukung banyak gambar dan video, disimpan ke Supabase Storage.
- Dashboard dilindungi Supabase Auth email/password.
- Musik diputar setelah pengunjung menekan tombol Play. Browser umumnya memblokir autoplay bersuara tanpa interaksi pengguna; pemutaran tidak dapat dijamin otomatis.
- Gunakan file musik/foto/video yang kamu miliki atau berhak gunakan.
- Untuk keamanan, jangan pernah memasukkan `service_role` key ke file frontend. Gunakan hanya anon/publishable key.
- Saat ini editor dapat menambah cerita, timeline, album, media, surat, bucket list, dan soundtrack. Penghapusan media file Storage dan pengeditan item lama dapat ditambahkan pada iterasi berikutnya.
