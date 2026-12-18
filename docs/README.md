# Dokumentasi By Design Works CRM

Dokumentasi teknis dan operasional untuk **By Design Works CRM**, aplikasi CRM studio desain dan bangun interior berbasis **Laravel for Go (`go.laravel.com v0.4.0`)**, **Inertia v3**, **React 19**, **TypeScript**, **Tailwind CSS v4**, dan **SQLite pure-Go**.

## Daftar Dokumen

| Dokumen | Isi |
| --- | --- |
| [how-to-run.md](./how-to-run.md) | Panduan perintah CMD/PowerShell untuk menjalankan, build, migrate, test, dan troubleshooting proyek |
| [workflow.md](./workflow.md) | Alur kerja bisnis dari website enquiry (`bydesignworks.com/enquire`) hingga konversi klien, eksekusi proyek, Site Ops CCTV/E0, penawaran GST 9%, dan handover |
| [spec.md](./spec.md) | Spesifikasi fungsional, arsitektur sistem, daftar route lengkap, integrasi aset/warna brand `bydesignworks.com`, dan setup skill anti-AI-slop |
| [auth.md](./auth.md) | Mekanisme autentikasi session (`auth.Session`), login username/email, self-registration aman, matriks akses multirole (RBAC), dan kredensial awal |
| [db-schema.md](./db-schema.md) | Diagram ER, daftar 11 migrasi forward-only, detail seluruh tabel/kolom/foreign key, penyimpanan nilai SGD dalam sen, serta strategi seeding |

## Referensi Desain & Konvensi

- [DESIGN.md](../DESIGN.md): Token warna, tipografi, radius, elevasi, dan disiplin anti-slop UI.
- [AGENTS.md](../AGENTS.md): Tata letak proyek, perintah utama, dan konvensi kode Laravel for Go.

## Ringkasan Perintah

```powershell
# Menjalankan migrasi ulang dan seed data awal
go run . migrate:fresh --seed --force

# Membangun binary server
go build -o storage/crm.exe .

# Menjalankan server produksi/lokal
.\storage\crm.exe serve

# Menjalankan pemeriksaan backend dan frontend
go vet ./...
go test -v ./tests/feature/...
npm run types:check
npm run check
npm run build
```

Akses default lokal: `http://127.0.0.1:8000` (kredensial login diatur melalui file `.env` lokal yang di-gitignore).
