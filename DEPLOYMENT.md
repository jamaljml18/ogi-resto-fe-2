# Panduan Deployment Frontend Ogi Resto v6 di Cloudflare Pages

Panduan lengkap untuk men-deploy frontend statis **Ogi Resto v6** (Next.js 16.5 Static Export) ke **Cloudflare Pages** melalui https://dash.cloudflare.com/, beserta sinkronisasi **Google OAuth**, **Supabase Auth**, **Backend Rust VPS**, **Bot WhatsApp Baileys**, dan **Pipeline ML**.

---

## 1. Pembagian Hosting Arsitektur v6

| Komponen | Bentuk & Repositori | Penempatan Produksi |
| --- | --- | --- |
| **Frontend** | HTML/CSS/JS statis di `out/` (`ogi-resto-fe-2`) | **Cloudflare Pages** (`https://dash.cloudflare.com/`) |
| **Backend API** | Binary Rust Axum + Nginx HTTPS (`ogi-resto-be-2`) | **VPS** (systemd `ogi-backend`) |
| **Database & Auth** | PostgreSQL + Supabase Auth (`migrations 001–012`) | **Supabase Cloud** |
| **Bot WhatsApp** | Worker Node.js Baileys v7 chat pribadi (`ogi-resto-bot-2`) | **VPS** / host persisten dengan disk `.state/` |
| **Pipeline ML** | Batch script Python RFM & Recommender (`ogi-resto-ml-2`) | **VPS** (dijadwalkan via `cron` harian) |

> Frontend statis di Cloudflare Pages hanya memerlukan akses HTTPS ke **Backend Rust API** dan endpoint publik **Supabase Auth**. Kunci `service_role` Supabase **tidak pernah** dimasukkan ke Cloudflare Pages.

---

## 2. Pengaturan Build Statis Next.js

Konfigurasi di `next.config.mjs` sudah disiapkan khusus untuk hosting statis Cloudflare Pages:
- `output: 'export'` aktif pada saat `npm run build` (menghasilkan folder `out/`).
- `trailingSlash: true` aktif sehingga setiap route menghasilkan struktur folder statis:
  - `out/index.html` → `/` (halaman pelanggan, login, menu, riwayat)
  - `out/ogi/index.html` → `/ogi/` (portal admin)
  - `out/auth/callback/index.html` → `/auth/callback/` (callback Google OAuth PKCE & verifikasi email)
  - `out/auth/reset/index.html` → `/auth/reset/` (halaman atur password baru)
- `images: { unoptimized: true }` sehingga tidak memerlukan Next.js Image Optimization server.

---

## 3. Deploy ke Cloudflare Pages (`https://dash.cloudflare.com/`)

### Cara 1 — Hubungkan Langsung ke GitHub (Direkomendasikan)

Dengan cara ini, setiap kali Anda menjalankan `git push` ke branch `main` repositori `ogi-resto-fe-2`, Cloudflare Pages otomatis melakukan build dan menerbitkan versi terbaru.

1. Masuk ke **https://dash.cloudflare.com/**.
2. Di sidebar kiri, buka **Workers & Pages** → klik **Create** → pilih tab **Pages** → klik **Connect to Git**.
3. Pilih akun GitHub Anda lalu pilih repositori **`ogi-resto-fe-2`**.
4. Isi konfigurasi **Set up builds and deployments**:

| Kolom | Nilai yang Diisi |
| --- | --- |
| **Project name** | `ogi-resto` *(atau nama bebas; akan menghasilkan `https://ogi-resto.pages.dev`)* |
| **Production branch** | `main` |
| **Framework preset** | `Next.js (Static HTML Export)` *(atau `None`)* |
| **Build command** | `npm run build` |
| **Build output directory** | `out` |
| **Root directory (advanced)** | *(kosongkan jika repo khusus frontend seperti `ogi-resto-fe-2`)* |

5. Buka bagian **Environment variables (advanced)** lalu tambahkan variabel berikut (untuk **Production** dan **Preview**):

| Variable name | Contoh Nilai | Keterangan |
| --- | --- | --- |
| `NODE_VERSION` | `22` | Wajib Node.js 22+ agar cocok dengan Next.js 16 & React 19. |
| `NEXT_PUBLIC_API_URL` | `https://api.domain-anda.com/api` *(atau `https://<IP_VPS>/api`)* | Alamat HTTPS publik Backend Rust di VPS (wajib berakhiran `/api`). |
| `NEXT_PUBLIC_CUSTOMER_AUTH_ENABLED` | `true` | Mengaktifkan gerbang akun pelanggan sebelum menu utama. |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://<PROJECT_REF>.supabase.co` | URL project Supabase produksi. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `<SUPABASE_PUBLISHABLE_OR_ANON_KEY>` | Kunci publik (`anon` / `publishable`) Supabase. **Jangan pakai `service_role`!** |

6. Klik **Save and Deploy** dan tunggu proses build selesai (biasanya 1–2 menit).

> **Penting**: Karena seluruh variabel `NEXT_PUBLIC_*` ditanamkan ke dalam JavaScript saat waktu build, setiap kali Anda mengubah nilai variabel di Cloudflare Dashboard (**Settings > Environment variables**), Anda **wajib** masuk ke tab **Deployments** lalu klik **Retry deployment** agar perubahan terbaca oleh browser.

### Cara 2 — Unggah Manual Folder `out/` (Direct Upload)

Cocok jika ingin membangun secara lokal terlebih dahulu:

1. Isi `.env.local` dengan nilai produksi (`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_CUSTOMER_AUTH_ENABLED=true`).
2. Jalankan build lokal dari folder `frontend/`:
   ```powershell
   npm.cmd ci
   npm.cmd run build
   ```
3. Pastikan folder `out/` sudah terbentuk (jangan unggah `.next/` atau `node_modules/`).
4. Di https://dash.cloudflare.com/ → **Workers & Pages > Create > Pages > Upload assets** → drag-and-drop isi folder `out/` (atau via CLI `npx wrangler pages deploy out`).

---

## 4. Sinkronisasi Domain Cloudflare dengan Google OAuth & Supabase Auth

Setelah Cloudflare Pages memberikan domain publik (misalnya `https://ogi-resto.pages.dev` atau custom domain `https://ogiresto.com`), **wajib** perbarui dua dashboard berikut agar login Google, verifikasi email, dan reset password berjalan di domain produksi:

### A. Google Cloud Console (`Google Auth Platform`)
1. Buka **Clients → Ogi Resto Web**:
   - Tambahkan pada **Authorized JavaScript origins** (tanpa `/` di akhir):
     ```text
     https://ogi-resto.pages.dev
     ```
     *(Tambahkan juga `https://domain-custom-anda.com` bila memakai Custom Domain di Cloudflare Pages.)*
   - **Authorized redirect URIs** (`https://<PROJECT_REF>.supabase.co/auth/v1/callback`) **tidak perlu diubah**.
2. Buka **Audience**:
   - Pastikan status sudah **Publish App** (*In production*) agar semua karyawan dengan akun Gmail dapat langsung login.

### B. Supabase Dashboard (`Authentication > URL Configuration`)
1. Ubah **Site URL** menjadi domain Cloudflare Pages Anda:
   ```text
   https://ogi-resto.pages.dev
   ```
2. Tambahkan dua alamat berikut pada **Redirect URLs** (wajib dengan `/` di akhir):
   ```text
   https://ogi-resto.pages.dev/auth/callback/
   https://ogi-resto.pages.dev/auth/reset/
   ```
3. Klik **Save**.
4. Untuk operasional produksi, aktifkan **Custom SMTP** pada **Project Settings > Authentication > SMTP Settings** agar email verifikasi & reset password tidak terkena batas rate-limit email bawaan Supabase.

---

## 5. Custom Domain & CORS Backend

- **Custom Domain di Cloudflare Pages**: Jika Anda memiliki domain sendiri di Cloudflare DNS, buka project Pages → tab **Custom domains** → **Set up a custom domain**. Sertifikat SSL otomatis diterbitkan oleh Cloudflare.
- **HTTPS Backend di VPS**: Karena Cloudflare Pages berjalan di `https://`, alamat `NEXT_PUBLIC_API_URL` **wajib menggunakan `https://`** agar browser tidak memblokir permintaan karena *Mixed Content*. Pastikan layanan backend Rust di VPS berjalan di balik Nginx HTTPS dan merespons `GET /api/health` dengan `{"status":"ok"}`.

---

## 6. Build & Pratinjau Lokal Sebelum Push

```powershell
# Jalankan server development (proxy /api -> http://localhost:5000/api)
npm.cmd run dev

# Cek ESLint & unit test
npm.cmd run lint
node --test tests/customerPresenter.test.mjs tests/waitingPresenters.test.mjs

# Uji static export lokal ke folder out/
npm.cmd run build
```

---

## 7. Checklist Verifikasi Setelah Deploy ke Cloudflare Pages

- [ ] Buka `https://<domain-cloudflare>/` — halaman karcis login tampil rapi tanpa error konsol dan tanpa kedipan menu utama.
- [ ] Uji **Lanjutkan dengan Google** → kembali ke `/auth/callback/` → masuk ke **Lengkapi Profil** / **Menu Utama**.
- [ ] Uji **Daftar Akun** (email + username) → email verifikasi mengarah ke `/auth/callback/` → login berhasil menggunakan **Nama Pengguna** dan **Email**.
- [ ] Uji **Lupa Password** → tautan email mengarah ke `/auth/reset/` → simpan password baru berhasil.
- [ ] Uji **Checkout**, tombol **Salin Format & Buka WhatsApp** (`+62 851-8170-0991`), dan halaman **Lihat Riwayat Pesanan** (matriks kasbon & cash tampil).
- [ ] Buka `https://<domain-cloudflare>/ogi/` — portal admin dapat login, termasuk tab **Analitik ML**.

---

## Referensi Resmi
- [Deploy static Next.js di Cloudflare Pages](https://developers.cloudflare.com/pages/framework-guides/nextjs/deploy-a-static-nextjs-site/)
- [Next.js Static Exports](https://nextjs.org/docs/app/guides/static-exports)
- [Supabase Auth Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls)


## Prasyarat perbaikan v6 Desember 2026

Terapkan migrasi backend 013 setelah 009?012 sebelum menjalankan frontend/backend terbaru. Checkout pelanggan memakai sesi yang diperbarui otomatis; pesanan tertunda dipisahkan per customer_id. Data browser lama tanpa pemilik tidak otomatis dikaitkan ke akun login. Jalankan npm.cmd test, npm.cmd run lint, dan npm.cmd run build sebelum unggah hasil out/. Detail transisi dan UAT: ../docs/PANDUAN_OPERASIONAL_V6.md bagian 8.
