# Ogi Resto Frontend (v6 — Next.js 16 + React 19)

Aplikasi web pelanggan dan portal admin **Ogi Resto v6**, dibangun dengan **Next.js 16.5 (App Router, Static Export)** dan **React 19** dalam tema visual buku menu *Artisanal Heritage*. Versi 6 menghadirkan autentikasi pelanggan (**Google OAuth PKCE & Email/Username**), profil identitas persisten, **Riwayat Pesanan & Kasbon pelanggan**, **Rekomendasi Menu Personal**, konfirmasi **WhatsApp Pribadi**, serta dashboard **Analitik ML** di portal admin `/ogi`.

---

## 1. Fitur Utama

### A. Autentikasi & Profil Pelanggan
- **Alur Masuk Berlapis Tanpa Kedipan Menu**:
  `WelcomeIntro` → cek sesi aktif → jika belum login tampil **Karcis Masuk / Daftar** (dengan animasi tangan pelayan di atas meja makan) → jika profil belum lengkap tampil **Lengkapi Profil** → masuk ke **Buku Menu Utama**.
- **Google OAuth 2.0 (PKCE `S256`)**: Kompatibel penuh dengan **Static Export** (`output: 'export'`, `trailingSlash: true`) melalui halaman klien `/auth/callback/`, lengkap dengan deduplikasi React Strict Mode (`inFlightPkceByCode`) dan pemetaan pesan error ramah.
- **Email / Nama Pengguna & Password**:
  - Daftar akun baru dengan **Nama Lengkap**, **Nama Pengguna (Username)** unik, **Email**, dan **Password** (wajib verifikasi email via Supabase Auth).
  - Login menggunakan **Email atau Nama Pengguna** (resolusi username dilakukan aman di backend Rust).
  - **Lupa Password**, **Reset Password** (`/auth/reset/`), **Kirim Ulang Verifikasi**, serta pengaman otomatis jika tautan email Supabase jatuh ke `/`.
- **Profil Identitas Tetap**:
  - Menyimpan Nama Lengkap, Username opsional, Perusahaan (default `PT BMT`), Divisi terkelola, dan Lokasi Pengantaran default.
  - Checkout mengambil identitas terverifikasi secara otomatis tanpa mengetik ulang, dilengkapi tombol **Ubah Profil Saya** di dropdown akun header dan *floating toast* burgundy Heritage di pojok kanan bawah (otomatis hilang dalam 4,5 detik, seragam dengan toast admin).

### B. Pengalaman Buku Menu & Riwayat Pesanan Pelanggan (`/`)
- **Buku Menu Fisik 60fps**: Sampul kulit burgundy dengan jahitan emas, baut kuningan (*Chicago binding screws*), tumpukan tepi kertas, pita pembatas kembar, animasi buka halaman 3D, dan optimasi performa (`React.memo`, penghapusan `background-attachment: fixed` & `backdrop-filter` berat).
- **Jadwal Harian & Pre-Order (`Asia/Jakarta`)**: Pesan Hari Ini (tudung saji hangat), Pre-Order Besok, dan Pre-Order Bebas.
- **Rekomendasi untuk Anda**: Terpadu di halaman menu utama (aktif saat tab `Semua` tanpa pencarian), menyajikan rekomendasi personal (Item-CF / ALS) atau fallback *Populer Hari Ini* sesuai ketersediaan hari yang dipilih, lengkap dengan pelacakan event ter-deduplikasi (`impression`, `click`, `add_to_cart`) dan animasi parabola *fly-to-cart*.
- **Lihat Riwayat Pesanan ↔ Pesan Makanan**:
  - Diakses dari dropdown profil di kanan atas dengan animasi membalik halaman buku 3D (tanpa daun).
  - Tata letak responsif penuh untuk desktop & HP: header dan tombol aksi tersusun vertikal rapi di layar sempit, pemilih bulan/tahun 2 kolom, pill filter metode pembayaran geser horizontal, 3 kartu ringkasan (Total Kasbon + status lunas/belum bayar, Cash/Transfer Lunas, Menunggu Konfirmasi), **Matriks Harian Bulanan** (`KB: 14k`, `CS: 15k`, `Tunggu: 15k`), serta daftar rincian item per transaksi.
- **Konfirmasi WhatsApp Pribadi (`+62 851-8170-0991`)**: Tombol **Salin Format & Buka WhatsApp** (`https://wa.me/6285181700991`) disertai panduan melampirkan foto bukti transfer dan menempelkan caption 4 baris.

### C. Portal Admin Standalone (`/ogi`)
- **Tampilan Standalone Tanpa Buku Menu di Belakang**:
  - Rute `/ogi` merender latar meja makan (`TabletopBackdrop`) seperti halaman login pelanggan tanpa menampilkan buku menu makanan di belakangnya.
  - Halaman **Autentikasi Admin** (`AdminLoginView`) hadir dalam desain **Karcis Pengelola (`OGI-ADM`)** lengkap dengan takik karcis kiri–kanan, garis sobekan perforasi, animasi tangan pelayan, tombol **Masuk ke Panel Admin** full-width, serta tombol **Kembali ke Login Pelanggan** di bagian bawah karcis.
  - Klik **Keluar** atau tombol tutup pada header Panel Admin langsung menghapus sesi admin dan mengembalikan pengguna ke **Halaman Login Admin** (tidak pernah menjatuhkan pengguna ke menu utama tanpa autentikasi).
- **Manajemen Operasional Lengkap**: Seluruh fitur v5 dipertahankan (**Menu & Jadwal**, **Riwayat Pesanan & CSV**, **Menunggu Pembayaran**, **Kasbon Bulanan**, dan **Riwayat Pembayaran**).
- **Tab Analitik ML Responsif (`AdminMlInsightsView`)**:
  - Ringkasan segmen pelanggan **RFM K-Means** (jumlah pelanggan, karakteristik segmen, chip metadata periode/versi/silhouette, pencarian & filter segmen, serta kondisi *Belum Cukup Data*).
  - Ringkasan performa **Rekomendasi Menu** (menu paling sering direkomendasikan, minat menu per segmen, 4 kartu KPI funnel *Tayangan → Klik/CTR → Tambah Keranjang/ATC → Pembelian/Konversi*, dan perbandingan evaluasi offline vs *Popularity Baseline*).
  - Responsif penuh lintas layar: tabel desktop/tablet dibungkus `AdminTableViewport` (scroll horizontal & kontrol zoom) dan otomatis beralih menjadi daftar kartu mobile rapi pada lebar layar `≤ 720px`.

---

## 2. Arsitektur & Struktur Folder (MVP)

Frontend menggunakan pola **Model – View – Presenter** di bawah `app/`:

```text
frontend/
├── next.config.mjs                    # Static export (output: 'export', trailingSlash: true) & proxy /api dev
├── app/
│   ├── page.js                        # Halaman pelanggan (/)
│   ├── ogi/page.js                    # Portal admin standalone (/ogi) tanpa buku menu di belakang
│   ├── auth/
│   │   ├── callback/page.js           # Callback OAuth Google PKCE & verifikasi email (/auth/callback/)
│   │   └── reset/page.js              # Halaman atur password baru (/auth/reset/)
│   ├── models/
│   │   ├── apiClient.js               # Klien HTTP terpusat ke Backend Rust
│   │   ├── customerAuthModel.js       # Supabase Auth client (PKCE, login/register, reset, refresh, logout)
│   │   ├── customerModel.js           # Endpoint profil, riwayat pesanan, rekomendasi, & ML admin
│   │   ├── whatsappConfig.js          # Konfigurasi nomor WA pribadi (+62 851-8170-0991) & formatter 4 baris
│   │   └── orderModel.js, menuModel.js, adminModel.js, initialData.js
│   ├── presenters/
│   │   ├── useCustomerAuthPresenter.js # Manajemen sesi JWT, auto-refresh, hash guard, profil & toast
│   │   ├── useCustomerOrderPresenter.js # Katalog, keranjang, atribusi rekomendasi, checkout terverifikasi
│   │   └── useCateringPresenter.js, useOrderSchedulePresenter.js, usePaymentHistoryPresenter.js
│   ├── views/
│   │   ├── CateringView.js            # Orkestrasi gerbang auth, mode standalone /ogi, buku menu, flip halaman, & toast
│   │   ├── CustomerAuthView.js        # Karcis Masuk / Daftar / Lupa Password
│   │   ├── CustomerProfileModalView.js # Gerbang Lengkapi Profil & modal Ubah Profil
│   │   ├── CustomerOrderHistoryView.js # Halaman Riwayat Pesanan & Matriks Kasbon Bulanan pelanggan responsif
│   │   ├── RecommendationsSectionView.js # Bagian Rekomendasi untuk Anda + fly-to-cart + tracking event
│   │   ├── HeaderView.js              # Brand, WA Bayar, No. Rek, & dropdown akun pelanggan responsif
│   │   ├── ServerHandTicketStage.js   # Ilustrasi meja makan & animasi tangan pelayan karcis (pelanggan & admin)
│   │   ├── TabletopBackdrop.js        # Ilustrasi meja jati & properti makan (memoized)
│   │   └── admin/                     # Portal Admin termasuk AdminLoginView.js (karcis) & AdminMlInsightsView.js (responsif)
│   └── globals.css                    # Sistem desain heritage, buku fisik 3D, responsivitas HP/desktop
├── tests/                             # Unit tests presenter (Node test runner)
└── .env.example                       # Template konfigurasi environment
```

### Alur Data & Keamanan
- Browser **hanya** menggunakan `NEXT_PUBLIC_SUPABASE_ANON_KEY` untuk autentikasi klien (OAuth PKCE, reset, refresh, logout).
- Seluruh operasi data bisnis (profil, riwayat pesanan, checkout, rekomendasi, admin) melewati **Backend Rust** dengan header `Authorization: Bearer <token>`. Kunci `service_role` **tidak pernah** berada di frontend.

---

## 3. Konfigurasi Environment

Prasyarat: **Node.js 22+**. Salin `.env.example` menjadi `.env.local`:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_CUSTOMER_AUTH_ENABLED=true
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Ya | Alamat REST API Backend Rust (`/api`). Saat dev otomatis diteruskan ke `http://localhost:5000/api`. |
| `NEXT_PUBLIC_CUSTOMER_AUTH_ENABLED` | Opsional | Aktifkan gerbang login pelanggan (`true` / `false`). Otomatis aktif jika env Supabase terisi. |
| `NEXT_PUBLIC_SUPABASE_URL` | Ya (Auth) | URL project Supabase (`https://<PROJECT_REF>.supabase.co`). |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Ya (Auth) | Publishable / `anon` key Supabase (publik). |

> **Penting untuk Static Export**: Variabel `NEXT_PUBLIC_*` ditanamkan pada saat `npm.cmd run build`. Pastikan seluruh variabel produksi sudah terisi di platform hosting (misalnya Cloudflare Pages) sebelum menjalankan build.

---

## 4. Menjalankan, Build, & Pengujian

```powershell
# 1. Instalasi dependensi
npm.cmd ci

# 2. Server development (http://localhost:3000 dan http://localhost:3000/ogi)
npm.cmd run dev

# 3. Build produksi static export ke folder out/
npm.cmd run build

# 4. Pemeriksaan lint (ESLint)
npm.cmd run lint

# 5. Unit test presenter
node --test tests/customerPresenter.test.mjs tests/waitingPresenters.test.mjs
```

### Pengaturan OAuth Google & Redirect URL
Untuk panduan lengkap konfigurasi Google Cloud Console, Supabase Dashboard (`/auth/callback/` & `/auth/reset/`), serta peta file & baris kode autentikasi, lihat dokumen `docs/MODUL_MENGGUNAKAN_GOOGLE_AUTH.md` dan `DEPLOYMENT.md`.
