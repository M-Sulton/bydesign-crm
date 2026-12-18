# By Design Works CRM

> **Catatan:** Project ini dibuat untuk menjawab sesi interview pada **ByDesign** (**By Design Works Singapore**).

Aplikasi CRM *full-stack* untuk operasional studio desain dan bangun interior (*design & build*), dibangun menggunakan **Laravel for Go (`go.laravel.com v0.4.0`)**, **Inertia.js v3**, **React 19**, **TypeScript**, **Tailwind CSS v4**, dan **SQLite pure-Go**.

- **Live Demo:** https://crm.tonhermes.web.id
- **Referensi Brand:** https://bydesignworks.com/

## Fitur Utama

- **Autentikasi & Multirole (RBAC):** Login via username atau email, *remember me*, registrasi mandiri (terbatas ke role `designer` / `staff`), *rate limiting* percobaan login, dan otorisasi berbasis policy untuk 4 peran (`admin`, `manager`, `designer`, `staff`).
- **Public Enquiry Form (`/enquire`):** Formulir brief proyek untuk pemilik properti lengkap dengan unggahan *floorplan* tervalidasi MIME (PDF/JPG/PNG/WebP maks 10 MB) yang langsung masuk ke pipeline lead.
- **Leads & Pipeline (`/leads`):** Tampilan **Table** dan **Stage Board**, filter properti/tahapan, tautan WhatsApp langsung, unduh *floorplan*, ekspor CSV (`/leads/export`), serta konversi transaksional **Lead -> Client + Project**.
- **Clients (`/clients`):** Profil akun residensial & komersial dengan riwayat proyek, penawaran harga, dan log aktivitas.
- **Design & Build Projects (`/projects`):** Katalog portofolio dengan foto proyek, izin HDB/MCST, progress otomatis berbasis checklist milestone, dan filter spesifikasi (`Site CCTV`, `Smart Home`, `E0 Plywood`).
- **Site Ops & Workshop (`/site-ops`):** Monitoring status kamera CCTV situs, verifikasi privasi koridor, antrean produksi workshop carpentry Tuas, dan nomor sertifikat batch E0 plywood.
- **Quotations (`/quotations`):** Pembuat penawaran multi-item dalam integer sen SGD dengan kalkulasi otomatis **Singapore GST 9%**, catatan perlindungan deposit CaseTrust, persetujuan role `admin`/`manager`, dan tampilan cetak PDF (`@media print`).
- **Follow-ups & Schedule (`/activities`):** Penjadwalan panggilan, WhatsApp, kunjungan showroom VERTEX, inspeksi situs, dan *defect check* (`Open`, `Overdue`, `Today`, `Upcoming`, `Completed`).
- **Team & Roles (`/team`):** Manajemen pengguna dan peran khusus `Studio Director` (`admin`).

## Sistem Desain & Anti-AI-Slop

Identitas visual merujuk langsung pada stylesheet dan arsip aset publik `bydesignworks.com`:
- Palet warna: Slate Charcoal (`#41484f`), Deep Slate (`#2f353b`), Champagne Brass (`#cbb18d`), Heritage Navy (`#17334f`), Cool Stone (`#bcbec0`), dan Warm Alabaster (`#f4f3ef`).
- Tipografi: `Cormorant Garamond` (lining tabular numerals) untuk judul dan `Work Sans` untuk antarmuka & data tabel.
- Aturan desain anti-slop dicatat di [DESIGN.md](DESIGN.md), dengan 8 skill referensi di `.agents/skills/`.

## Dokumentasi

- [docs/README.md](docs/README.md): Indeks dokumentasi
- [docs/how-to-run.md](docs/how-to-run.md): Panduan menjalankan proyek di Windows CMD / PowerShell
- [docs/workflow.md](docs/workflow.md): Alur kerja bisnis & diagram Mermaid
- [docs/spec.md](docs/spec.md): Spesifikasi teknis, daftar route, dan keamanan
- [docs/auth.md](docs/auth.md): Autentikasi, session, dan matriks RBAC multirole
- [docs/db-schema.md](docs/db-schema.md): Diagram ER dan spesifikasi skema SQLite

## Menjalankan Secara Lokal

```bash
# 1. Salin environment template dan isi variabel lokal + password seed
cp .env.example .env

# 2. Install dependensi frontend & backend
go mod tidy
npm install

# 3. Buat APP_KEY, build aset, migrasi & seed database SQLite
go run . key:generate
npm run build
go run . migrate:fresh --seed --force

# 4. Build & jalankan server
go build -o storage/crm .
./storage/crm serve
```

> **Keamanan & Kredensial:** File `.env`, database SQLite lokal, binary hasil build, lampiran *floorplan*, dan file kredensial lokal sengaja dikecualikan melalui `.gitignore` dan tidak dipublikasikan ke repository ini. Atur variabel `SEED_*_PASSWORD` di `.env` lokal sebelum menjalankan seeder pertama kali.

## Pengujian

```bash
go vet ./...
go test -v ./tests/feature/...
npm run types:check
npm run check
npm run build
```

## Lisensi

Built on Laravel for Go (MIT License). Aset brand dan referensi domain diadaptasi untuk kebutuhan studi kasus sesi interview ByDesign.
