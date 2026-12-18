# Dokumentasi Autentikasi & Multirole (Auth & RBAC)

Aplikasi menggunakan sistem autentikasi *session-based* bawaan Laravel for Go (`go.laravel.com/auth`) yang sederhana, aman, dan mendukung empat tingkat peran (*multirole*).

## 1. Arsitektur Session & Provider

Dikonfigurasi pada `bootstrap/app.go`:

- Middleware web: `auth.Session[models.User]{Username: "username"}`.
- Custom user provider: `models.Users` (terdaftar di `Options.Users`).
- Driver session: `database` (tabel `sessions`) dengan `SESSION_LIFETIME=240` menit.
- Password hashing: `bcrypt` (`BCRYPT_ROUNDS=12`, otomatis diuji lebih cepat `4` saat `go test`).
- Proteksi riwayat browser: `EncryptHistory: true` pada `inertia.Middleware` dan pemanggilan `inertia.ClearHistory(r)` saat logout sehingga tombol Back browser tidak menampilkan halaman privat setelah keluar.

### Login Menggunakan Username atau Email

`models.Users.FindForLogin` menormalisasi input (`strings.ToLower(strings.TrimSpace(login))`) lalu mencari akun aktif (`is_active = true`) berdasarkan kolom `username` terlebih dahulu, dan jika tidak ditemukan jatuh ke kolom `email`.

```text
Akun dinonaktifkan (is_active = false) otomatis ditolak baik saat login maupun pada request berikutnya via Users.Find().
```

## 2. Akun Bawaan (Seeded Accounts)

Dibuat oleh `database/seeders/seeders.go` secara idempoten (dilewati jika username admin sudah ada). Password dibaca dari environment variable di `.env` lokal (di-gitignore agar tidak pernah masuk repository publik); bila variable kosong, seeder membuat password acak 16 byte.

| Nama | Username (default) | Email | Env Password | Role | Label |
| --- | --- | --- | --- | --- | --- |
| By Design Director | `SEED_ADMIN_USERNAME` (`bydesign`) | `SEED_ADMIN_EMAIL` | `SEED_ADMIN_PASSWORD` | `admin` | Studio Director |
| Marcus Tan | `SEED_MANAGER_USERNAME` (`marcus`) | `SEED_MANAGER_EMAIL` | `SEED_MANAGER_PASSWORD` | `manager` | Project Manager |
| Shermaine Lee | `SEED_DESIGNER_USERNAME` (`shermaine`) | `SEED_DESIGNER_EMAIL` | `SEED_DESIGNER_PASSWORD` | `designer` | Interior Designer |
| Kenny Ng | `SEED_STAFF_USERNAME` (`kenny`) | `SEED_STAFF_EMAIL` | `SEED_STAFF_PASSWORD` | `staff` | Workshop & Site Staff |

> Catatan: Simpan nilai password asli hanya di file `.env` lokal atau server VPS, jangan pernah di-commit ke Git.

## 3. Alur Login, Register, dan Logout

- **Login (`POST /login`)**: Validasi `username` dan `password` wajib diisi, diproteksi `auth.AttemptThrottled(..., rate.PerMinute(8))`. Kegagalan dikembalikan ke field `username`. Sukses memutar session ID dan mengarahkan ke `/dashboard` (atau URL tujuan sebelumnya).
- **Remember Me**: Checkbox *Keep me signed in* mengaktifkan cookie terenkripsi `remember_web`.
- **Self-Registration (`POST /register`)**: Mencegah eskalasi hak istimewa. `handlers/registrations/registrations.go` hanya mengizinkan pilihan role `designer` atau `staff`. Jika payload mengirim `admin` atau `manager`, server mengembalikan error validasi `422` pada field `role`.
- **Logout (`POST /logout`)**: Memanggil `auth.Logout(r)` (membersihkan session, memutar CSRF token, membatalkan *remember token*), lalu `inertia.ClearHistory(r)` dan redirect ke `/login`.

## 4. Matriks Hak Akses Multirole (RBAC)

Seluruh kemampuan (*ability*) didefinisikan sebagai fungsi `auth.Ability[models.User]` di `models/user.go` dan dibagikan sebagai flag boolean `auth.can` ke Inertia (hanya untuk tampilan UI; penegakan sesungguhnya selalu dilakukan di sisi server melalui `auth.Authorize(r, ...)`).

| Aksi / Modul | Policy Function | `admin` | `manager` | `designer` | `staff` |
| --- | --- | :---: | :---: | :---: | :---: |
| Lihat Overview, Leads, Clients, Projects, Site Ops, Quotes, Activities | `auth.Authenticate` | Ya | Ya | Ya | Ya |
| Ekspor CSV lead & unduh *floorplan* | `auth.Authenticate` | Ya | Ya | Ya | Ya |
| Tambah / konversi Lead | `models.ManageLeads()` | Ya | Ya | Ya | Tidak (`403`) |
| Edit Lead | `models.UpdateLead(lead)` | Ya | Ya | Hanya lead milik sendiri / unassigned | Tidak (`403`) |
| Hapus Lead | `models.DeleteLead()` | Ya | Ya | Tidak (`403`) | Tidak (`403`) |
| Tambah / edit Client | `models.ManageClients()` | Ya | Ya | Ya | Tidak (`403`) |
| Hapus Client | `models.DeleteClient()` | Ya | Tidak (`403`) | Tidak (`403`) | Tidak (`403`) |
| Tambah / edit Project & hapus milestone | `models.ManageProjects()` | Ya | Ya | Ya | Tidak (`403`) |
| Hapus Project | `models.DeleteProject()` | Ya | Tidak (`403`) | Tidak (`403`) | Tidak (`403`) |
| Update Site Ops (CCTV, E0, Carpentry, Smart Home) | `models.UpdateProjectSiteOps()` | Ya | Ya | Ya | Ya |
| Tambah / toggle selesai Milestone & Activity | `models.UpdateProjectSiteOps()` | Ya | Ya | Ya | Ya |
| Hapus Activity | `models.ManageLeads()` | Ya | Ya | Ya | Tidak (`403`) |
| Buat / edit Quotation (selain status `Approved`) | `models.ManageQuotations()` | Ya | Ya | Ya | Tidak (`403`) |
| Setujui Quotation (`status = Approved`) | `models.ApproveQuotation()` | Ya | Ya | Tidak (`403`) | Tidak (`403`) |
| Hapus Quotation | `models.DeleteQuotation()` | Ya | Tidak (`403`) | Tidak (`403`) | Tidak (`403`) |
| Kelola Tim & Role (`/team`) | `models.ManageTeam()` | Ya | Tidak (`403`) | Tidak (`403`) | Tidak (`403`) |

## 5. Proteksi Keamanan Data & Guardrails

- Field sensitif `Password` dan `RememberToken` pada `models.User` diberi tag `json:"-"` sehingga tidak pernah terkirim ke props Inertia maupun respons JSON.
- Direktur (`admin`) tidak dapat menonaktifkan akun sendiri, mencabut role `admin` milik sendiri, atau menghapus akun sendiri saat sedang login.
- Seluruh input form divalidasi melalui struct khusus (`r.Validate[T]()`) dan tidak pernah langsung di-bind ke struct model.
