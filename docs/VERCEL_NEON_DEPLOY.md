# REVEAL — panduan Vercel Hobby + Neon Free

Tanggal pemeriksaan dokumentasi: **22 Oktober 2026**. Branch: **`work/reveal-vercel-neon`**, dibuat dari `work/reveal-render-free` pada commit `9dd76d5de67a9ced09c12b412db4eda3093a7340`.

Panduan ini menyiapkan **dua proyek Vercel dari satu repo**, dengan satu URL frontend untuk dibagikan kepada juri. Backend tetap FastAPI; financial engine tetap Python. Komputer pribadi tidak perlu menjalankan server sesudah kedua proyek berhasil dipublikasikan.

**Status terbaru (23 Oktober 2026): pemulihan deployment Production sedang diverifikasi.** Proyek yang sudah ada digunakan kembali; tidak ada proyek baru, layanan berbayar, atau kartu pembayaran yang dibuat. Lihat [catatan pemulihan Production](PRODUCTION_RECOVERY_2026-10-23.md) untuk bukti terbaru. Hasil pengujian dan hal yang belum terbukti tercatat di [VERCEL_NEON_VERIFICATION.md](VERCEL_NEON_VERIFICATION.md). Jangan menyebut deployment cloud berhasil sebelum checklist akhir di bawah lulus.

## 1. Pastikan paket gratis sesuai tujuan

| Fakta dokumentasi resmi | Implikasi untuk demo |
| --- | --- |
| [Vercel Hobby](https://vercel.com/docs/plans/hobby) gratis, khusus penggunaan pribadi nonkomersial; kuota dapat menyebabkan layanan berhenti sementara. | Pilih Hobby, bukan Pro trial. Jangan mengaktifkan upgrade/layanan berbayar. |
| [Fair Use](https://vercel.com/docs/limits/fair-use-guidelines) mendefinisikan penggunaan komersial secara luas, termasuk tujuan memperoleh keuntungan finansial. | **Asumsi yang belum disetujui penyedia:** proyek mahasiswa ini merupakan demonstrasi pribadi nonkomersial. Dokumentasi tidak secara khusus mengecualikan lomba berhadiah. Jika penggunaan terkait hadiah finansial, sponsor, klien, atau kepentingan operasional IndonesiaRe, minta penjelasan Vercel sebelum mempublikasikannya di Hobby. Jangan menganggap branding IndonesiaRe sebagai izin penggunaan komersial. |
| [Neon Free](https://neon.com/pricing) berbiaya $0 tanpa kartu; dokumentasi saat diperiksa menyebut 100 CU-hours/bulan/proyek, 1 GB PostgreSQL/proyek, dan scale-to-zero. | Buat satu proyek database Free. Tidak perlu Neon Auth, Functions, Object Storage, atau Marketplace berbayar. |

Aplikasi memakai halaman login milik REVEAL dengan cookie akses bertanda tangan (HttpOnly, Secure, SameSite=Strict, kedaluwarsa 8 jam). Kredensial demo tetap sama; HTTP Basic tetap didukung untuk klien API yang sudah ada. **Jangan membeli fitur Password Protection Vercel**; fitur tersebut tidak dibutuhkan untuk password demo ini. Keduanya adalah mekanisme berbeda.

## 2. Siapkan akun dan tiga rahasia pribadi

Gunakan akun GitHub `sahrulcoding` yang memiliki repo privat `sahrulcoding/reveal-control-tower`. Hubungkan akun GitHub yang sama di Vercel Hobby; commit/deployment harus memenuhi aturan akses akun Vercel. Repo tetap privat dan branch default tetap `main`.

Simpan nilai berikut di password manager, bukan di chat, repo, screenshot publik, atau dokumen presentasi:

1. **API key:** token acak sekurangnya 32 karakter; disarankan 48 karakter ASCII acak.
2. **Signing secret:** token acak berbeda, sekurangnya 32 karakter; disarankan 48 karakter.
3. **Password demo:** password acak sekurangnya 16 karakter ASCII. Pilih username, misalnya `presenter`, hanya huruf/angka/`_`/`-` (maksimal 64 karakter).

API key dan signing secret masing-masing akan diisikan dengan nilai **yang sama pada kedua proyek**. Password demo hanya masuk ke frontend. Jangan gunakan password akun GitHub, Vercel, atau Neon.

## 3. Buat database Neon Free

1. Buka [Neon Console](https://console.neon.tech/) dan daftar/masuk.
2. Pastikan paket organisasi adalah **Free**. Lewati penawaran upgrade dan integrasi berbayar.
3. Pilih **New project**, beri nama `reveal-demo`. Pilih region Singapore jika tersedia agar dekat dengan region Vercel `sin1`; jika tidak tersedia, pilih region terdekat yang ditawarkan. PostgreSQL 16 cocok dengan versi yang diuji lokal; versi lebih baru belum diuji di cloud dalam pekerjaan ini.
4. Gunakan database standar yang dibuat Neon. Branch database Neon tidak sama dengan branch GitHub; tidak perlu mengganti nama branch Neon agar cocok dengan GitHub.
5. Pilih **Connect**, lalu aktifkan **Connection pooling**. Salin connection string PostgreSQL untuk database/role yang benar ke password manager.
6. Pastikan hostname mengandung **`-pooler.`** dan berakhiran **`.neon.tech`**. Pertahankan `sslmode=require` dan parameter keamanan tambahan yang diberikan Neon. Jangan menyalin tanda kutip atau awalan perintah `psql`.
7. Jangan tempelkan connection string pada frontend, browser console, atau variabel `NEXT_PUBLIC_*`.

**Tidak perlu membuat tabel atau menyalin SQL.** Build backend menjalankan `python initialize_database.py`, yang menerapkan `backend/migrations/001_demo_state.sql`. Proses ini idempoten, menggunakan transaction/advisory lock, tidak menghapus sesi, dan tidak menimpa evidence. Jika database tidak bisa diakses, build harus gagal dengan pesan ringkas; perbaiki variabel dan redeploy. Tidak ada fallback penyimpanan memori.

## 4. Buat proyek Vercel backend

1. Buka [Vercel Dashboard](https://vercel.com/dashboard), masuk dengan GitHub, dan pilih akun personal **Hobby**.
2. Pilih **Add New → Project**, lalu **Import Git Repository**.
3. Jika repo tidak muncul, gunakan **Adjust GitHub App Permissions / Configure GitHub App**, izinkan repo `reveal-control-tower`, lalu kembali ke daftar impor.
4. Import repo **yang sudah ada** `sahrulcoding/reveal-control-tower`; jangan memilih template, membuat fork, atau membuat repo baru.
5. Atur nama proyek, misalnya `reveal-api-sahrul` (nama harus tersedia).
6. Klik **Edit** pada **Root Directory**, pilih **`backend`**, simpan. Tidak perlu menyertakan berkas di luar root ini.
7. Pilih preset **FastAPI**. **Jangan memilih Docker, menjalankan Uvicorn sebagai Start Command, atau menggunakan frontend root.**
8. Pada pengaturan build, isi **Build Command**: `python initialize_database.py`. Biarkan Install Command otomatis dari `requirements.txt`; jangan set Output Directory. Runtime menggunakan Python **3.12** dari `.python-version`. `backend/main.py` mengekspor instance `app` dan dipanggil melalui ASGI/Python Function.
9. Tambahkan variabel berikut untuk **Production** saja. Jangan memilih Preview/Development secara bersamaan.

| Nama | Isi yang kamu masukkan | Catatan |
| --- | --- | --- |
| `REVEAL_ENV` | `production` | Wajib. Lingkungan Vercel juga selalu mengaktifkan pemeriksaan produksi. |
| `DATABASE_URL` | Connection string **pooled** dari Neon | Hanya backend; dengan TLS. |
| `REVEAL_API_KEY` | API key dari langkah 2 | Sama dengan frontend. |
| `REVEAL_SESSION_SECRET` | Signing secret dari langkah 2 | Sama dengan frontend; berbeda dari API key. |

10. Pilih **Deploy** untuk membuat proyek. Jika layar impor menyediakan pilihan branch, pilih `work/reveal-vercel-neon` sebelum mulai.
11. **Segera lakukan pengaturan branch di langkah berikut.** Pada UI yang hanya mengimpor default branch `main`, build pertama dapat gagal karena script migrasi belum ada di `main`. Batalkan build awal bila masih berjalan. Ini tidak mengubah isi branch GitHub. Jangan membagikan hasil deployment awal/default branch.

### Pilih branch produksi tanpa mengubah `main`

Lakukan pada **masing-masing proyek**, backend dan frontend:

1. Buka proyek → **Settings → Environments → Production**.
2. Buka **Branch Tracking**.
3. Isi **`work/reveal-vercel-neon`**, lalu **Save**.
4. Buka **Deployments → Create Deployment**. Pilih/isi Git reference **`work/reveal-vercel-neon`**, lalu buat deployment.
5. Pastikan deployment menampilkan **Production**, branch yang benar, dan commit migrasi terbaru. Jika UI menyediakan pilihan environment, pilih Production.

Ini adalah pengaturan proyek Vercel, **bukan perubahan branch default GitHub**. Rujukan: [panduan resmi branch produksi](https://vercel.com/kb/guide/can-i-use-a-non-default-branch-for-production) dan [deployment dari Git reference](https://vercel.com/docs/git). Jika UI akunmu berbeda, cari Environments/Branch Tracking di Settings; jangan mengganti branch default repo sebagai jalan pintas.

### Periksa backend

1. Setelah build branch yang benar sukses, periksa log untuk pesan **`REVEAL database schema 001 is available; existing evidence preserved.`** Jangan membagikan log yang memuat variabel rahasia.
2. Buka **Settings → Deployment Protection**. Pastikan **Production backend dapat diakses tanpa login Vercel**. Jika Vercel Authentication melindungi Production, ubah cakupannya sehingga tidak memblokir Production. Perlindungan API aplikasi tetap aktif melalui API key + sesi bertanda tangan. Preview boleh tetap dilindungi.
3. Salin **domain Production yang stabil**, misalnya `https://reveal-api-sahrul.vercel.app`, dari halaman Domains. Jangan memakai deployment URL dengan hash atau URL Preview.
4. Buka domain backend dengan tambahan `/health`: hasil yang diharapkan JSON `status: healthy`.
5. Buka `/demo/snapshot` langsung di browser: harus mendapat **401**, karena browser tidak membawa API key internal. `/health` hanya memeriksa proses, bukan keberhasilan akses database.
6. Di Neon → Tables/SQL Editor, tabel `reveal_demo_sessions` dan `reveal_schema_migrations` seharusnya sudah terlihat. Tabel sesi boleh kosong sebelum frontend digunakan.

## 5. Buat proyek frontend dari repo yang sama

Ulangi **Add New → Project → Import** untuk repo yang sama. [Vercel mendokumentasikan proyek terpisah per direktori monorepo](https://vercel.com/docs/monorepos).

| Pengaturan | Nilai |
| --- | --- |
| Project name | Misalnya `reveal-demo-sahrul` |
| Root Directory | **`frontend`** |
| Framework Preset | **Next.js** |
| Node.js version | **24.x**; versi ini diuji lokal |
| Install Command | `npm ci` |
| Build Command | `npm run build` |
| Output Directory | Default Next.js; jangan mengisi `out` |
| Production branch | **`work/reveal-vercel-neon`**, melalui Branch Tracking seperti di atas |

Tambahkan variabel berikut untuk **Production** saja:

| Nama | Isi | Lokasi nilai |
| --- | --- | --- |
| `REVEAL_BACKEND_URL` | `https://<domain-production-backend>.vercel.app` | Domain backend langkah 4; tanpa path/query/kredensial. |
| `REVEAL_API_KEY` | API key yang sama dengan backend | Password manager. |
| `REVEAL_SESSION_SECRET` | Signing secret yang sama dengan backend | Password manager. |
| `REVEAL_ACCESS_USER` | Username demo | Pilihan langkah 2. |
| `REVEAL_ACCESS_PASSWORD` | Password demo ≥16 karakter | Password manager. |
| `REVEAL_FRONTEND_ORIGIN` | `https://<domain-production-frontend>.vercel.app` | Tambahkan setelah domain stabil diketahui. |

`REVEAL_FRONTEND_ORIGIN` boleh belum diisi saat deployment pertama: di Vercel aplikasi dapat memakai system variable `VERCEL_PROJECT_PRODUCTION_URL`. Setelah domain diketahui, isikan origin eksplisit dan redeploy. Jika system variable tidak tersedia, halaman akan memberi 503 sampai origin diisi; aplikasi tidak membuka akses tanpa konfigurasi.

Import, pilih branch produksi, dan buat deployment dari branch tersebut. Jangan berbagi URL default-branch/Preview. Pastikan Vercel Authentication tidak menutup Production frontend untuk juri; REVEAL akan menampilkan halaman login username/password. Jangan mengaktifkan add-on password berbayar.

**Setelah mengubah Environment Variables, lakukan redeploy proyek yang terkait.** Mengubah nilai di Dashboard tidak mengubah deployment yang sudah berjalan.

## 6. Pemeriksaan sebelum dibagikan

Gunakan domain Production frontend yang stabil, pada HTTPS:

1. Buka tanpa kredensial: halaman login harus meminta username/password. Masuk dengan kredensial demo. Tidak perlu akun Vercel bagi juri.
2. Pastikan logo IndonesiaRe, Overview, Accounts, serta indikator backend tampil dan data berhasil dimuat. Jangan menjadikan `/healthz` atau `/health` sebagai satu-satunya bukti sehat.
3. Klik **Start Guided Demo** → Bahtera Life TL Q2 2026. Sumber awal record pertama tetap **Rp100.000**.
4. **Review premium exception → Apply correction**. Nilai terkendali menjadi **Rp120.000**, total premi **Rp620.000**, controlled statement **Rp442.500**. Source asli tetap dipertahankan.
5. **Review claim evidence → Record review**. Ini mencatat review, tidak menyetujui klaim.
6. **Review statement bridge → Reconcile statement**.
7. **Review sign-off controls → Sign off → Release statement**. Release harus tertahan bila kontrol sebelumnya belum lengkap.
8. **Inspect receipt readiness → Advance to bank receipt → Allocate receipt**. Nilai alokasi **Rp442.500**, residual **Rp0**. Cutoff akun tetap 30 Juni 2026; demo clock maju secara eksplisit.
9. Buka Audit Trail dan pastikan nilai sebelum/sesudah, alasan, serta waktu aksi tersedia.
10. Reload, kemudian redeploy backend dari commit yang sama. Pada browser/cookie yang sama dan belum kedaluwarsa, state harus tetap tersimpan. Jangan melakukan reset database.
11. Buka browser lain/incognito dan login: sesi baru harus memulai fixture sendiri, bukan melihat perubahan sesi pertama.
12. Uji CSV menggunakan **data sintetis saja**: preview → mapping → accepted import. Refresh dan periksa riwayat. Jangan mengunggah data peserta asuransi, data IndonesiaRe, atau dokumen kasus yang bersifat rahasia.
13. Periksa kedua Deployment logs dan Usage, serta pemakaian storage/compute Neon. Bagikan **hanya URL frontend**, username, dan password demo melalui saluran privat. API key, signing secret, dan URL database tidak diberikan kepada juri.

Jika salah satu pemeriksaan gagal, jangan menyatakan demo cloud siap. Catat langkah, pesan error, environment, dan branch/commit; jangan menyertakan rahasia.

## 7. Penyimpanan, transaksi, dan batas demo

- Satu row `reveal_demo_sessions` menyimpan state satu browser: 12 cycle sintetis yang lazily initialized, overrides, clock/revision, imports (termasuk bytes/hash/mapping), released statement versions, settlement, dan audit. JSONB menggunakan codec versi 1, bukan pickle. Nilai uang tetap integer/string dan kalkulasi tetap menggunakan engine lama.
- Setiap permintaan operasional membaca working copy dari PostgreSQL dan memegang row lock **`FOR UPDATE`**. Seluruh perubahan disimpan dalam satu transaksi sebelum respons sukses. `expectedRevision` tetap menolak perubahan basi; compare-and-swap versi row menambahkan pengaman penyimpanan. Browser berbeda memakai row berbeda.
- Kegagalan validasi, konflik, error server, atau commit membatalkan transaksi. Error koneksi tidak memulai fixture memori. Health publik tidak membuka akses operasional.
- Tidak ada koneksi DB resident per worker. Psycopg membuka koneksi singkat ke **Neon PgBouncer** dan menutupnya sesudah permintaan. Prepared statements dinonaktifkan. Lihat [pooling Neon](https://neon.com/docs/connect/connection-pooling).
- Cookie `reveal_session` ditandatangani HMAC, `HttpOnly`, `Secure`, `SameSite=Strict`, berlaku **8 jam**. Backend memeriksa API key dan tanda tangan sesi. Menghapus cookie, memakai incognito, atau kedaluwarsa membuat sesi baru; **evidence lama tidak dihapus otomatis**. Tidak ada fitur login individu atau pemulihan sesi lama melalui UI.
- Maksimal **64 sesi tersimpan**, **4 MiB JSON per sesi**, **2 MiB gabungan raw input per sesi**, **10.000 baris import tersimpan per sesi**; CSV tunggal tetap maksimal **1 MiB / 500 baris**, 10 accepted imports per cycle. Batas tersebut menjaga demo tetap kecil; bukan jaminan total storage PostgreSQL (termasuk overhead) tidak akan menyentuh kuota.
- Preview yang belum diterima kedaluwarsa setelah 15 menit. Accepted source dan audit tetap ada. Reset menghasilkan run baru serta mempertahankan audit, accepted source sebelumnya (inactive), dan released versions.
- Audit bersifat append-only melalui workflow aplikasi; database administrator tetap dapat mengubah row. Ini bukan ledger tahan manipulasi atau sistem pencatatan asuransi produksi.
- Tidak ada migrasi otomatis dari memori sebuah deployment Render yang sedang berjalan. Data yang sudah hilang dari proses lama tidak dapat direkonstruksi. Deployment baru memulai fixture per browser dan menyimpan aktivitas berikutnya secara persisten.

## 8. Kuota dan kompatibilitas yang diperiksa

[FastAPI Vercel](https://vercel.com/docs/frameworks/backend/fastapi) mendukung instance `app` pada `main.py`; Python Function dijalankan lewat ASGI, bukan Uvicorn resident. [.python-version](../backend/.python-version) memilih Python 3.12. Build backend menjalankan migrasi sebelum fungsi dipublikasikan.

Menurut [Python runtime](https://vercel.com/docs/functions/runtimes/python), runtime menerima requirements dan entrypoint Python. [Function limits](https://vercel.com/docs/functions/limitations) saat diperiksa: Python bundle standar 500 MB, payload request/response 4,5 MB, Hobby Fluid duration maksimal 300 detik dan memory 2 GB. Repo membatasi function/proxy 60 detik, upstream proxy 45 detik, request 2 MiB, response 4 MiB; tidak memakai fitur Large Functions beta. Backend dan frontend berada di satu region `sin1`.

[Build limits](https://vercel.com/docs/limits) menyebut batas build 45 menit. Tidak ada dependency berbayar, background worker, WebSocket, cron, filesystem mutabel, atau service resident yang dibutuhkan demo. Frontend tetap mempunyai route server, sehingga **jangan memakai static export**.

Paket gratis tidak menjanjikan server selalu hangat. Scale-to-zero/cold start dapat menambah latensi; kehabisan kuota bisa menghentikan layanan. Keberhasilan build lokal tidak membuktikan build container, routing, TLS, akses repo, atau kuota akun Vercel/Neon kamu sudah berhasil. Ikuti checklist cloud sebelum presentasi.

## 9. Troubleshooting

| Gejala | Tindakan |
| --- | --- |
| Build tidak menemukan `initialize_database.py` | Periksa Root Directory `backend` dan branch/commit deployment; kemungkinan masih `main`. |
| Preset tidak mendeteksi FastAPI | Pilih FastAPI pada Dashboard, root `backend`; jangan root monorepo atau `frontend`. `requirements.txt` memuat FastAPI dan `main.py` mengekspor `app`. |
| Schema setup failed | Periksa DATABASE_URL Production, pooling, TLS, role/database, region dan status compute Neon; redeploy backend. Jangan mengganti dengan koneksi tanpa TLS. |
| Halaman frontend 503 konfigurasi | Periksa seluruh variabel frontend, panjang rahasia, HTTPS origin, serta redeploy. |
| Control service credentials need administrator attention | Cocokkan API key **dan** signing secret kedua proyek. Pastikan Vercel Authentication tidak memblokir backend Production. |
| 403 Same-origin JSON | REVEAL_FRONTEND_ORIGIN harus domain yang sedang dibuka; gunakan satu domain stabil, bukan URL Preview/hashed deployment. |
| Session expired | Reload halaman penuh untuk membuat cookie baru. Sesi lama tetap tersimpan, tetapi tidak otomatis ditautkan ke sesi baru. |
| Persistent control service unavailable | Periksa log backend dan Neon; pastikan migrasi sukses serta kuota tersedia. Refresh dahulu untuk memastikan aksi sebelumnya sudah/belum tersimpan. |
| Demo session capacity / storage budget reached | Jangan menghapus evidence aktif. Arsipkan sesi lama lewat langkah berikut atau mulai sesi baru jika hanya batas satu sesi yang tercapai. |
| Build Preview gagal tanpa environment | Sesuai desain: Production secrets tidak dibagikan ke Preview. Untuk Preview terpisah, sediakan DB Free terpisah dan secrets berbeda; jangan pakai DB demo Production. |

## 10. Arsip dan rollback

**Arsip tanpa kehilangan bukti:** buka Neon Console → SQL Editor/Tables pada database yang benar. Ekspor row yang diperlukan sebagai JSON/CSV melalui fasilitas hasil query/table (atau minta maintainer memakai `pg_dump`). Simpan secara privat sebelum menghapus apa pun. `payload` berisi source bytes base64 dan evidence lengkap. Jangan menekan Delete Project/Delete Branch untuk mengosongkan kapasitas. Hapus hanya sesi lama yang sudah diarsipkan dan kamu pilih secara eksplisit; tidak ada tugas penghapusan otomatis dalam repo.

**Rollback aplikasi:**

1. Catat deployment frontend/backend terakhir yang sudah lolos checklist. Pada masing-masing proyek → Deployments → pilih deployment yang diketahui baik → menu **Rollback/Promote to Production** sesuai pilihan Dashboard.
2. Jika fitur rollback tidak tersedia pada akun, buat deployment lagi dari **Git commit yang diketahui baik** melalui Create Deployment. Tetap gunakan branch produksi `work/reveal-vercel-neon` untuk perubahan berikutnya; tidak perlu mengubah `main`.
3. Gunakan pasangan frontend/backend yang kompatibel dan variabel dari pasangan tersebut. Jangan mengarahkan frontend baru ke backend lama tanpa pemeriksaan.
4. Jangan drop tabel atau reset Neon. Migrasi 001 bersifat aditif; rollback kode pada versi PostgreSQL ini dapat mempertahankan row versi 1.
5. **Kembali ke `work/reveal-render-free` berarti kembali ke penyimpanan memori.** Branch lama tidak membaca PostgreSQL; bukti DB tetap ada tetapi tidak tampil di aplikasi lama. Untuk rollback tersebut, gunakan kembali deployment Render lama yang terpisah, bukan mengubah proyek backend Vercel ini menjadi proses Uvicorn.
6. Rotasi API key/signing secret harus dilakukan pada kedua proyek, lalu redeploy keduanya. Rotasi signing secret menutup akses cookie lama; row evidence tetap disimpan. Rotasi password demo memerlukan redeploy frontend.

Simpan branch Render dan finalization sebagaimana adanya. Tidak ada merge ke `main`, perubahan branch lama, atau deployment berbayar yang diperlukan panduan ini.
