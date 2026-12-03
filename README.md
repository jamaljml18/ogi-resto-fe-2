# Ogi Resto Frontend (Next.js)

Aplikasi web pelanggan dan portal admin untuk layanan katering harian **Ogi Resto**, dibangun dengan **Next.js 16.5 (App Router)** dan **React 19** bergaya visual *Artisanal Heritage*.

> Untuk penjelasan teknis mendalam mengenai arsitektur FE & BE, diagram komunikasi API, dan struktur data lengkap, lihat **[../backend/docs/ARCHITECTURE.md](../backend/docs/ARCHITECTURE.md)**.

## Gambaran Umum Fitur

### 1. Halaman Pelanggan (`/`)
- **Pembuka Editorial (*Welcome Intro*)**: Tampilan sambutan singkat Ogi Resto yang dapat dilewati kapan saja (otomatis dilewati bila `prefers-reduced-motion` aktif atau terdapat pembayaran yang sedang ditunggu).
- **Pemilihan Hari & Katalog Menu**: Menu otomatis mengikuti tanggal/hari WIB (`Asia/Jakarta`) dengan kategori *Karbohidrat*, *Sayur*, *Lauk*, dan *Alat Makan* beserta ikon khusus.
- **Keranjang Mengambang & Mini-Cart**: Pratinjau pesanan langsung dengan kontrol tambah/kurang porsi sebelum checkout.
- **Checkout Cash/Transfer & Kasbon**:
  - **Kasbon** langsung tercatat ke daftar pesanan.
  - **Cash/Transfer** menampilkan nomor rekening BCA, panduan format `/bayar`, tautan grup WhatsApp, dan pemantauan status pembayaran otomatis hingga terkonfirmasi lunas.

### 2. Portal Admin (`/ogi`)
- **Menu & Jadwal**: Kelola daftar menu, harga satuan, kategori, serta ketersediaan harian Senin–Minggu.
- **Riwayat Pesanan & Laporan CSV**: Statistik penjualan, filter periode/perusahaan/divisi/lokasi, mode rincian maupun ringkasan per pemesan, edit menu & nama pelanggan, serta unduh laporan CSV.
- **Menunggu Pembayaran**: Konfirmasi pembayaran Cash secara manual atau batalkan pesanan yang belum dibayar.
- **Kasbon Bulanan**: Matriks konsumsi harian per karyawan, filter periode, penandaan status lunas, edit nama karyawan per periode (tersinkron ke Riwayat Pesanan & CSV), serta ekspor CSV kasbon.
- **Riwayat Pembayaran**: Pencatatan pembayaran manual maupun dari WhatsApp, edit data/nama langsung di tabel, filter, dan hapus aman (*soft delete*).

## Arsitektur Singkat (MVP)

Frontend memisahkan kode ke dalam tiga lapisan di bawah `app/`:

```text
app/
├── page.js          # Halaman pelanggan (/)
├── ogi/page.js      # Portal admin (/ogi)
├── models/          # Komunikasi HTTP (apiClient), formatter, & logika data
├── presenters/      # React hooks pengelola state, polling, & validasi aksi
├── views/           # Komponen UI pelanggan & admin (views/admin/)
└── globals.css      # Sistem desain, responsivitas HP/desktop, & animasi
```

Seluruh komunikasi data mengikuti alur **View → Presenter → Model (`apiClient`) → Backend Rust API**. Browser tidak pernah mengakses Supabase secara langsung dan tidak menyimpan kredensial rahasia.

## Konfigurasi & Menjalankan

Gunakan **Node.js 22+** (atau **Bun**). Salin `.env.example` menjadi `.env.local`:

```dotenv
NEXT_PUBLIC_API_URL=/api
```

- Saat development (`dev`), `/api` otomatis diteruskan ke backend lokal `http://localhost:5000`.
- Saat deploy terpisah (Netlify/Vercel static export), arahkan `NEXT_PUBLIC_API_URL` ke URL backend publik berakhiran `/api`, lalu jalankan build ulang.

```powershell
# Instalasi dependensi
npm.cmd ci
# atau: bun install

# Menjalankan server development (http://localhost:3000 & /ogi)
npm.cmd run dev
# atau: bun run dev

# Build static export ke folder out/
npm.cmd run build

# Pratinjau hasil build statis lokal
npm.cmd run start
```

## Pengujian & Pemeriksaan Kualitas

```powershell
npm.cmd test        # Unit & presenter tests
npm.cmd run lint    # ESLint
```

Panduan deployment lengkap tersedia di [DEPLOYMENT.md](DEPLOYMENT.md).
