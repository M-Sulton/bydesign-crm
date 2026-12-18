# Alur Kerja Bisnis (Workflow) By Design Works CRM

Alur kerja CRM ini diturunkan langsung dari model bisnis **By Design Works Pte. Ltd.** (studio *Design & Build* berlisensi HDB `HB-08-6397C` dan terakreditasi CaseTrust, dengan workshop pertukangan *in-house* di Tuas dan showroom di VERTEX Tower B, 33 Ubi Ave 3 #08-32, Singapore).

## 1. Alur End-to-End Studio

```mermaid
flowchart LR
    A["Public Enquiry (/enquire)"] --> B["Lead Pipeline (/leads)"]
    B --> C["Showroom Visit & 3D Proposal"]
    C --> D["Quotation 9% GST (/quotations)"]
    D --> E["Convert Lead (/leads/{id}/convert)"]
    E --> F["Client Profile (/clients/{id})"]
    E --> G["Active Project (/projects/{id})"]
    G --> H["Site Ops: CCTV, E0 Plywood, Carpentry, Smart Home (/site-ops)"]
    H --> I["Milestones & Follow-ups (/activities)"]
    I --> J["Defect Check & Handover"]
```

## 2. Tahapan Pipeline Lead (`/leads`)

Setiap prospek yang masuk dari formulir publik (`/enquire`, `WhatsApp`, `Showroom Walk-in`, `Referral`, atau `CaseTrust Directory`) bergerak melalui tahapan berurutan:

1. `New`: Prospek baru masuk. Sistem otomatis membuat aktivitas tindak lanjut tipe `WhatsApp` untuk H+1 (target respons 24 jam).
2. `Contacted`: Konsultan sudah menghubungi pemilik properti dan meminta denah (*floorplan*).
3. `Showroom Visit`: Jadwal kunjungan ke showroom VERTEX #08-32 untuk melihat sampel laminasi, E0 plywood, dan demo CCTV situs.
4. `3D Proposal`: Pembuatan konsep tata ruang 2D/3D (tema: `Modern Japandi`, `Modern Minimalist`, `Modern Luxury`, `Contemporary`, `Wabi-Sabi`, `Scandinavian-Mediterranean`).
5. `Quoted`: Penawaran harga terperinci (termasuk GST Singapura 9% dan perlindungan deposit CaseTrust) telah dikirim.
6. `Won`: Proyek disetujui. Menjalankan **Convert to project** (`POST /leads/{lead}/convert`).
7. `Lost`: Prospek tidak berlanjut dan dikecualikan dari nilai *open pipeline*.

Tersedia dua mode tampilan yang sinkron dengan query string:
- **Table** (`/leads?view=table`): Daftar lengkap dengan tautan langsung WhatsApp (`wa.me`), unduh *floorplan* (`/leads/{lead}/floorplan`), edit, konversi, dan ekspor CSV (`/leads/export`).
- **Stage board** (`/leads?view=board`): Kolom Kanban berdasarkan status tahapan lead.

## 3. Alur Konversi Transaksional (Lead -> Client + Project)

Saat konsultan menekan **Convert** (`handlers/leadconversions/leadconversions.go`), seluruh langkah dijalankan di dalam satu transaksi database (`db.TransactionValue`):

1. Jika `lead.client_id` sudah terisi, proses bersifat idempoten dan langsung mengarahkan ke `/clients/{client_id}`.
2. Membuat record `clients` baru dengan kode `CL-YYYY-NNN` dan status `Active`.
3. Membuat record `projects` baru dengan kode `BDW-YYYY-NNN`, tahap awal `Consultation`, progres `10%`, `e0_plywood: true`, `site_cctv_status: "Scheduled"`, dan `carpentry_status: "Pending"`.
4. Memperbarui `lead.stage` menjadi `Won` dan menautkan `lead.client_id`.
5. Mencatat log di `activities` sebagai riwayat konversi.

## 4. Alur Eksekusi Proyek & Milestone (`/projects/{id}`)

Tahapan proyek renovasi di studio:

1. `Consultation`
2. `3D Concept`
3. `Permit Submission` (referensi `HDB-RENO-...` atau `MCST-...`)
4. `Hacking & Masonry`
5. `Carpentry Fabrication`
6. `Smart Home & MEP`
7. `Handover`

Setiap proyek memiliki daftar `project_milestones`. Menambah, mencentang selesai, atau menghapus milestone akan memanggil `recalculateProgress(...)` yang otomatis menghitung ulang persentase progres proyek: `(jumlah_selesai * 100) / total_milestone`.

## 5. Alur Site Ops & Workshop (`/site-ops`)

Modul operasional khusus karakteristik By Design Works yang dapat diperbarui oleh semua role aktif (termasuk `staff` workshop/lapangan):

- **Renovation Site CCTV**: Status (`Not Installed`, `Scheduled`, `Online`, `Completed`), ID kamera (`CAM-...`), serta verifikasi privasi koridor tetangga (`cctv_privacy_verified`).
- **In-House Carpentry Batch**: Status produksi workshop Tuas (`Pending`, `Drafting`, `Cutting`, `Laminating`, `QC Inspection`, `Ready for Site`, `Installed`).
- **E0 Plywood Standards**: Flag material rendah emisi dan nomor sertifikat batch (`BDW-E0-...`).
- **Smart Home Integration**: Flag instalasi dan lingkup otomatisasi (kunci pintar, *dimmer*, tirai otomatis, *hub* pusat).

## 6. Alur Penawaran Harga / Quotation (`/quotations`)

1. `Draft`: Disusun oleh Director, Project Manager, atau Interior Designer dengan baris item per kategori pekerjaan.
2. Perhitungan otomatis di sisi server menggunakan integer sen SGD (`int64`) agar bebas galat *floating-point*:
   - `line_total_cents = quantity * unit_price_cents`
   - `subtotal_cents = SUM(line_total_cents)`
   - `gst_cents = (subtotal_cents * 900) / 10000` (GST Singapura **9%**)
   - `total_cents = subtotal_cents + gst_cents`
3. `Sent`: Penawaran sudah dibagikan ke klien.
4. `Approved`: Hanya dapat ditetapkan oleh **Studio Director (`admin`)** atau **Project Manager (`manager`)** (dijaga oleh ability `models.ApproveQuotation()`).
5. `Rejected` / `Revised`: Status penolakan atau revisi.
6. Halaman detail `/quotations/{id}` mendukung cetak PDF langsung (`window.print()`) dengan mode `@media print` yang menyembunyikan sidebar dan tombol aksi.

## 7. Alur Jadwal & Tindak Lanjut (`/activities`)

Tipe aktivitas yang didukung: `Call`, `WhatsApp`, `Showroom Visit`, `Site Inspection`, `3D Presentation`, `Defect Check`, `Note`.

Tab penyaringan waktu:
- `open`: Semua aktivitas belum selesai.
- `overdue`: Aktivitas belum selesai dengan `scheduled_date < hari_ini`.
- `today`: Jadwal hari ini.
- `upcoming`: Jadwal setelah hari ini.
- `completed`: Aktivitas yang sudah dicentang selesai (`completed_at IS NOT NULL`).

## 8. Alur Manajemen Tim & Role (`/team`)

Khusus `admin` (`Studio Director`): menambah anggota tim baru, mengubah jabatan/role, mereset kata sandi, menonaktifkan akun (`is_active = false`), atau menghapus anggota (sistem mencegah admin menonaktifkan, menurunkan role, atau menghapus akunnya sendiri yang sedang login).
