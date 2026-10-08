# REVEAL di Render Free

Panduan ini menyiapkan **REVEAL — IndonesiaRe Technical Accounting Control Tower**
pada dua Web Service Free. URL frontend menjadi alamat yang dibagikan kepada juri.
Repository ini belum membuat atau men-deploy layanan Render.

Gunakan repository `sahrulcoding/reveal-control-tower`, branch
`work/reveal-render-free`. Jangan memilih `main` atau `work/reveal-v2-finalization`.

## Cara kerja

Browser membuka frontend melalui HTTPS, memasukkan akses sandbox, lalu memanggil
`/api/backend/...` pada domain frontend yang sama. Next.js memanggil **URL HTTPS
publik backend** dan menambahkan kunci server. Jangan memakai Internal URL/hostname
Render: Web Service Free tidak dapat menerima permintaan jaringan privat.

Semua perhitungan, koreksi, release, versi statement, settlement dan audit tetap
berasal dari FastAPI. Proxy tidak menghitung angka keuangan. Backend tetap satu
proses, satu worker, satu instance, tanpa reload atau database.

## Persiapan akses sekali saja

1. Buat akun Render dan pilih workspace **Hobby**. Hubungkan akun GitHub yang
   memiliki akses ke repository tersebut. Paket workspace dan paket instance
   adalah dua hal berbeda: keduanya harus gratis.
2. Buat username pendek, hanya huruf/angka/underscore/tanda minus, misalnya nama
   presenter. Buat password unik minimal **16 karakter** di password manager.
3. Buat **dua secret berbeda**, masing-masing minimal 32 karakter: satu untuk
   `REVEAL_API_KEY`, satu untuk `REVEAL_SESSION_SECRET`. Gunakan generator password
   manager, atau jalankan perintah ini dua kali pada komputer sendiri:

   ```bash
   python -c "import secrets; print(secrets.token_urlsafe(32))"
   ```

4. Simpan nilai tersebut secara privat. Hanya username/password akses frontend
   yang diberikan kepada juri. Kunci API dan secret cookie hanya untuk administrator.
   Jangan memasukkannya ke GitHub, chat publik, screenshot, atau `NEXT_PUBLIC_*`.

## Pilihan A — buat dua layanan dari Dashboard

Ini cara paling mudah untuk menyalin URL backend yang sudah benar sebelum membuat
frontend. Seluruh nilai command juga tersedia dalam `render.yaml` di root repository.

### 1. Buat backend terlebih dahulu

1. Buka [Render Dashboard](https://dashboard.render.com/), klik **New → Web Service**.
2. Pilih **Git Provider**, hubungkan GitHub jika diminta, lalu pilih repository.
3. Isi formulir berikut. Jika nama sudah dipakai, gunakan nama unik milik sendiri.

   | Field | Nilai |
   | --- | --- |
   | Name | `reveal-sandbox-api` atau nama unik |
   | Region | Singapore |
   | Branch | `work/reveal-render-free` |
   | Root Directory | `backend` (tanpa slash awal) |
   | Runtime | Python 3 |
   | Build Command | `pip install --no-cache-dir -r requirements.txt` |
   | Start Command | `python -m uvicorn main:app --host 0.0.0.0 --port $PORT --workers 1 --limit-concurrency 20 --timeout-keep-alive 5` |
   | Instance Type | **Free — $0** |
   | Health Check Path | `/health` |
   | Auto Deploy | Off |

4. Pada **Environment Variables**, masukkan:

   | Variable | Nilai yang dimasukkan |
   | --- | --- |
   | `PYTHON_VERSION` | `3.12.12` |
   | `REVEAL_ENV` | `production` |
   | `WEB_CONCURRENCY` | `1` |
   | `REVEAL_API_KEY` | Secret API yang dibuat tadi |

5. Periksa sekali lagi **Free**. Jangan menambahkan disk, database atau langganan.
   Klik **Deploy Web Service**. Tunggu status **Live**; lihat **Logs** jika gagal.
6. Salin **External URL** di halaman layanan, misalnya
   `https://nama-api-anda.onrender.com`. Render dapat memberi suffix unik; jangan
   menebak nama domain dari nama layanan. Buka URL tersebut ditambah `/health`:
   hasilnya harus JSON dengan `status: healthy`.

### 2. Buat frontend

1. Klik **New → Web Service**, pilih repository yang sama.
2. Isi:

   | Field | Nilai |
   | --- | --- |
   | Name | `reveal-sandbox-web` atau nama unik |
   | Region | Singapore |
   | Branch | `work/reveal-render-free` |
   | Root Directory | `frontend` |
   | Runtime | Node |
   | Build Command | `npm ci --no-audit --no-fund && npm run build` |
   | Start Command | `npm run start -- --hostname 0.0.0.0 --port $PORT` |
   | Instance Type | **Free — $0** |
   | Health Check Path | `/healthz` |
   | Auto Deploy | Off |

3. Masukkan semua environment variables di bawah. Nilainya dibaca server saat
   berjalan; browser tidak menerima kunci API atau secret cookie.

   | Variable | Nilai |
   | --- | --- |
   | `NODE_VERSION` | `24.13.0` |
   | `NODE_ENV` | `production` |
   | `NODE_OPTIONS` | `--max-old-space-size=384` |
   | `RAYON_NUM_THREADS` | `1` |
   | `NEXT_TELEMETRY_DISABLED` | `1` |
   | `REVEAL_BACKEND_URL` | **External URL HTTPS backend yang disalin tadi**, tanpa path `/health` |
   | `REVEAL_API_KEY` | **Persis sama** dengan kunci backend |
   | `REVEAL_SESSION_SECRET` | Secret cookie yang berbeda dari kunci API |
   | `REVEAL_ACCESS_USER` | Username sandbox yang dibuat tadi |
   | `REVEAL_ACCESS_PASSWORD` | Password sandbox yang dibuat tadi |

4. Render otomatis menyediakan `PORT`, `RENDER`, dan `RENDER_EXTERNAL_URL`.
   Jangan memasukkan `PORT` sendiri. `RENDER_EXTERNAL_URL` frontend digunakan untuk
   memvalidasi Origin permintaan perubahan data di belakang terminasi TLS Render.
   `REVEAL_FRONTEND_ORIGIN` hanya override opsional untuk pengujian HTTPS lokal;
   **biarkan tidak disetel pada Render**.
5. Klik **Deploy Web Service**. Setelah **Live**, buka External URL frontend.
   Browser menampilkan dialog username/password bawaan. Masukkan akses sandbox.
6. Bagikan **URL frontend** dan akses sandbox kepada juri melalui saluran privat.
   Tidak perlu custom domain, SSL berbayar atau layanan tambahan.

## Pilihan B — Blueprint dari `render.yaml`

Pilih cara ini sebagai alternatif Pilihan A, bukan membuat duplikat layanan.

1. Dashboard → **New → Blueprint**, pilih repository dan branch
   `work/reveal-render-free`. Blueprint Path: `render.yaml`.
2. Periksa bahwa preview hanya menampilkan dua **Web Service**, keduanya **Free**,
   tanpa database atau disk. Jangan menerapkan Blueprint pada layanan existing
   yang bukan milik sandbox ini. Nama yang sama dapat diadopsi/diperbarui Render.
3. Isi prompt `REVEAL_ACCESS_USER`, `REVEAL_ACCESS_PASSWORD`, dan
   `REVEAL_BACKEND_URL`. Jika URL backend belum diketahui, isi sementara
   `https://pending-reveal-api.onrender.com`; frontend akan menampilkan status
   unavailable sampai langkah 5 selesai.
4. Klik **Deploy Blueprint**. Render membuat kunci API backend dan secret cookie
   secara acak. Referensi `fromService.envVarKey` menyalin kunci API ke frontend.
   Referensi ini **bukan** koneksi jaringan privat; alamat koneksi tetap URL publik.
5. Buka backend → salin External URL → frontend → **Environment → Edit** → ganti
   `REVEAL_BACKEND_URL` dengan URL aktual → **Save, rebuild, and deploy**.
6. Tunggu frontend **Live**, lalu tes akses seperti Pilihan A. Secret `sync: false`
   hanya ditanyakan pada pembuatan Blueprint pertama; perubahan berikutnya
   dilakukan langsung pada halaman Environment layanan.

## Batas gratis dan batas keamanan

- URL `onrender.com` stabil selama layanan dipertahankan. Ini bukan jaminan
  ketersediaan atau penyimpanan permanen. Free tidur setelah sekitar 15 menit
  tanpa trafik; wake-up dapat memerlukan sekitar satu menit **per layanan**.
  Frontend dan backend bisa bangun bergantian. Buka situs beberapa menit sebelum
  presentasi. Tunggu, lalu Refresh jika perlu. Jangan memasang keep-alive bot.
- Free memberi **750 instance-hours per workspace per bulan**, dibagi semua Web
  Service Free. Dua layanan yang terus aktif sepanjang bulan melampaui kuota.
  Jam tidur tidak dihitung; periksa Usage. Jika kuota habis, layanan dapat
  disuspend hingga bulan berikutnya. Bandwidth dan build juga memiliki kuota.
  Gunakan workspace gratis tanpa metode pembayaran untuk mencegah pembelian
  kelebihan kuota; batas dapat menyebabkan suspension atau build ditolak.
- Instance Free saat panduan diperiksa: **0.1 CPU, 512 MB RAM** per layanan.
  Frontend membatasi heap Node ke 384 MiB dan build ke satu worker; heap bukan
  total RSS. Backend membatasi concurrency ke 20 dan selalu **satu worker**.
  Jangan mengaktifkan multiple workers, scaling, reload atau background job.
- Build pipeline bawaan Hobby memakai compute terpisah **2 CPU / 8 GB RAM** dan
  mencakup **500 pipeline minutes per bulan**. Batas runtime 512 MB tidak digunakan
  untuk build. Pertahankan tier pipeline bawaan; jangan mengaktifkan Performance.
  Jika akun sudah mempunyai metode pembayaran, set pipeline spend limit ke **$0**
  melalui Workspace Settings → Build Pipeline agar tidak membeli menit tambahan.
- Tidak ada database/disk persisten. Seluruh sesi, file CSV yang diterima, koreksi,
  versi statement dan audit disimpan di memori backend. **Sleep, restart, redeploy
  atau expiry menghapus sesi beserta evidencenya**; dataset awal dibuat kembali
  secara deterministik. Reset akun tetap mempertahankan versi/audit dalam sesi
  yang masih hidup, sesuai perilaku sebelumnya.
- Satu browser/profile mempunyai cookie signed, HttpOnly, Secure, SameSite Strict,
  berlaku 8 jam. Tab pada profile yang sama berbagi sesi; profile/incognito berbeda
  terisolasi. Backend menghapus sesi yang tidak dipakai 30 menit, pada permintaan
  state berikutnya. Setelah expiry, refresh memuat state awal. Cookie bukan
  penyimpanan state atau bukti identitas pegawai.
- Batas 100 state siklus dipertahankan. Admission mencadangkan seluruh 12 siklus
  untuk satu browser: maksimal **8 sesi browser aktif**. Sesi kesembilan mendapat
  HTTP 503 dan Retry-After, tanpa meninggalkan portfolio setengah terbuat atau
  mengusir pekerjaan aktif. Sesi tidak aktif dan preview miliknya direklamasi.
- Batas CSV tetap 1 MiB/500 baris, 4 preview per siklus/48 global, expiry 15 menit,
  10 acceptance per siklus. Tambahan guard memori: 32 MiB retained input bytes
  global (penghitungan konservatif) dan 10.000 baris import yang dipertahankan.
  Jika penuh, input baru ditolak; sumber/versi lama tidak dibuang. Request JSON
  proxy dibatasi 2 MiB agar CSV base64 masih dapat dipreview.
- HTTP Basic melalui HTTPS adalah gerbang sandbox bersama, bukan SSO, RBAC atau
  identitas auditor produksi. Browser dapat menyimpan kredensial Basic sampai
  ditutup; gunakan profile khusus presentasi dan jangan menyimpan password pada
  komputer umum. Tutup profile setelah penggunaan. Rotasi password di frontend
  jika akses tersebar; rotasi kunci API di **kedua** layanan jika bocor.
- Backend publik menolak seluruh endpoint operasional/catalog tanpa
  `X-Reveal-Api-Key`. `/` dan `/health` hanya liveness umum; docs/OpenAPI dimatikan.
  Frontend `/healthz` juga hanya liveness, tidak menjamin backend siap. Proxy
  memverifikasi akses sendiri, menggunakan session ID dari cookie signed,
  mengabaikan kunci/session header browser, hanya meneruskan route yang dikenal,
  memeriksa same-origin JSON untuk mutation, serta tidak meneruskan cookie,
  Authorization browser atau credential backend ke browser.
- Tidak ada retry otomatis untuk mutation. Jika timeout, refresh snapshot dan
  audit terlebih dahulu: aksi mungkin sudah tercatat. Gunakan data sintetis atau
  CSV contoh; jangan mengunggah data pribadi/produksi untuk kompetisi ini.

## Tes live setelah Anda deploy

1. Frontend `/healthz` dan backend `/health`: HTTP 200, tanpa login.
2. Frontend `/overview` pada profile baru: meminta akses; password salah tidak
   membuka aplikasi. Backend `/portfolio` tanpa API key: HTTP 401.
3. Masuk frontend. Tunggu indikator backend Connected. Pastikan IndonesiaRe dan
   Guided Demo terlihat; buka Overview, My Work, Accounts, Source Inventory.
4. DevTools → Network: request operasional browser menuju
   `https://URL-FRONTEND/api/backend/...`. Tidak boleh ada `localhost`, request
   langsung ke backend, atau header `X-Reveal-Api-Key` dari aplikasi browser.
5. Start Guided Demo → correction → claim review → reconciliation → sign-off →
   release → bank receipt → allocation → audit. Bahtera Life Q2 2026 menghasilkan
   controlled statement **IDR 442.500**, residual **0**. Release sebelum kontrol
   lengkap harus tetap ditolak.
6. Periksa statement version dan audit. Reset sandbox pada Cycle tools:
   net adjustment kembali **IDR 17.500**, versi/audit sebelumnya tetap ada selama
   proses backend belum restart dan sesi belum expired.
7. Intake: upload CSV contoh → preview → mapping → confirmation + reason → accept.
   Pastikan klasifikasi imported premium terlihat, perhitungan/queue ikut berubah,
   sumber tidak berubah saat controlled correction diterapkan.
8. Profile/incognito kedua harus memuat state awal; tab kedua profile yang sama
   memakai state yang sama. Periksa tampilan mobile.
9. Uji reset hosting hanya setelah menyimpan evidence: Dashboard backend →
   **Manual Deploy → Deploy latest commit**. Setelah Live, refresh frontend:
   sesi kembali ke dataset awal. Ini perilaku memori yang diharapkan.
10. Jika 503 kapasitas: hentikan permintaan dari profile yang tidak digunakan dan
    tunggu 30 menit, lalu refresh. Jangan menaikkan limit atau membeli resource.

## Pemecahan masalah

| Gejala | Langkah |
| --- | --- |
| Sandbox hosting configuration is incomplete | Periksa semua secret frontend, panjang minimum, URL backend HTTPS publik; simpan dan redeploy. Jangan isi placeholder secret. |
| Backend gagal start | Logs: pastikan `REVEAL_ENV=production`, kunci API minimal 32 karakter, root `backend`, port `$PORT`, worker 1. |
| Control service credentials need administrator attention | Kunci API frontend/backend harus persis sama. |
| Same-origin JSON requests required | Buka domain frontend yang sebenarnya. Biarkan `REVEAL_FRONTEND_ORIGIN` kosong; periksa `RENDER_EXTERNAL_URL` bawaan Render. |
| Waking up / timeout / unavailable | Tunggu kedua layanan bangun; periksa backend `/health`, URL frontend env, lalu refresh. Jangan langsung mengulang aksi keuangan. |
| Session expired | Reload halaman untuk cookie baru; state sebelumnya dapat sudah expired. |
| Build cache panic | Manual Deploy → Clear build cache & deploy; hasil build bersih lokal telah diuji. |
| Suspended / build disabled | Periksa Usage dan kuota gratis, tunggu reset kuota; jangan memilih upgrade. |

## Verifikasi lokal dan sumber

Hasil aktual pengujian disimpan dalam [RENDER_FREE_VERIFICATION.md](RENDER_FREE_VERIFICATION.md).
Tidak ada live deployment yang dilakukan sebagai bagian perubahan branch ini.

Dokumentasi resmi yang diperiksa 8 Oktober 2026:
[Free](https://render.com/docs/free),
[Build Pipeline](https://render.com/docs/build-pipeline),
[Blueprint reference](https://render.com/docs/blueprint-spec),
[Blueprint JSON Schema](https://render.com/schema/render.yaml.json).
Ketentuan provider dapat berubah; periksa label Free dan estimasi $0 saat membuat layanan.
