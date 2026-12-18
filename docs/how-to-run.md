# Panduan Menjalankan Proyek (How to Run)

Panduan perintah Command Prompt (`cmd`) dan PowerShell untuk menjalankan **By Design Works CRM** di Windows.

## 1. Prasyarat

- **Go 1.27+** (terpasang di `C:\Program Files\Go\bin\go.exe`)
- **Node.js 22+** & `npm`
- **SQLite**: tidak perlu install server database terpisah karena proyek memakai driver pure-Go (`storage/database.sqlite`).

## 2. Quick Start (Binary Sudah Terbuild)

Jika `storage\crm.exe` dan `storage\database.sqlite` sudah tersedia, cukup buka **CMD**:

```bat
cd /d D:\Example-CRM
storage\crm.exe serve
```

Atau langsung lewat `go run`:

```bat
cd /d D:\Example-CRM
go run . serve
```

Buka di browser:
- Login CRM: `http://127.0.0.1:8000/login`
- Dashboard CRM: `http://127.0.0.1:8000/dashboard`
- Formulir Enquiry Publik: `http://127.0.0.1:8000/enquire`
- Health Check: `http://127.0.0.1:8000/up`

Tekan `Ctrl + C` di terminal untuk menghentikan server.

## 3. Setup Ulang dari Nol (Clone / Reset Bersih)

Jalankan di **CMD**:

```bat
cd /d D:\Example-CRM

:: 1. Install dependensi Go & Node.js
go mod tidy
npm install

:: 2. Siapkan file environment & APP_KEY (jika .env belum ada)
if not exist .env copy .env.example .env
go run . key:generate

:: 3. Build aset frontend (Inertia + React + Tailwind)
npm run build

:: 4. Migrasi & seed database SQLite
go run . migrate:fresh --seed --force

:: 5. Compile binary server lalu jalankan
go build -o storage\crm.exe .
storage\crm.exe serve
```

> Catatan: pada `.env`, pastikan `DATABASE_URL=sqlite:storage/database.sqlite`.

## 4. Mode Development (Hot Reload)

Untuk mengembangkan backend dan frontend secara bersamaan dengan reload otomatis:

```bat
cd /d D:\Example-CRM
npm run dev
```

Perintah di atas menjalankan 3 proses sekaligus (`server` Go via Air, `queue` worker, dan `vite` dev server). Jika hanya ingin menjalankan masing-masing di jendela CMD terpisah:

```bat
:: Terminal 1: Backend Go
npm run dev:server

:: Terminal 2: Frontend Vite
npm run dev:vite
```

## 5. Perintah Database & Utilitas Lain

```bat
:: Jalankan migrasi baru tanpa menghapus data lama
go run . migrate

:: Reset total semua tabel & isi ulang data demo
go run . migrate:fresh --seed --force

:: Jalankan seeder saja
go run . db:seed

:: Lihat daftar seluruh route terdaftar
go run . route:list
```

Jika sudah membuild `storage\crm.exe`, semua perintah di atas juga bisa dijalankan lebih cepat dengan mengganti `go run .` menjadi `storage\crm.exe`, contoh:

```bat
storage\crm.exe route:list
storage\crm.exe migrate:fresh --seed --force
```

## 6. Pengujian & Pengecekan Kualitas

```bat
:: Cek & test backend Go
go vet ./...
go test -v ./tests/feature/...

:: Cek tipe, lint/format, dan build frontend
npm run types:check
npm run check
npm run build
```

Untuk merapikan format frontend otomatis:

```bat
npm run check:fix
```

## 7. Akun Login Bawaan (Seeded Accounts)

Password akun seed dikonfigurasi melalui file `.env` lokal (di-gitignore agar kredensial tidak masuk Git):

| Role | Label | Username Env | Password Env |
| --- | --- | --- | --- |
| `admin` | Studio Director | `SEED_ADMIN_USERNAME` | `SEED_ADMIN_PASSWORD` |
| `manager` | Project Manager | `SEED_MANAGER_USERNAME` | `SEED_MANAGER_PASSWORD` |
| `designer` | Interior Designer | `SEED_DESIGNER_USERNAME` | `SEED_DESIGNER_PASSWORD` |
| `staff` | Workshop & Site Staff | `SEED_STAFF_USERNAME` | `SEED_STAFF_PASSWORD` |

Login bisa memakai **username** maupun **email**.

## 8. Troubleshooting CMD Windows

- **`'go' is not recognized`**: Tambahkan Go ke PATH sementara di jendela CMD saat ini (atau restart CMD setelah install Go):
  ```bat
  set PATH=C:\Program Files\Go\bin;%PATH%
  go version
  ```
- **Port `8000` sudah dipakai**: Cek dan hentikan proses yang memakai port `8000`, atau ubah `SERVER_PORT` di `.env`:
  ```bat
  netstat -ano | findstr :8000
  taskkill /PID <PID_NUMBER> /F
  ```
- **Perubahan frontend tidak tampil**: Jalankan ulang `npm run build` (lalu restart `storage\crm.exe serve` bila perlu).
- **Reset jika `APP_KEY` kosong atau error session**: Jalankan `go run . key:generate` lalu restart server.
