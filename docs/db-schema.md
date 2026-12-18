# Dokumentasi Skema Database (DB Schema)

Database menggunakan **SQLite pure-Go** (`storage/database.sqlite`) dengan penegakan *foreign key constraints* aktif, *busy timeout* 5 detik, dan *WAL journaling* bawaan driver `go.laravel.com/db/sqlite`. Seluruh migrasi bersifat *forward-only* dan terdaftar di `database/migrations/migrations.go`.

## 1. Daftar Migrasi

1. `0001_01_01_000000_create_users_table`
2. `0001_01_01_000001_create_sessions_table` *(tabel framework)*
3. `0001_01_01_000002_create_cache_table` *(tabel framework)*
4. `0001_01_01_000003_create_jobs_table` *(tabel framework)*
5. `2026_12_18_000001_create_clients_table`
6. `2026_12_18_000002_create_leads_table`
7. `2026_12_18_000003_create_projects_table`
8. `2026_12_18_000004_create_project_milestones_table`
9. `2026_12_18_000005_create_quotations_table`
10. `2026_12_18_000006_create_quotation_items_table`
11. `2026_12_18_000007_create_activities_table`

## 2. Diagram Relasi Entitas (ER Diagram)

```mermaid
erDiagram
    users ||--o{ clients : "owns (owner_id)"
    users ||--o{ leads : "assigned (assigned_id)"
    users ||--o{ projects : "designs (designer_id)"
    users ||--o{ projects : "manages (manager_id)"
    users ||--o{ quotations : "creates (created_by_id)"
    users ||--o{ activities : "assigned / creates"
    clients ||--o{ leads : "converted (client_id)"
    clients ||--o{ projects : "has (client_id)"
    clients ||--o{ quotations : "billed (client_id)"
    clients ||--o{ activities : "logs (client_id)"
    leads ||--o{ activities : "logs (lead_id)"
    projects ||--o{ project_milestones : "tracks (project_id)"
    projects ||--o{ quotations : "linked (project_id)"
    projects ||--o{ activities : "logs (project_id)"
    quotations ||--o{ quotation_items : "contains (quotation_id)"
```

## 3. Konvensi Penyimpanan

- **Nilai Uang (SGD)**: Seluruh nominal uang disimpan sebagai bilangan bulat **sen (`*_cents`, `BIGINT`)** untuk menghindari pembulatan *floating-point* (contoh: `S$68,500.00` = `6850000`).
- **Tarif Pajak (GST)**: Disimpan sebagai *basis points* (`gst_rate_bps = 900` untuk **9.00%** Singapore GST).
- **Timestamp**: `created_at` dan `updated_at` otomatis ditulis dalam UTC oleh Laravel Go. Kolom jadwal seperti `scheduled_date`, `due_date`, `start_date`, `target_handover_date`, dan `valid_until` disimpan sebagai string tanggal `YYYY-MM-DD`.
- **Boolean**: SQLite menyimpan `0` / `1`, dipetakan langsung ke `bool` di Go dan JSON.

## 4. Spesifikasi Tabel Domain

### `users`
Menyimpan akun tim studio beserta peran multirole. Index: `(role, is_active)`.

| Kolom | Tipe | Null | Default / Constraint |
| --- | --- | :---: | --- |
| `id` | `BIGINT PK` | Tidak | Auto-increment |
| `name` | `VARCHAR(255)` | Tidak | - |
| `username` | `VARCHAR(255)` | Tidak | `UNIQUE` |
| `email` | `VARCHAR(255)` | Tidak | `UNIQUE` |
| `role` | `VARCHAR(255)` | Tidak | Default `'designer'` (`admin`, `manager`, `designer`, `staff`) |
| `title` | `VARCHAR(255)` | Ya | Jabatan tampilan |
| `phone` | `VARCHAR(255)` | Ya | Nomor telepon / WhatsApp |
| `is_active` | `BOOLEAN` | Tidak | Default `true` |
| `email_verified_at` | `TIMESTAMP` | Ya | - |
| `password` | `VARCHAR(255)` | Tidak | Bcrypt hash (`json:"-"`) |
| `remember_token` | `VARCHAR(100)` | Ya | Token remember me (`json:"-"`) |
| `created_at`, `updated_at` | `TIMESTAMP` | Ya | UTC |

### `clients`
Profil pemilik properti residensial maupun komersial. Index: `(status, property_type)`, `(owner_id)`.

| Kolom | Tipe | Null | Default / Constraint |
| --- | --- | :---: | --- |
| `id` | `BIGINT PK` | Tidak | Auto-increment |
| `code` | `VARCHAR(255)` | Tidak | `UNIQUE` (`CL-YYYY-NNN`) |
| `name` | `VARCHAR(255)` | Tidak | - |
| `company` | `VARCHAR(255)` | Ya | Nama perusahaan untuk klien komersial |
| `email`, `phone` | `VARCHAR(255)` | Tidak | - |
| `whatsapp` | `VARCHAR(255)` | Ya | - |
| `property_type` | `VARCHAR(255)` | Tidak | `HDB BTO`, `HDB Resale`, `Condo`, `Landed`, `Commercial` |
| `address` | `VARCHAR(255)` | Ya | - |
| `preferred_theme` | `VARCHAR(255)` | Ya | - |
| `source` | `VARCHAR(255)` | Tidak | Default `'Website Enquire'` |
| `status` | `VARCHAR(255)` | Tidak | Default `'Active'` (`Prospect`, `Active`, `Completed`, `Inactive`) |
| `notes` | `TEXT` | Ya | - |
| `owner_id` | `BIGINT FK` | Ya | `users.id` (`ON DELETE SET NULL`) |
| `created_at`, `updated_at` | `TIMESTAMP` | Ya | UTC |

### `leads`
Prospek masuk dari website `/enquire` maupun kanal studio lainnya. Index: `(stage, assigned_id)`, `(property_type)`.

| Kolom | Tipe | Null | Default / Constraint |
| --- | --- | :---: | --- |
| `id` | `BIGINT PK` | Tidak | Auto-increment |
| `code` | `VARCHAR(255)` | Tidak | `UNIQUE` (`LD-YYYY-NNN`) |
| `name`, `phone`, `email` | `VARCHAR(255)` | Tidak | - |
| `property_type` | `VARCHAR(255)` | Tidak | - |
| `unit_type`, `design_theme` | `VARCHAR(255)` | Ya | - |
| `estimated_budget_cents` | `BIGINT` | Tidak | Default `0` |
| `source` | `VARCHAR(255)` | Tidak | Default `'Website Enquire'` |
| `stage` | `VARCHAR(255)` | Tidak | Default `'New'` (`New` .. `Won` / `Lost`) |
| `priority` | `VARCHAR(255)` | Tidak | Default `'Medium'` (`Low`, `Medium`, `High`) |
| `assigned_id` | `BIGINT FK` | Ya | `users.id` (`ON DELETE SET NULL`) |
| `client_id` | `BIGINT FK` | Ya | `clients.id` (`ON DELETE SET NULL`), terisi saat konversi |
| `floorplan_path`, `floorplan_name` | `VARCHAR(255)` | Ya | Path internal `storage/floorplans/<uuid>.<ext>` |
| `next_follow_up_date` | `VARCHAR(255)` | Ya | `YYYY-MM-DD` |
| `notes` | `TEXT` | Ya | - |
| `created_at`, `updated_at` | `TIMESTAMP` | Ya | UTC |

### `projects`
Proyek desain & bangun aktif, termasuk kolom khusus E0 plywood, Site CCTV, carpentry workshop, dan smart home. Index: `(stage, designer_id)`, `(client_id)`.

| Kolom | Tipe | Null | Default / Constraint |
| --- | --- | :---: | --- |
| `id` | `BIGINT PK` | Tidak | Auto-increment |
| `code` | `VARCHAR(255)` | Tidak | `UNIQUE` (`BDW-YYYY-NNN`) |
| `title`, `property_type`, `design_theme`, `address` | `VARCHAR(255)` | Tidak | - |
| `client_id` | `BIGINT FK` | Tidak | `clients.id` (`ON DELETE CASCADE`) |
| `designer_id`, `manager_id` | `BIGINT FK` | Ya | `users.id` (`ON DELETE SET NULL`) |
| `stage` | `VARCHAR(255)` | Tidak | Default `'Consultation'` |
| `contract_value_cents` | `BIGINT` | Tidak | Default `0` |
| `progress` | `INTEGER` | Tidak | Default `0` (0-100) |
| `start_date`, `target_handover_date` | `VARCHAR(255)` | Ya | `YYYY-MM-DD` |
| `cover_image`, `hdb_permit_ref` | `VARCHAR(255)` | Ya | Aset `/images/brand/...` & nomor izin |
| `e0_plywood` | `BOOLEAN` | Tidak | Default `true` |
| `e0_cert_ref` | `VARCHAR(255)` | Ya | Nomor batch sertifikat E0 |
| `site_cctv_active` | `BOOLEAN` | Tidak | Default `false` |
| `site_cctv_ref` | `VARCHAR(255)` | Ya | ID kamera situs |
| `site_cctv_status` | `VARCHAR(255)` | Tidak | Default `'Not Installed'` |
| `cctv_privacy_verified` | `BOOLEAN` | Tidak | Default `false` |
| `smart_home_enabled` | `BOOLEAN` | Tidak | Default `false` |
| `smart_home_scope` | `VARCHAR(255)` | Ya | Ringkasan lingkup otomasi |
| `carpentry_status` | `VARCHAR(255)` | Tidak | Default `'Pending'` |
| `notes` | `TEXT` | Ya | - |
| `created_at`, `updated_at` | `TIMESTAMP` | Ya | UTC |

### `project_milestones`
Daftar tugas berurutan per proyek untuk menghitung progres otomatis. Index: `(project_id, sort_order)`.

| Kolom | Tipe | Null | Default / Constraint |
| --- | --- | :---: | --- |
| `id` | `BIGINT PK` | Tidak | Auto-increment |
| `project_id` | `BIGINT FK` | Tidak | `projects.id` (`ON DELETE CASCADE`) |
| `title` | `VARCHAR(255)` | Tidak | - |
| `phase` | `VARCHAR(255)` | Tidak | Default `'Design'` |
| `due_date` | `VARCHAR(255)` | Ya | `YYYY-MM-DD` |
| `is_completed` | `BOOLEAN` | Tidak | Default `false` |
| `sort_order` | `INTEGER` | Tidak | Default `0` |
| `completed_at` | `TIMESTAMP` | Ya | - |
| `created_at`, `updated_at` | `TIMESTAMP` | Ya | UTC |

### `quotations`
Header penawaran harga renovasi beserta perhitungan GST 9% dan persentase deposit CaseTrust. Index: `(status, client_id)`, `(project_id)`.

| Kolom | Tipe | Null | Default / Constraint |
| --- | --- | :---: | --- |
| `id` | `BIGINT PK` | Tidak | Auto-increment |
| `quote_number` | `VARCHAR(255)` | Tidak | `UNIQUE` (`QT-YYYY-NNN`) |
| `title` | `VARCHAR(255)` | Tidak | - |
| `client_id` | `BIGINT FK` | Tidak | `clients.id` (`ON DELETE CASCADE`) |
| `project_id` | `BIGINT FK` | Ya | `projects.id` (`ON DELETE SET NULL`) |
| `created_by_id` | `BIGINT FK` | Ya | `users.id` (`ON DELETE SET NULL`) |
| `status` | `VARCHAR(255)` | Tidak | Default `'Draft'` (`Draft`, `Sent`, `Approved`, `Rejected`, `Revised`) |
| `subtotal_cents`, `gst_cents`, `total_cents` | `BIGINT` | Tidak | Default `0` |
| `gst_rate_bps` | `INTEGER` | Tidak | Default `900` (9%) |
| `valid_until` | `VARCHAR(255)` | Ya | `YYYY-MM-DD` |
| `casetrust_deposit_pct` | `INTEGER` | Tidak | Default `20` (dipetakan dengan tag `db:"casetrust_deposit_pct"`) |
| `notes` | `TEXT` | Ya | - |
| `created_at`, `updated_at` | `TIMESTAMP` | Ya | UTC |

### `quotation_items`
Rincian baris pekerjaan pada sebuah penawaran harga. Index: `(quotation_id, sort_order)`.

| Kolom | Tipe | Null | Default / Constraint |
| --- | --- | :---: | --- |
| `id` | `BIGINT PK` | Tidak | Auto-increment |
| `quotation_id` | `BIGINT FK` | Tidak | `quotations.id` (`ON DELETE CASCADE`) |
| `category`, `description` | `VARCHAR(255)` | Tidak | - |
| `quantity` | `INTEGER` | Tidak | Default `1` |
| `unit` | `VARCHAR(255)` | Tidak | Default `'lot'` |
| `unit_price_cents`, `line_total_cents` | `BIGINT` | Tidak | Default `0` |
| `sort_order` | `INTEGER` | Tidak | Default `0` |
| `created_at`, `updated_at` | `TIMESTAMP` | Ya | UTC |

### `activities`
Log tindak lanjut, jadwal kunjungan showroom, inspeksi situs, dan *defect check*. Index: `(assigned_id, scheduled_date)`, `(project_id)`, `(lead_id)`.

| Kolom | Tipe | Null | Default / Constraint |
| --- | --- | :---: | --- |
| `id` | `BIGINT PK` | Tidak | Auto-increment |
| `type`, `title` | `VARCHAR(255)` | Tidak | - |
| `description` | `TEXT` | Ya | - |
| `lead_id` | `BIGINT FK` | Ya | `leads.id` (`ON DELETE CASCADE`) |
| `client_id` | `BIGINT FK` | Ya | `clients.id` (`ON DELETE CASCADE`) |
| `project_id` | `BIGINT FK` | Ya | `projects.id` (`ON DELETE CASCADE`) |
| `assigned_id`, `created_by_id` | `BIGINT FK` | Ya | `users.id` (`ON DELETE SET NULL`) |
| `scheduled_date`, `scheduled_time` | `VARCHAR(255)` | Ya | `YYYY-MM-DD`, `HH:MM` |
| `completed_at` | `TIMESTAMP` | Ya | - |
| `created_at`, `updated_at` | `TIMESTAMP` | Ya | UTC |

## 5. Tabel Framework

Dikelola otomatis oleh helper resmi Laravel for Go:
- `sessions`: penyimpanan sesi login (`session.CreateTable`).
- `cache` & `cache_locks`: cache aplikasi & *rate limiter* login (`cache.CreateTables`).
- `jobs` & `failed_jobs`: antrean tugas latar belakang (`queue.CreateTables`).

## 6. Seeding Awal (`database/seeders/seeders.go`)

Data awal yang disemai secara idempoten (mengacu pada lokasi portofolio asli `bydesignworks.com`):
- **4 pengguna multirole** (`bydesign`, `marcus`, `shermaine`, `kenny`).
- **6 klien** (Boon Lay, Botanique at Bartley, Punggol Central, Sceneca Residence, Tampines St 62, Ubi Craft Roasters Pte Ltd di VERTEX).
- **6 proyek** lengkap dengan gambar portofolio lokal, izin HDB/MCST, referensi sertifikat E0 plywood, status CCTV situs, status workshop carpentry, dan lingkup smart home.
- **16 milestone proyek**.
- **6 lead** pada tahapan pipeline berbeda.
- **3 quotation** lengkap dengan 13 line item dan kalkulasi GST Singapura 9%.
- **6 aktivitas** (termasuk 1 *overdue*, 2 terjadwal, 1 selesai).
