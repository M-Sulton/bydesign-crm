# Spesifikasi Teknis (Spec) By Design Works CRM

## 1. Gambaran Sistem

**By Design Works CRM** adalah aplikasi web *full-stack* terpadu untuk mengelola siklus hidup prospek, klien, proyek renovasi, operasional workshop/situs, penawaran harga, jadwal tindak lanjut, dan hak akses tim pada **By Design Works Singapore**.

### Tech Stack

| Lapisan | Teknologi |
| --- | --- |
| Backend Framework | Laravel for Go (`go.laravel.com v0.4.0`) di atas `net/http` |
| Bahasa Backend | Go `1.27.5` |
| Database | SQLite pure-Go (`modernc.org/sqlite`, tanpa dependensi CGO) di `storage/database.sqlite` |
| Adapter SPA | Inertia.js v3 (`go.laravel.com/inertia` + `@inertiajs/react ^3.8.0`) |
| Frontend UI | React 19, TypeScript 5.9, Tailwind CSS v4 (`@tailwindcss/vite`) |
| Build & Lint | Vite Plus (`vp build`, `vp check`) |
| Pengujian | `go test ./tests/feature/...` menggunakan `laraveltest.New(t)` dan `RefreshDatabase` |

## 2. Daftar Modul & Route Lengkap

Seluruh route web terdaftar di `routes/web.go`. Route terproteksi menggunakan middleware `auth.Authenticate{}`.

| Method | URI | Name | Handler | Akses | Fungsi |
| --- | --- | --- | --- | --- | --- |
| `GET` | `/up` | - | Health check | Publik | Pemeriksaan hidup server |
| `GET` | `/api/version` | - | `routes.version` | Publik | Versi Laravel Go JSON |
| `GET` | `/` | `home` | Closure | Publik | Redirect ke `/dashboard` jika login, `/login` jika guest |
| `GET` | `/enquire` | `enquire.create` | `enquiries.Create` | Publik | Formulir brief proyek & upload *floorplan* |
| `POST` | `/enquire` | `enquire.store` | `enquiries.Store` | Publik | Simpan lead baru + file *floorplan* + aktivitas H+1 |
| `GET` | `/login` | `login` | `sessions.Create` | Guest only | Halaman login studio |
| `POST` | `/login` | - | `sessions.Store` | Guest only | Proses login ter-throttle (8 percobaan/menit) |
| `GET` | `/register` | `register` | `registrations.Create` | Guest only | Formulir registrasi anggota tim |
| `POST` | `/register` | - | `registrations.Store` | Guest only | Buat akun (`designer` / `staff`) dan auto-login |
| `POST` | `/logout` | `logout` | `sessions.Destroy` | Auth | Hapus session, putar CSRF, hapus histori Inertia |
| `GET` | `/dashboard` | `dashboard` | `dashboard.Show` | Auth | KPI studio, nilai pipeline per stage, proyek aktif, tugas terdekat |
| `GET` | `/leads` | `leads.index` | `leads.Index` | Auth | Daftar/board lead dengan pencarian & filter |
| `POST` | `/leads` | `leads.store` | `leads.Store` | Admin/Mgr/ID | Tambah lead baru |
| `PUT` | `/leads/{lead}` | `leads.update` | `leads.Update` | Admin/Mgr/ID* | Edit lead (*ID hanya yang ditugaskan kepadanya) |
| `DELETE` | `/leads/{lead}` | `leads.destroy` | `leads.Destroy` | Admin/Mgr | Hapus lead |
| `POST` | `/leads/{lead}/convert` | `leads.convert` | `leadconversions.Store` | Admin/Mgr/ID | Konversi transaksional lead -> client + project |
| `GET` | `/leads/export` | `leads.export` | `leadexports.Show` | Auth | Unduh CSV seluruh lead (`by-design-works-leads.csv`) |
| `GET` | `/leads/{lead}/floorplan` | `leads.floorplan` | `leadfloorplans.Show` | Auth | Unduh lampiran *floorplan* dari `storage/floorplans/` |
| `GET` | `/clients` | `clients.index` | `clients.Index` | Auth | Daftar klien & total nilai kontrak |
| `POST` | `/clients` | `clients.store` | `clients.Store` | Admin/Mgr/ID | Tambah klien |
| `GET` | `/clients/{client}` | `clients.show` | `clients.Show` | Auth | Detail klien beserta proyek, quote, dan aktivitas |
| `PUT` | `/clients/{client}` | `clients.update` | `clients.Update` | Admin/Mgr/ID | Edit profil klien |
| `DELETE` | `/clients/{client}` | `clients.destroy` | `clients.Destroy` | Admin | Hapus klien |
| `GET` | `/projects` | `projects.index` | `projects.Index` | Auth | Katalog kartu proyek & filter spesifikasi (CCTV/E0/Smart Home) |
| `POST` | `/projects` | `projects.store` | `projects.Store` | Admin/Mgr/ID | Tambah proyek baru |
| `GET` | `/projects/{project}` | `projects.show` | `projects.Show` | Auth | Dossier proyek, milestone interaktif, quote, dan log |
| `PUT` | `/projects/{project}` | `projects.update` | `projects.Update` | Admin/Mgr/ID | Edit proyek |
| `DELETE` | `/projects/{project}` | `projects.destroy` | `projects.Destroy` | Admin | Hapus proyek |
| `POST` | `/projects/{project}/milestones` | `projects.milestones.store` | `projectmilestones.Store` | Semua Auth | Tambah milestone & hitung ulang progres |
| `PUT` | `/projects/{project}/milestones/{milestone}` | `projects.milestones.update` | `projectmilestones.Update` | Semua Auth | Toggle status selesai & hitung ulang progres |
| `DELETE` | `/projects/{project}/milestones/{milestone}` | `projects.milestones.destroy` | `projectmilestones.Destroy` | Admin/Mgr/ID | Hapus milestone & hitung ulang progres |
| `GET` | `/site-ops` | `siteops.index` | `projectsiteops.Index` | Auth | Dasbor CCTV, workshop carpentry E0, dan smart home |
| `PUT` | `/site-ops/{project}` | `siteops.update` | `projectsiteops.Update` | Semua Auth | Perbarui status CCTV, privasi, E0 cert, dan carpentry |
| `GET` | `/quotations` | `quotations.index` | `quotations.Index` | Auth | Daftar penawaran & builder multi-item GST 9% |
| `POST` | `/quotations` | `quotations.store` | `quotations.Store` | Admin/Mgr/ID | Simpan penawaran baru (Approve khusus Admin/Mgr) |
| `GET` | `/quotations/{quotation}` | `quotations.show` | `quotations.Show` | Auth | Tampilan cetak PDF penawaran resmi By Design Works |
| `PUT` | `/quotations/{quotation}` | `quotations.update` | `quotations.Update` | Admin/Mgr/ID | Perbarui status atau line item penawaran |
| `DELETE` | `/quotations/{quotation}` | `quotations.destroy` | `quotations.Destroy` | Admin | Hapus penawaran |
| `GET` | `/activities` | `activities.index` | `activities.Index` | Auth | Daftar jadwal dengan tab Open/Overdue/Today/Upcoming/Completed |
| `POST` | `/activities` | `activities.store` | `activities.Store` | Semua Auth | Jadwalkan panggilan, WhatsApp, visit, atau inspeksi |
| `PUT` | `/activities/{activity}` | `activities.update` | `activities.Update` | Semua Auth | Toggle selesai/buka kembali aktivitas |
| `DELETE` | `/activities/{activity}` | `activities.destroy` | `activities.Destroy` | Admin/Mgr/ID | Hapus aktivitas |
| `GET` | `/team` | `team.index` | `team.Index` | Admin | Manajemen pengguna dan deskripsi multirole |
| `POST` | `/team` | `team.store` | `team.Store` | Admin | Tambah anggota tim |
| `PUT` | `/team/{member}` | `team.update` | `team.Update` | Admin | Edit role, status aktif, profil, atau password anggota |
| `DELETE` | `/team/{member}` | `team.destroy` | `team.Destroy` | Admin | Hapus anggota tim |

## 3. Identitas Brand & Aset (`bydesignworks.com`)

Palet warna dan font diambil langsung dari stylesheet live `https://bydesignworks.com/wp-content/themes/aalto/assets/css/style_dynamic.css` dan disimpan di [DESIGN.md](../DESIGN.md) serta `resources/css/app.css`:

- **Slate Charcoal (`#41484f`)**: Warna navigasi kiri, heading utama, tombol aksi primer.
- **Deep Slate (`#2f353b`)**: Hover/aktif navigasi dan lapisan kontras pada foto hero.
- **Champagne Brass (`#cbb18d`)**: Wordmark `BY DESIGN`, aksen pada permukaan gelap, dan penanda fokus (dipasangkan dengan `#7d6440` di atas permukaan terang agar lulus rasio kontras WCAG AA).
- **Heritage Navy (`#17334f`)**: Konteks finansial, izin HDB/MCST, dan penanda smart home.
- **Warm Alabaster (`#f4f3ef`) & Pure White (`#ffffff`)**: Kanvas kerja siang hari yang tenang dan tajam.
- **Cool Stone (`#bcbec0` / `#d8d6d1`)**: Garis pembatas arsitektural tipis.

Seluruh **20 aset gambar asli** diunduh dan disajikan secara lokal dari `public/images/brand/`:
- Logo & identitas: `logo-bydesign-50.png`, `logo-bydesign-30.png`, `site-icon.png`, `casetrust-hdb.png`.
- Hero & konsultasi: `hero-living-1.jpg`, `hero-living-2.jpg`, `hero-living-3.jpg`, `hero-minimalist.jpg`, `blueprint-consult.jpg`, `studio-about.jpg`.
- Sampul Site Ops: `cover-cctv.png`, `cover-smart-home.png`.
- Portofolio proyek: `proj-boon-lay-japandi.jpg`, `proj-botanique-bartley.jpg`, `proj-punggol-central.jpg`, `proj-tampines-bto.jpg`, `proj-sceneca-residence.jpg`, `proj-bartley-walk.jpg`, `proj-the-quintet.jpg`, `proj-zyanya.jpg`.

## 4. Validasi & Keamanan Unggahan Floorplan

`handlers/enquiries/enquiries.go` membatasi unggahan file *floorplan*:
- Ukuran maksimum **10 MB**.
- Verifikasi MIME berbasis byte konten (`upload.ContentType()`), hanya menerima `application/pdf`, `image/jpeg`, `image/png`, dan `image/webp`.
- Nama file di disk diacak dengan UUID di `storage/floorplans/` sehingga kebal dari *path traversal*.
- Pengunduhan melalui `GET /leads/{lead}/floorplan` memvalidasi prefix `storage/floorplans/` setelah `filepath.Clean` dan mewajibkan login.

## 5. Konfigurasi Skill Anti-AI-Slop

Delapan skill anti-AI-slop dari GitHub telah dipasang di `.agents/skills/`:

| Skill | Sumber Repository | Peran |
| --- | --- | --- |
| `frontend-design` | `anthropics/skills` | Arah visual sengaja, tipografi editorial, menghindari layout template |
| `impeccable` | `pbakaus/impeccable` | Kosakata desain, `craft-floor.md`, audit aksesibilitas & kontras |
| `hallmark` | `Nutlope/hallmark` | Batas kualitas anti-slop, disiplin token CSS & state interaktif |
| `antislop` | `miqdadbadjuber/anti-slop` | Rulebook inti R-01 sampai R-40 |
| `antislop-ui` | `miqdadbadjuber/anti-slop` | Filter visual (tanpa gradien ungu, *nested boxes*, kartu klon) |
| `antislop-copywriting` | `miqdadbadjuber/anti-slop` | Copy ringkas, tanpa em dash, tanpa klaim fiktif atau buzzword AI |
| `antislop-code` | `miqdadbadjuber/anti-slop` | Komentar kode bernilai saja, tanpa narasi baris demi baris |
| `antislop-layoutmobile` | `miqdadbadjuber/anti-slop` | Reflow responsif dari 390px ke desktop tanpa overflow horizontal |

File `.agents/**` dikecualikan dari `lint.ignorePatterns` dan `fmt.ignorePatterns` di `vite.config.ts` agar kode vendor skill tidak diubah saat `npm run check:fix`.

## 6. Struktur Direktori Utama

```text
bootstrap/app.go         # Wiring routes, middleware auth & Inertia, driver SQLite, seeders
routes/web.go            # Definisi route web & proteksi middleware
models/user.go           # Model User, Users provider, dan ability policies RBAC
models/crm.go            # Enum domain, Client, Lead, Project, Milestone, Quotation, Activity
handlers/                # Resource handlers (sessions, registrations, dashboard, leads, leadconversions, leadexports, leadfloorplans, clients, projects, projectmilestones, projectsiteops, quotations, activities, team, enquiries)
database/migrations/     # 11 migrasi forward-only
database/seeders/        # Seeder idempoten (4 akun multirole + data studio Singapura)
resources/css/app.css    # Token brand Tailwind v4 & CSS print
resources/js/layouts/    # AppLayout (sidebar slate charcoal + drawer mobile)
resources/js/components/ # UI primitives & drafting SVG icons
resources/js/pages/      # 14 halaman Inertia React + Error page
public/images/brand/     # 20 aset asli bydesignworks.com
tests/feature/           # Feature test Go (auth, RBAC, registrasi, konversi lead, CSV, GST 9%)
docs/                    # Dokumentasi workflow, spec, auth, dan db schema
```
