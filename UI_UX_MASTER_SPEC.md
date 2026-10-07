> **Current shell visual direction (8 Oct 2026):** the user-requested light editorial / REVEAL red direction supersedes dark/cyan styling in this original blueprint. See [docs/UI_SPEC.md](docs/UI_SPEC.md) for the implemented shell visual contract. Accounting, evidence and demo-data rules below remain applicable; future operational modules are not part of this redesign.

# REVEAL UI/UX MASTER SPECIFICATION

**Produk:** REVEAL Control Tower, bagian RE:TRUTH untuk Sentra Re  
**Versi:** 1.0 - blueprint untuk review, 8 Oktober 2026 WIB  
**Status:** spesifikasi yang diusulkan; belum merupakan implementasi atau persetujuan bisnis  
**Pengguna utama:** Technical Accounting Analyst  
**Lingkungan utama:** desktop; tablet untuk operasi terbatas; mobile untuk monitoring  
**Bahasa dokumen:** Indonesia. **Bahasa antarmuka yang diusulkan:** English, konsisten pada seluruh layar. Istilah treaty dan sumber dipertahankan.  
**Deliverable:** isi lengkap `docs/UI_UX_MASTER_SPEC.md`. Tidak ada kode aplikasi yang diimplementasikan dalam pekerjaan ini.

## A. Executive UX Concept

### A.1 Konsep pengalaman

REVEAL adalah ruang kerja kontrol Technical Accounting yang menghubungkan **masalah yang terlihat, bukti sumber, tindakan pemilik, dan kesiapan output**. Overview menjawab: “Apa yang menghambat penutupan periode dan angka mana yang sudah terkendali?” Analis melanjutkan langsung ke antrean, melihat nilai asli dan hasil standardisasi, menyiapkan koreksi atau permintaan revisi cedant, menjalankan ulang kontrol, lalu membuktikan rekonsiliasi dan lineage output.

Pengalaman utama terdiri atas tiga lapisan:

| Lapisan | Isi | Keputusan pengguna |
| --- | --- | --- |
| Control | status akun, gate, deadline, blocker dan coverage | Prioritaskan intervensi |
| Work | validation queue, reconciliation workspace, claims review | Kerjakan dan dokumentasikan penyelesaian |
| Evidence | source cell, rule version, calculation basis, reviewer, event history | Buktikan angka dan perubahan |

REVEAL menghasilkan **controlled accounting output**, bukan keputusan repricing otomatis. RE-RATE memakai output tersebut untuk studi pengalaman; REBIND memanfaatkan bukti untuk governance dan negosiasi treaty. Badge “Ready for actuarial review” berarti syarat data untuk scope tertentu terpenuhi, bukan tarif sudah memadai atau risiko pasti memburuk.

### A.2 Dasar bukti dan hierarki sumber

Gunakan kategori berikut dalam dokumen, konfigurasi, dan catatan implementasi:

- **CASE FACT:** dinyatakan dalam PDF case. Bukan hasil kalkulasi ulang.
- **PROJECT CONTEXT:** isi brief atau dokumen strategi tim; bukan bukti independen tentang data atau kode.
- **DESIGN ASSUMPTION:** pilihan pengalaman, workflow, threshold atau contoh sintetis yang diusulkan.
- **TECHNICAL ASSUMPTION:** rancangan struktur aplikasi/API/data yang perlu dicocokkan dengan repository.
- **INTERPRETATION:** implikasi analitis dari fakta; tidak sama dengan fakta.
- **RECOMMENDATION:** keputusan desain yang disarankan berdasarkan implikasi tersebut.
- **DATA GAP:** informasi yang belum tersedia atau belum diverifikasi.

| ID | Sumber yang dipelajari | Kedudukan dan penggunaan |
| --- | --- | --- |
| S1 | `project_sources/01-Case-Semifinal-ABCC.pdf`, 14 halaman | Source of truth kasus; referensi menggunakan nomor halaman PDF |
| S2 | `project_sources/02-GUIDEBOOK-SEMIFINAL-JEJAK-ABCC-2026.pdf`, 12 halaman | Ketentuan semifinal; seluruh halaman ditinjau secara visual karena PDF berbasis gambar |
| S3 | `upload/Pasted text.txt` | Brief UI/UX saat ini; permintaan A–S dan arsitektur yang dilaporkan pengguna |
| S4 | `Pasted markdown.md`, dokumen RE:TRUTH, versi sumber terakhir tersedia bertanggal 6 Oktober 2026 | Konteks strategi tim, tiga pilar dan sembilan modul; angka turunannya belum dihitung ulang dalam pekerjaan ini |

Urutan penyelesaian konflik: S1 untuk ketentuan case; S2 untuk ketentuan lomba; S3 untuk scope UI saat ini; S4 untuk kesinambungan strategi. Konflik dicatat, tidak diselesaikan melalui angka tersembunyi. Spesifikasi ini menjadi acuan UI setelah review, bukan pengganti treaty atau sumber perhitungan.

### A.3 Fakta case yang membentuk desain

| CASE FACT | Sumber | Konsekuensi UI |
| --- | --- | --- |
| A/E yang dilaporkan naik 103% menjadi 112%; pricing mengusulkan kenaikan rata-rata 15% | S1 p.4 | Label `Reported A/E`; tidak mengklaim angka bersih atau kenaikan sudah disetujui |
| Audit belum dapat merekonsiliasi RK dengan bordereau; analis penyeragaman resign; cedant terbesar mengeluhkan keterlambatan penyelesaian dana 26 hari | S1 p.4 | Source lineage, reusable mapping, reconciliation blockers, settlement timeline |
| Data lolos tanpa perbaikan manual 38%; standardisasi 9 hari kerja; RK 21 hari dengan batas internal 10 hari; revisi RK 24% | S1 p.6 | Panel baseline tersendiri; tidak menyalin angka ke live metrics |
| Selisih RK belum dijelaskan; kas tak teridentifikasi menumpuk; proses klaim rata-rata 12 hari kerja dengan empat checkpoint administratif | S1 p.6 | Antrean selisih dan kas; triase risiko berbasis aturan dengan alasan eksplisit |
| Data Januari 2025–Juni 2026; empat file premi format asli; register klaim, draft RK, bank, treaty, rate dan schema 106 field | S1 pp.8–9 | Cedant-specific mapping; mode data, completeness manifest dan schema version |
| Tidak ada outstanding claim di luar yang tercatat pada register; bunga teknis 6% per tahun | S1 p.8 | Tidak mengarang klaim tambahan; bunga bukan discount rate proyek atau formula default UI |
| Reasuransi jiwa proporsional; Bahtera Life dan Cakrawala Life; PA, TL, AJK manfaat menurun dan Bancassurance individu | S1 p.10 | Product/treaty-specific rules; tidak memakai model general insurance generik |
| Usia masuk 18–65; attained age pada renewal dengan ANB | S1 p.10 | Pisahkan entry-age test dan premium-age test; tampilkan tanggal basis |
| Retensi PA/TL Rp400 juta; AJK Rp300 juta; surplus maksimum 5 lines; AJK share Sentra Re 65% sum at risk berjalan | S1 p.10 | Parameter menurut produk, treaty dan effective date; jangan menyamaratakan kapasitas |
| Komisi PA 30%, TL 12,5%, AJK 10%, Bancassurance 15%, fakultatif nil; basis premi risiko standar di luar extra premium | S1 p.11 | Calculation evidence memisahkan standard premium, extra dan commission base |
| Profit commission 20%; management expense 5% premi; deficit carry forward 3 tahun | S1 p.11 | Breakdown input dengan carry-forward source; belum ada ledger berarti `Not assessable` |
| CI early 25%, maksimum Rp250 juta; advanced 100% dikurangi early yang telah dibayar, accelerated; waiting 90 hari, survival 14 hari; contestability 24 bulan | S1 pp.11–12 | Applicability per rider dan claim; contestability sebagai review signal, bukan bukti fraud |
| Periode akun triwulanan; bordereau D+30, RK D+45, settlement D+60 | S1 p.12 | Treaty timeline terpisah dari internal turnaround |
| Anggaran Rp400 juta enam bulan pertama; enam analis dengan satu sudah resign; cedant tidak bisa dipaksa mengganti format | S1 p.14 | Pilot terbatas, ownership workload, mapping internal, tidak membangun portal cedant penuh dulu |

**INTERPRETATION:** kenaikan reported A/E dan kegagalan kontrol terjadi bersamaan. Ini mendukung kebutuhan pembuktian data; belum membuktikan bahwa seluruh penurunan performa hanya disebabkan data.

### A.4 Batas verifikasi dan konflik penting

1. Workspace yang diperiksa hanya berisi brief dan dua PDF sumber. Tidak ada repository aplikasi, `docs/UI_SPEC.md`, `frontend/AGENTS.md`, `backend/main.py`, package manifest, atau hasil health connection. Next.js–FastAPI merupakan **PROJECT CONTEXT**, belum implementation fact.
2. File A–G, tabel tarif, detail treaty, schema 106 field, model Excel dan hasil kalkulasi tidak tersedia. Jangan menciptakan nama/nomor canonical field atau menyatakan parser/rule sudah terbukti berjalan.
3. S4 menyebut LR 84% → 68% → 57%, Rp488,2 juta kas belum teridentifikasi, eksposur bank Rp9,08 miliar, serta berbagai jumlah polis/klaim. Semua merupakan **temuan yang dilaporkan dokumen tim, belum diverifikasi**; tidak boleh menjadi operational dataset secara otomatis.
4. S4 mengusulkan STP ≥85%, standardisasi ≤2 hari, RK ≤10 hari, revisi <5% dan clean-claim ≤5 hari. Label `Proposed target`, bukan achieved result, case fact, atau SLA yang telah disepakati.
5. S4 menyebut toleransi rekonsiliasi ≤0,5% atau ≤Rp5 juta seolah berasal dari treaty. PDF case tidak memuat toleransi itu dan treaty rinci belum diperiksa. Jangan hard-code angka atau operator OR/AND tersebut. Default demo: exact match untuk contoh sintetis; production policy: belum dikonfigurasi.
6. Hard stop dalam S4 diterjemahkan sebagai **processing/release hold**. Keputusan liability, penolakan dan recovery tetap memerlukan claims authority, bukti, dan ketentuan applicable. Gender/diagnosis mismatch, polis tidak ditemukan, atau contestability sendiri tidak cukup menjadi keputusan reject otomatis.
7. Baseline 38% tidak menjelaskan unit denominator. Jangan menyebut “62% incoming records bermasalah” sebagai case fact. Unit record untuk metrik aplikasi adalah design assumption dan perlu dicocokkan dengan baseline.
8. Internal RK 10/21 hari tidak menyebut titik awal dan jenis hari; D tidak didefinisikan secara eksplisit dalam tabel case. Demo mengasumsikan D = akhir kuartal dan offset kalender; beri label konfigurasi sementara. Jadwal riil menunggu konfirmasi. Hari kerja butuh kalender libur; klaim dan standardisasi case memang dinyatakan hari kerja.
9. Guidebook: semifinal proposal maksimum 15 halaman di luar sampul, daftar isi dan pustaka; deadline tercantum 8 Oktober 2026, 23.59 WIB (S2 halaman PDF 7). Master spec ini adalah dokumen kerja terpisah, bukan proposal yang otomatis memenuhi batas tersebut. Demo 2–4 menit adalah rancangan pengalaman, bukan durasi wajib semifinal.

## B. Product Design Principles

| Prinsip | Aturan implementasi | Tanda kegagalan |
| --- | --- | --- |
| Evidence before confidence | Tiap angka memiliki scope, basis, timestamp dan link evidence | Gauge trust tanpa definisi |
| Control before decoration | Komponen harus mengarah ke keputusan atau tindakan | Chart tidak punya drill-down |
| Analyst first | Antrean dan next action lebih dominan daripada grafik ringkasan | Analis berpindah lima halaman untuk satu issue |
| Preserve source truth | Raw file immutable; koreksi versioned dan dapat ditelusuri | Edit nilai asli di tempat |
| Human accountable | Maker, reviewer, reason dan action authority terlihat | Tombol “Fix all” tanpa bukti |
| One consistent state | Queue, drawer, overview dan output memakai run yang sama | Badge berubah tetapi angka lain tetap lama |
| Separate evidence types | Baseline, demo, imported dan target terpisah | Angka S4 tampil sebagai kalkulasi terbaru |
| No false green | Missing source/config dan unknown tidak dianggap pass | Zero blockers karena rule belum dijalankan |
| Explainable triage | Klaim menampilkan flags dan rule basis | AI risk score tanpa model nyata |
| Progressive disclosure | Summary → worklist → source/rule/history | Semua 106 field tampil sejak awal |
| Role-appropriate action | Hak akses diuji di backend; view mode bukan security | Role switch dianggap autentikasi |
| Reproducible output | Snapshot mengikat source, rules, mapping dan approval | Export tidak bisa dibuat ulang |

**North-star UX:** dari blocker pada Overview ke lokasi sumber dan alasan rule dapat dicapai dalam maksimal tiga tindakan navigasi. Ini acceptance target desain, belum hasil usability test.

### B.1 Roles dan authority yang diusulkan

Seluruh matriks berikut **DESIGN ASSUMPTION**, menunggu approval pemilik proses. Maker-checker tidak harus memakai nama departemen yang sama dengan three lines pada S4; validasi bisnis dan audit independen merupakan kontrol yang berbeda.

| Tindakan | TA analyst | TA manager/checker | Claims reviewer | Actuary/Pricing | Management | Internal audit |
| --- | --- | --- | --- | --- | --- | --- |
| Lihat data scope yang diizinkan | Ya | Ya | Claims scope | Controlled outputs | Aggregate | Read-only evidence |
| Upload/map, draft adjustment, assign issue | Ya | Ya | Tidak | Tidak | Tidak | Tidak |
| Approve mapping, material adjustment atau cash allocation | Tidak untuk pekerjaan sendiri | Ya, dengan segregation | Tidak | Tidak | Tidak | Tidak |
| Review claim dan putuskan liability | Tidak | Hanya bila diberi mandat claims | Ya sesuai mandat | Tidak | Tidak | Tidak |
| Approve statement/export readiness | Tidak | Ya, sesuai gate | Klaim scope saja | Review analytical use | Tidak | Tidak |
| Ubah rules/threshold | Usulkan | Approve operational policy | Approve claim policy | Approve actuarial basis | Tidak | Tidak |

Demo boleh memiliki role selector dengan label `Demo role`; bukan login atau bukti RBAC siap produksi. Admin teknis tidak otomatis berhak memutuskan klaim.

## C. Information Architecture

### C.1 Navigation dan alasan pengelompokan

Pertahankan tujuh destinasi; kelompokkan secara visual menjadi `Control`, `Data Operations`, `Financial & Risk Controls`, dan `Evidence`. Ketujuhnya berbagi scope dan entity, bukan tujuh dataset terpisah.

| Group / route | Module | Purpose dan primary question | Main action | Information dan drill-down | Empty / error |
| --- | --- | --- | --- | --- | --- |
| Control `/overview` | Overview | Apa yang menghambat readiness akun? | Open next blocker | Gate, pipeline, queue, account matrix → queue/detail | No runs → intake; gagal summary → retry dengan scope |
| Data Operations `/intake` | Data Intake | File apa diterima dan bagaimana dipetakan? | Receive, map, standardize | Batch, source manifest, mapping → source preview | No files → upload; parse fail → remediation |
| Data Operations `/data-quality` | Data Quality | Masalah berulang berasal dari mana? | Filter issues dan open validation | Category, field, cedant, recurrence → filtered queue | Not assessed; gagal aggregate tetap bisa ke worklist |
| Data Operations `/validation` | Validation | Record/rule apa gagal dan siapa menyelesaikan? | Review, request revision, rerun | Exceptions, calculation evidence → record/source/history | No open issues hanya jika full run; run failed → failed state |
| Financial & Risk `/reconciliation` | Reconciliation | Bordereau, RK dan kas sesuai pada basis apa? | Resolve delta, allocate, prepare release | Pairwise comparisons, amounts, match groups → evidence | Missing counterpart; parse/sign policy error |
| Financial & Risk `/claims` | Claims Review | Klaim mana perlu intervensi dan mengapa? | Review, evidence request, recommendation | Claim context, risk flags, amounts → claim/rules/payment links | No register; rule failure → assessment unavailable |
| Evidence `/audit` | Audit Trail | Siapa mengubah apa berdasarkan sumber apa? | Trace/filter/export authorized | Events, before-after, output lineage → source or output | No events; retrieval failure → retry |

**Data Quality ≠ Validation:** pertama adalah diagnosis pola dan kualitas, kedua adalah antrean eksekusi. Data Quality menggunakan rule results yang sama; tidak memiliki issue status atau workflow resolution kedua. Jika waktu MVP terbatas, Data Quality cukup read-only summary yang mengarah ke Validation.

**Reconciliation ≠ Claims Review:** reconciliation mengontrol kesesuaian transaksi/akun; claims review mengontrol eligibility dan risiko. Payment mismatch tidak otomatis berarti klaim tidak layak.

### C.2 Canonical scope dan entity

**DESIGN ASSUMPTION:** unit penutupan adalah `AccountScope = cedant + treaty + accounting_period + currency`; tambahkan product jika treaty memerlukannya. Semua aggregate lintas scope menyebut coverage. Pilihan `All cedants` tidak berarti bank tanpa identitas dapat diasosiasikan ke salah satu cedant.

Entities minimum: `SourceFile`, `Batch`, `MappingVersion`, `CanonicalRecordVersion`, `RuleVersion`, `ValidationRun`, `Exception`, `Claim`, `ReconciliationRun`, `MatchGroup`, `StatementVersion`, `OutputSnapshot`, `AuditEvent`, `AccountScope`.

IDs bersifat opaque dan stabil; nomor polis/claim adalah string, bukan number. Canonical schema mempertahankan nomor field dari G setelah G tersedia. UI model boleh bernama deskriptif; mapping ke nomor field tidak boleh ditebak.

## D. Application Shell Specification

### D.1 Geometry

| Area | Desktop default | Behavior |
| --- | --- | --- |
| Sidebar | 232 px expanded, 64 px collapsed | Sticky full-height; preference per browser/user |
| Global header | 56 px | Sticky; opaque surface; border bawah |
| Scope/freshness strip | min. 32 px | Scope ringkas, mode data, last successful run; wrap saat perlu |
| Main content | padding 24 px, grid 12 columns, gap 16 px | Max content width 1680 px, centered; ≥1280 px nyaman |
| Page heading | 24 px title + satu baris description | Actions kanan, wrap dengan urutan tetap |
| Local toolbar | controls 36 px; gap 8 px | Filter module; applied chips di baris berikutnya |

Halaman dapat vertikal scroll. Tabel lebar scroll secara lokal. Jangan membuat seluruh body horizontal scroll. Sidebar tidak memakai gradient, hero logo besar atau dekorasi.

### D.2 Sidebar

Header brand `REVEAL` dengan descriptor `Technical Accounting`; tiny `RE:TRUTH` hanya metadata. Gunakan wordmark sederhana sampai aset brand disepakati. Nav item 40 px; ikon 18 px; selected item surface biru gelap, cyan bar 2 px kiri, label terang. Active state berdasarkan route, bukan hover.

Expanded menunjukkan group labels dan label module. Collapsed menunjukkan ikon dan tooltip pada hover/focus; accessible names tetap tersedia. Module counts hanya untuk actionable unresolved queue, bukan semua data. Jika data gagal dimuat, badge `—`, bukan `0`.

Footer: backend status (`Connected`, `Unavailable`, `Unknown`), last check dan profile menu. Status API tidak boleh menjadi status data integrity. P0 profile hanya role demo; settings/config viewer read-only P1. Navigation yang belum dibangun ditandai `Planned` dan tidak diarahkan ke halaman palsu yang tampak selesai.

### D.3 Header: global vs local

Global: breadcrumb/page context, cedant selector, quarter selector dan profile. Treaty/currency sebagai scope refinements dalam popover `Scope`; selections terlihat di strip. Default quarter yang diusulkan `Q2 2026`, data cutoff 30 Juni 2026; available periods bersumber dari manifest, tidak disamakan dengan hari ini.

Local: upload type, file, source version, severity, owner, issue status, claim product, match status, rule category dan table search. Baseline bukan subjek global filter; panelnya menulis `Case baseline - fixed reference`.

Tidak ada global search atau notification bell di P0: belum ada index global atau mekanisme notification yang dibuktikan. P1 exact-ID search dapat ditambahkan jika memiliki hasil lintas entity dan akses terkendali; critical alerts tetap dapat diakses lewat Overview.

Perubahan scope mengosongkan selection dan pending bulk actions. Query diperbarui; data scope lama tidak boleh tampil dengan label scope baru. Jika edit belum disimpan, tampilkan discard confirmation lokal. Untuk filter tambahan yang belum diterapkan, tampilkan pending state dan `Apply`.

### D.4 Data provenance strip

Wajib sepanjang aplikasi: `DEMO DATA` atau `IMPORTED DATA`; `Run <id>`; `As of <timestamp>`; scope completeness (`3/4 required sources available`, contoh sintetis). Imported berarti asal file nyata, bukan sudah validated. Case baseline hanya terlihat dalam panel baseline terpisah. Exports memuat provenance mode, snapshot, cutoff dan exceptions disclosure.

## E. Detailed Overview / Control Tower Specification

### E.1 Hierarchy dan grid desktop

| Urutan / posisi | Component | Intent / isi | Primary action |
| --- | --- | --- | --- |
| 1 / full 12 cols | Account Control Banner | Readiness statement, unresolved blockers, required evidence coverage, latest successful run | `Review blockers` atau `Review output` |
| 2 / full 12 cols | Processing Pipeline | Mutually exclusive record states + basis dan run | Klik stage membuka scope queue |
| 3 / left 8 cols | Exception Command Center | Maks. 6 issue teratas + total distinct blocked records; owner, age, next action | `Open queue`, drawer row |
| 3 / right 4 cols | Release & Settlement Controls | Accounting release gate dan cash settlement gate sebagai dua checklist terpisah | `Open reconciliation` |
| 4 / left 8 cols | Account/Cedant Control Matrix | Akun per treaty-period-currency, gate coverage, unresolved variance, deadline, owner | Filter scope atau open account |
| 4 / right 4 cols | Claims Attention | Flagged unresolved claim count, amount basis, top reasons, coverage | `Review claims` |
| 5 / left 8 cols | Decision Evidence | Reported vs controlled data availability, basis comparison dan exclusions | `Inspect snapshot` |
| 5 / right 4 cols | Recent Activity | Maks. 5 attributable domain events | `View audit trail` |

Target desain: pada 1440×900, banner, pipeline dan awal exception list terlihat tanpa scroll; seluruh page sekitar 1,5–2 viewport, bergantung isi. Tinggi tidak di-hard-code sehingga zoom/text wrapping tetap aman. Pada layar lebih sempit, exception command center tetap lebih dulu daripada comparison charts.

### E.2 Account Control Banner

Konten wajib: status headline, current scope, reason utama, coverage dan timestamp. Contoh copy, **DEMO DATA**: `Statement release blocked` / `1 blocking exception remains in this account` / `Review blockers`.

Status release yang diusulkan:

| Status | Kondisi | Color / icon | CTA |
| --- | --- | --- | --- |
| Not assessed | Required source/rule/run belum tersedia | Neutral / circle-dash | Complete inputs |
| Processing | Run aktif; readiness belum final | Blue / spinner | View run |
| Blocked | Minimal satu blocking failure atau mandatory claim review belum selesai | Red / shield-alert | Review blockers |
| Review required | Semua kalkulasi selesai; warning/approval belum selesai | Amber / clipboard | Review evidence |
| Ready for approval | Validation dan bordereau–RK gate lulus; approvals final belum ada | Cyan / check outline | Review release |
| Released | Approved snapshot dan statement version tersimpan | Green / shield-check | Inspect output |
| Superseded | Sumber/rule baru membatalkan currency of prior assessment | Neutral / history | Reassess current version |

Jika backend error: tampilkan error band, jangan konversi menjadi domain `Blocked` atau hijau. Jika ada last successful snapshot, label `Stale snapshot - controls may have changed`; tindakan release dinonaktifkan sampai assessment baru sukses.

Tidak pakai `Portfolio healthy` jika hanya satu akun diuji. All-account rollup menggunakan jumlah account scope per status dan worst blocker; akun belum assessed tetap terhitung. Satu gate lolos tidak memberi warna hijau pada seluruh portofolio.

### E.3 Pipeline: stock dan throughput dipisahkan

**P0 stock strip**, bukan funnel dengan denominator yang berubah. Bucket record dari run yang sama: `Received / Standardized / Validated / Reconciled / Cleared`; `On hold` branch menunjukkan record yang tertahan plus stage asal. Bucket mutually exclusive berdasarkan last completed stage; held record dikeluarkan dari bucket aktif. Record yang sudah cleared tidak juga dihitung pada validated bucket.

Formula: active-stage records + held records = unique included records in selected run. Superseded, excluded dan rejected-source rows dilaporkan terpisah. Claims rows tidak digabung dengan premium rows; toggle dataset menunjukkan denominator. Nonapplicable reconciliation tidak dianggap pass: tampilkan alasan dan applicable-unit scope.

P1 throughput mode menunjukkan stage completion cumulative, dengan label `Cumulative completions - do not sum`. Jangan menggabungkan cumulative dan current-state count dalam satu bar tanpa penjelasan. Stage click menambahkan run, dataset, stage/hold origin dan scope pada URL tujuan.

### E.4 Exception Command Center

Default ordering: release-blocking dahulu, kemudian priority, overdue deadline, aged unresolved, stable ID. Materiality hanya dipakai jika amount currency comparable. Jangan ranking lintas mata uang tanpa basis FX. Data-impact amount adalah **estimated affected amount**, bukan savings atau confirmed loss.

Kolom: exception ID; account/source; issue summary; severity; affected record count; financial basis (jika ada); owner; age; next action. Header memberi dua angka berbeda: `Open issues` dan `Distinct records affected`; satu record dapat memicu banyak rule. P0 tidak menggunakan AI recommendations; next action dipetakan ke rule/remediation type.

Klik row membuka detail sheet; CTA `Open queue` menuju validation atau reconciliation/claims sesuai issue origin. Manager mode mengganti owner filter default menjadi all; Analyst default `My work` dengan pilihan unassigned. View mode tidak mengubah security authority.

### E.5 Release & Settlement Controls

**Statement release:** final bordereau exists → applicable rules evaluated → blockers resolved → bordereau–RK explained/reconciled → required reviews approved → snapshot signed off. Klaim yang tidak menjadi bagian statement tidak memblokir akun lain.

**Settlement close:** statement released → bank records received → allocation approved → unmatched cash/differences explained → settlement reconciled. Unreceived payment sebelum jatuh tempo tidak otomatis error. Kas belum masuk tidak mencegah penerbitan RK yang diperlukan untuk pembayaran. Bank anomaly yang menimbulkan blocker lain dicatat secara eksplisit dengan alasan dan scope.

Deadline card menulis actual start, due, clock type dan delay. Baseline `21 days vs internal limit 10 days` berada pada reference panel; tidak dipakai menghitung deadline quarter tanpa anchor yang terkonfirmasi.

### E.6 Decision Evidence: membedakan distorsi data dari risiko

P0 tabel ringkas: `Reported`, `Controlled`, `Difference explained`, `Remaining uncertainty`. Reported A/E 112% dapat ditampilkan hanya sebagai **CASE BASELINE**, tanpa plot tren buatan. Controlled A/E default `Not calculated - exposure and mortality basis not integrated`.

Jika metrik kemudian dihitung: tampilkan segment, period, premium basis, claim inclusion basis, exposure/expected basis, input versions, sample size, excluded amounts dan reasons. Bandingkan sebelum/sesudah pada cohort yang sama; jika scope berubah, tandai `Not directly comparable`.

**P1 decision evidence bridge:** observed movement → attributable data corrections → remaining movement requiring actuarial assessment. Residual bukan otomatis true deterioration; perlu exposure, mix, development, credibility dan timing analysis. A/E dan LR tidak interchangeable. Jangan menghilangkan excluded rows agar ratio “membaik” tanpa disclosure. Show clean subset dan total coverage bersamaan.

### E.7 Metric dictionary: kontrak sebelum visual

Semua formula berikut **DESIGN ASSUMPTION**; engine menghitung, UI memformat. Unknown/null berbeda dari zero. Denominator zero menghasilkan `Not assessable`, bukan 100%.

| Metric | Definisi dan denominator | Basis / caveat | Action |
| --- | --- | --- | --- |
| First-pass validation rate | Unique applicable records yang lolos seluruh blocking checks pada initial run tanpa intervention / unique applicable initial records | Initial immutable run; bukan “current pass rate”; baseline 38% belum terkonfirmasi denominator | Inspect initial run exceptions |
| Current clearance rate | Unique records released for scope / total current included records | Coverage dan excluded rows ikut terlihat; tidak membuktikan akurasi absolut | Inspect held/excluded records |
| Blocking issues | Open blocking exceptions current assessment | Issue count, distinct record count terpisah | Review blocking queue |
| Mapping coverage | Required applicable fields mapped / total required applicable fields | Tidak mengasumsikan semua 106 wajib bagi tiap produk | Open required mappings |
| Rule evaluation coverage | Applicable records dengan semua applicable rules dievaluasi / applicable records | Not applicable dan missing config dibedakan | Inspect not-evaluated subset |
| Reconciliation coverage | Assessed reconciliation groups / required groups | Count dan value coverage terpisah | Complete missing comparisons |
| Unresolved gross difference | Sum absolute unresolved deltas per currency dan pair | Jangan saling net-off premium/claim; avoid double-count economic exposure across pairs | Inspect unresolved line groups |
| Unidentified cash | Received cash residual without approved account owner | Dari allocations ledger; amount dan count; bukan semua outstanding receivable | Open unidentified cash queue |
| Claim review coverage | Registered claims with completed triage / registered claims applicable | Triage completed tidak berarti claim approved | Complete unassessed triage |
| Claim review exposure | Distinct unresolved flagged claims; claimed amount dan net reinsurance amount dipisah | Bukan savings, fraud loss, atau recovery | Review claim evidence |
| Turnaround | Completion timestamp − approved process start | Calendar/business clock eksplisit; median/p90 current data, case average sebagai reference | Inspect overdue work units |
| Statement revision rate | Issued statements revised after issue / issued statements in cohort | Draft changes bukan revision; eligible cohort dan sample count | Inspect statement revision reasons |
| Lineage coverage | Output lines linked to full source→mapping→rule→approval chain / applicable output lines | Satu missing link berarti incomplete; bukan compliance certification | Inspect missing lineage links |
| Recurrence | Same normalized rule+field+cedant terjadi pada ≥2 distinct periods | Design threshold, small sample tidak disebut systemic failure | Open recurring-issue queue |

Setiap MetricPayload membutuhkan `id`, `value|null`, `unit`, `numerator`, `denominator`, `scope`, `data_mode`, `basis`, `computed_at`, `run_id`, `coverage`, `availability_reason`, `definition_version`. Trend memakai definition version sama; bila berbeda, break annotation.

## F. Detailed Operational Module Specifications

### F.1 Data Intake

**Purpose:** menerima format asli cedant, memetakan ke schema baku tanpa menghapus jejak sumber. **Question:** “File ini dapat diproses dengan mapping mana, untuk akun mana, dan apa yang belum jelas?”

**Screen layout:** page action `Receive file`; top input manifest; 8-col batches table, 4-col selected batch summary. Tabs `Batches`, `Mapping templates` (P1 management; P0 selection/version viewer). Batch detail full page dengan source preview dan mapping table, tidak dipaksa masuk drawer kecil.

**P0 upload form:** source category (premium/claims/statement/bank), cedant bila diketahui, period, treaty/currency bila applicable, file. Bank upload boleh `Unassigned` account, kemudian scoped through allocations. Support `.xlsx` dan `.csv` hanya jika parser tersedia; tampilkan supported list dari backend config. Batas demo yang diusulkan 10 MiB/file, satu file/job; belum production sizing. Extension/MIME/security check di backend; spreadsheet macros/formula tidak dieksekusi. CSV delimiter/encoding dan XLSX sheet/header dapat dipilih saat ambiguous.

| Step / state | Yang terlihat | Action / guard |
| --- | --- | --- |
| Idle | Browse/drop + supported type/size + source context | Browse keyboard-operable |
| Selected | Name, bytes, source category, scope, replace/remove | Upload baru saat required metadata lengkap |
| Uploading | Byte progress jika tersedia; cancel status | Upload disable duplicate submission; cancel hanya sebelum server accepted |
| Received | Batch ID, source hash/version, received time | Parse job; tidak menyebut standardized |
| Detecting schema | Sheets, candidate header/delimiter, parser status | Unknown progress: spinner + step, tanpa fake percent |
| Needs mapping | Required-field coverage dan ambiguous source fields | Mapping approval sebelum run |
| Standardizing | Job status + last heartbeat + row counters jika nyata | Tidak membuat fake finished timer |
| Validating | Rule coverage; missing configs | Linked ValidationRun |
| Completed | Accepted/held/excluded counts, rule summary, scope, versions | Open exceptions atau inspect standardized output |
| Failed | Plain-language stage/error + recovery + correlation ID | Retry failed stage yang safe; no duplicate batch |

**Mapping table columns:** canonical number/name (G authoritative), source column, transform, example raw, example normalized, required/applicable, mapping status. Jangan menampilkan “106/106” hanya karena spreadsheet 106 kolom. List fields by `Required`, `Mapped`, `Unmapped`, `Not applicable`; advanced panel seluruh canonical fields.

Transform P0 terbatas pada parser yang diuji: trim, date format, numeric locale, explicit code dictionary dan string preservation. Unknown code tetap unresolved; DOB/amount tidak diisi default. Auto-detection disebut `Suggested mapping`, bukan approved. Template version memuat cedant, source type, schema fingerprint, schema target version, approved_by/at, tests. Mapping change memberi impact preview, version baru dan revalidation; jangan mengubah raw source.

**Lineage preview:** `File → Sheet → Source row → Source column/cell → Standardized field`; simpan raw typed value dan display text bila mungkin. CSV gunakan physical/logical row distinction jika quoted multiline; source locator harus bisa direproduksi. Excel numeric policy ID yang sudah kehilangan leading zeros tidak otomatis dipulihkan; beri source-quality issue.

**Duplicate file:** hash sama + source context sama → `Already received` dengan link batch. Identical bytes untuk context lain membutuhkan explicit explanation, bukan silent duplicate. Revised file mempunyai relationship `supersedes`; original tetap tersedia; business record matching dan duplicate-rule lintas file terpisah dari file hash.

**Completion counts:** parsed unique source rows = included + excluded + malformed/unparseable rows. Jangan menghitung header/blank/footer sebagai policy tanpa schema evidence. File rejected sebelum parse berarti record counts `Unknown`.

**Empty:** `No files received for this scope` + `Receive file`. **Error:** password-protected/corrupt workbook → `File could not be read` + accepted format/reupload; missing schema → `Canonical schema is not configured`. **Acceptance:** format sumber tidak dipaksa berubah; setiap transformed field punya locator dan mapping version; rerun tidak membuat duplikat.

### F.2 Data Quality

**Purpose:** menemukan pola kualitas dan recurring friction; **question:** “Apa masalah dominan, dari mana, dan apa prioritas perbaikan hulu?”

**Layout:** assessment coverage strip; category bars 7 cols; field/cedant summary 5 cols; full-width issue groups table. P0 tidak memakai composite quality score: bobot belum disepakati dan rata-rata dapat menyembunyikan blocker. P1 score hanya setelah weight, denominator, missing treatment dan version disahkan, dengan dimensions tetap terlihat.

**Categories yang diusulkan:** schema/completeness, identity/code, date/age, financial calculation, treaty capacity/share, lifecycle, duplicates. Categories adalah taxonomy desain; hasil S4 enam families dapat dipetakan tanpa mengubah rule facts. Claim eligibility/risk dipisahkan dari data defects.

**Issue group columns:** rule category; field; cedant; affected distinct records; issue count; periods seen; last occurrence; blocker count; accountable owner; `Open queue`. Filters: run, category, field, product, cedant, recurrence. Cedant comparison harus normalized menggunakan rate dan volume denominator, bukan hanya jumlah exception. Minimum periods dua untuk recurrence; jika hanya satu file, tampilkan `History not available`.

Tidak menyatakan `Accurate` hanya karena syntactically valid. Field completeness rate tidak sama dengan first-pass rate. Per-row multi-issue overlap memberi warning “One record may appear in multiple categories”.

**Drill-down:** category/field click → Validation query dengan filter identik; user kembali ke aggregate tanpa kehilangan scope. **Empty:** source exists tetapi belum run → `Quality has not been assessed`; full assessed tanpa defects → `No quality exceptions detected by configured rules`. **Error:** aggregate unavailable, tampilkan retry dan link operational queue bila queue masih tersedia.

### F.3 Validation

**Purpose:** workbench untuk rule failures dan penyelesaian yang dapat diaudit. **Question:** “Mengapa record gagal, siapa pemiliknya, dan apa bukti penyelesaiannya?”

**Layout:** coverage/run strip → queue tabs `Open`, `Awaiting cedant`, `Pending review`, `Resolved`, `All`; toolbar severity/category/owner/status + exact policy/exception search; issue table; detail sheet.

**Default table:** selection; priority/severity; exception ID; policy/record reference; cedant/product; failed rule; original/standardized field values (compact); owner; status; age; next action. Financial detail di drawer untuk menghindari terlalu lebar. Record can fail many rules; `Group by record` P1, unique-record count P0 wajib.

**Detail sheet:** sticky header (ID, title, severity, state); context (account/record/source); tabs `Evidence`, `Rule & calculation`, `History`. Evidence table: original value, standardized value, proposed corrected value, expected condition, source locator. Rule tab: rule ID/version, effective date, applicability, treaty/rate source, calculation inputs, precision/rounding basis, detected result, remediation. History: all actions associated with issue and record.

| Rule domain | CASE FACT / evidence basis | Required missing detail / UI behavior |
| --- | --- | --- |
| Entry age | 18–65 from S1 p.10 | Entry date basis diperlukan; jangan diuji sebagai max attained age |
| Renewal age | ANB attained age at renewal | DOB, renewal date, tie/leap-day convention; missing convention/config → not evaluated |
| Premium | Rate by age/gender from F | F unavailable; rate unit, modal factor dan EP basis belum diketahui; no invented recalculation |
| Retention/share | Product-specific S1 p.10 | Treaty precedence, aggregation per life, facultative evidence; bancassurance retention tidak diberikan pada tabel tersebut |
| Commission | Rates dan standard-risk-premium basis S1 p.11 | Separate extra premium; amount rounding policy belum tersedia |
| Profit commission | 20%, expense 5%, carry 3 years | Profit definition, prior deficits dan application scope perlu treaty/ledger |
| Lifecycle/duplicates/currency | Context S4 + recommended controls | Rule applicability, identity key, status history, FX source perlu konfigurasi; bukan seluruhnya ketentuan eksplisit PDF case |

Rule outcomes: `Pass`, `Fail`, `Warning`, `Not applicable`, `Not evaluated`, `Run error`. `Not evaluated` karena input/config missing tidak pernah menjadi Pass. Severity terpisah dari workflow state; blocking flag terpisah dari severity untuk control correctness.

**Actions P0:** assign owner; add note; `Prepare cedant correction request`; attach received revision; draft adjustment; submit review; approve/reject adjustment sesuai role; rerun; inspect evidence. Menyiapkan report tidak mengirim email/message. Cedant outreach bukan fungsi otomatis MVP.

**Resolution contract:** tombol resolve tidak boleh sekadar mengganti badge. Source revision atau approved correction menghasilkan record version baru; applicable controls dijalankan ulang; issue closed hanya setelah finding tidak lagi aktif dan evidence linked. Dismiss/false positive membutuhkan checker, reason, applicable policy version; jangan override statutory/treaty condition lewat arbitrary comment. Reopen otomatis saat later run memunculkan failure yang sama; history lama tetap ada.

**Bulk actions:** assign dan prepare report saja di P0. Tidak ada bulk approve/reject claim atau correct amount. Selection hanya current visible result page kecuali user memilih explicit all filtered dengan count confirmation. Applied filter change clears selection.

**Empty:** zero results setelah filter → `No issues match these filters` + clear filters; zero open issues full assessment → completed state dengan coverage. **Error:** rule service unavailable → last valid result stale, no closures/release. **Acceptance:** source value immutable; all material changes reviewed; rerun propagates to Overview dan output readiness.

### F.4 Reconciliation

**Purpose:** membuktikan hubungan bordereau, RK dan bank menggunakan basis/account yang sama. **Question:** “Selisih pada pasangan mana, karena apa, dan siapa yang mengesahkan penyelesaiannya?”

**Layout:** account selector + status strip; tabs `Bordereau ↔ Statement`, `Statement ↔ Cash`, `Unidentified cash`; source version selectors; totals band `Expected / Actual / Difference / Status`; full-width comparison table; match-group detail workspace.

`Expected` berarti control reference yang dipilih, bukan actuarial expected mortality. Bordereau–RK: expected dari approved/final standardized bordereau dan claims inclusion policy, actual dari selected draft/issued RK. RK–Cash: expected net receivable/payable pada statement dan obligations ledger, actual approved allocated bank movements; before due, unmatched can be `Awaiting payment`.

**Dimensions P0:** premium, reinsurance commission dan claims ketika input tersedia; profit commission hanya assessed bila deficit ledger/basis tersedia; net settlement calculated from explicit sign policy. Cash allocations tidak dicampur dengan record validation. Source completeness terlihat untuk setiap dimension.

**Sign convention (DESIGN ASSUMPTION):** insurer's perspective Sentra Re; amounts in detail are positive magnitudes with explicit direction. Statement net: premium − commission − recognized claims − profit commission ± authorized adjustments; net positive = due to Sentra Re; negative = due from Sentra Re. Credit/debit direction parsed from actual statement layout before applying. Display signed delta `Actual − Expected`; keep type/direction labels. Currency separate; approved FX record diperlukan untuk conversion. Jangan memakai sign formula sebelum ledger convention terkonfirmasi.

**Table columns:** account/treaty, line type, period, currency, reference basis, expected, actual, delta signed, tolerance policy, status, explanation, owner. Group totals menunjukkan gross absolute differences; zero net tidak berarti reconciled.

**Statuses:** `Missing source`, `Not assessed`, `Matched`, `Within approved tolerance`, `Difference open`, `Explained - pending approval`, `Resolved`, `Awaiting payment`, `Unallocated`, `Partially allocated`, `Allocation pending approval`. Within tolerance tetap menyimpan residual; bukan exact match. No approved tolerance → no “within tolerance” result.

**Pairwise bukan equality mentah:** bordereau contains transaction components; RK net obligations; bank settlement bisa lintas akun, sebagian, berulang atau beda tanggal. Comparison menggunakan match groups dan rollforward bila opening balance/adjustment relevan; missing opening balance → `Not assessable`, tidak memaksa delta nol.

**Cash workflow:** inspect bank movement → candidate account/ref matches → create allocation(s) → check residual/direction/currency → submit → checker approve → settlement status recompute. One-to-many/many-to-one allocations supported conceptually; P0 supports manual split allocation with sum check. No auto-force nearest amount or date. Suggested matches are unapproved. Counterparty unknown stays in portfolio-level unidentified cash queue; not hidden by cedant filter, show scope warning link.

**Difference resolution:** reason (`Timing`, `Missing transaction`, `Basis mismatch`, `Duplicate`, `Rounding`, `Other with evidence`); evidence linked; propose authorized adjustment/revised source; checker approves; new run. Label amount adjusted vs cash received separately. Reconciliation does not book accounting entries or initiate payments in P0.

**Statement release:** authorized account-level gate after validation, final source basis, delta explanations and required approvals. Preview draft first; issuance snapshot/version cannot be overwritten. Revision creates new version and reason; prior issued version marked superseded with link. Early full cash matching is not prerequisite for statement release; due/settlement policy applies independently.

**Empty:** required file absent → `Statement is not available for this account` with receive action. **Error:** missing sign/currency/opening balance → configuration remediation, no fake difference. **Acceptance:** cannot allocate >bank residual; differences not netted away; maker cannot approve own adjustment; all amount states auditable.

### F.5 Claims Review

**Purpose:** risk-based claims worklist with administrative and liability evidence; **question:** “Apa flag-nya, apakah berlaku pada klaim ini, dan tindakan berwenang apa yang diperlukan?”

**Layout:** triage coverage strip; tabs `Needs review`, `Awaiting evidence`, `Pending decision`, `Completed`; priority/reason/product/status/owner filters; queue; claim detail with coverage/policy context, rules, claim chronology and payments. P0 risk signals are deterministic rules, not AI probability.

**Queue columns:** claim ID, masked policy reference, cedant/product/benefit, claim event/report dates, claimed amount, Sentra Re share amount if calculable, flag count, priority, queue status, reviewer, review age. Paid status imported from register is separate from review state; historical paid claims can require retrospective review.

| Signal | Type / basis | UI interpretation / action |
| --- | --- | --- |
| CI within 90-day waiting or <14-day survival | Potential treaty eligibility blocker, S1 pp.11–12 | Hold processing; verify event definitions, applicable coverage and documents; claims authority decides |
| Early CI amount vs 25%/Rp250m cap; advanced minus early paid | Calculation check, S1 p.11 | Show gross benefit, prior benefit and reinsurance share separately; propose correction |
| Claim within 24 months | Contestability review, S1 p.12 | Enhanced review; not automatic rejection/fraud |
| Policy/cession not found | Data/coverage linkage uncertainty | Request source and facultative evidence; no conclusion “not insured” yet |
| Claimed amount above reinsured benefit | Calculation/coverage check | Inspect retention/share/product basis |
| Death before inception; paid before reported | Chronology inconsistency, recommended rule | Verify dates/register history; do not assume fraud |
| Multiple payments to claim | Payment-control signal, recommended rule | Aggregate payments and reversal records; installments are possible |
| Gender/diagnosis mismatch, agent cluster | S4 project context only | Needs clinical/claims interpretation, taxonomy/sample validation; not hard rejection; P1 unless source ready |

CI rules only applied when CI benefit exists and treaty applicability confirmed. Do not map all four business lines to CI automatically. Missing benefit basis → `Not evaluated`. PA cause-of-death/categorization from S4 is a review hypothesis, not blanket policy coverage rule without treaty.

**Priority policy P0 (configurable DESIGN ASSUMPTION):** `Urgent` = blocking eligibility/calculation issue with applicable evidence; `High` = nonblocking risk/control flag; `Normal` = complete administrative data and no detected configured risk flags. Materiality and due date break ties only if comparable. Severity (`Critical/High/Medium/Low`) is different from work priority. Use these same priority labels in every operational queue; do not use P0/P1/P2 for work priority because those codes are reserved for implementation scope. Prefer categorical priority, no arbitrary 0–100 risk score. A numerical score is a future enhancement only after versioned weights, thresholds and explanation; no claim of prediction accuracy.

**Actions:** assign; request evidence draft; record review findings; recommend approve/adjust/decline/escalate; authority decision with reason and evidence; refer to reconciliation for payment discrepancy. UI does not execute payment, reverse bank transaction or send rejection letter. Fast-track = prioritized analyst processing after complete checks; never automated claim liability approval.

Claim review state `New → In review → Awaiting evidence / Pending decision → Completed`; reopen with reason. Decision result stored separately (`Approved`, `Adjusted`, `Declined`, `Escalated`, `No change`) by claims authority. Existing paid status never retroactively overwritten by review state. Recovery remains a separate proposed action and not assumed realized savings.

**Empty:** no register → import prompt; no flagged claims after complete triage → `No claims flagged by configured rules` + coverage. **Error:** incomplete rule basis → unknown priority/Not assessed; never classify clean. **Acceptance:** explain every flag; no AI model invented; review history and liabilities distinguished from cash matching.

### F.6 Audit Trail and Output Evidence

**Purpose:** inspect attributable changes and reconstruct output basis. **Question:** “Siapa mengubah apa, kapan, dengan alasan dan versi sumber yang mana?”

**Layout:** event filter toolbar; event table; detail sheet; linked entity timeline. Filters: scope, actor, entity type/ID, action, date range, source batch, run, statement/output version. Chronological sort newest first default; lineage viewer traverses causal chain rather than assuming timestamp order alone.

**Event fields:** event ID; actor ID/display/role (system explicitly labeled); action; timestamp with timezone; entity type/ID; account scope; source locator/version; before/after typed values; rule/reason; status transition; correlation/run ID; related approval; actor authority context. Mask sensitive data according to role; keep raw evidence behind explicit authorized access.

**Events P0:** file received, mapping selected/approved, run completed/failed, exception assigned, correction drafted/submitted/approved/rejected, source superseded, claim reviewed/decision recorded, allocation proposed/approved, reconciliation completed, statement snapshot issued/revised, output generated. Browser clicks are not business audit events.

**Lineage path:** output snapshot → statement line or canonical record → reconciliation/validation run → approved correction where present → mapping version → original file/sheet/row/cell. Derived total expands constituent records and formula basis. Every export manifests versions, included/excluded counts, unresolved disclaimers and data mode.

Logs are append-only by design; this is not a claim of tamper-proof security. P0 may use persisted demo events; demo identity visible. Production needs authenticated actors, access policy and durable audit retention design; no retention period invented. Correction creates a new event, never deletes original history.

**Empty:** no domain events → `No activity recorded for this scope`; filtered empty → clear filter. **Error:** audit retrieval unavailable → suppress release mutation until auditable write can succeed; viewing last persisted output remains possible with error label. **Acceptance:** before/after accurate; timestamps reproducible; source chain visible from any output without manual file hunting.

## G. Design System

Seluruh token merupakan **DESIGN ASSUMPTION**. Implementasi memakai satu token source, bukan hex lokal pada masing-masing halaman. Default dark enterprise dengan kontras foreground yang jelas, bidang opaque, border restrained dan cyan sebagai action/navigation accent.

### G.1 Color tokens

| Token | Value | Use |
| --- | --- | --- |
| `background.canvas` | `#0B1120` | Main app backdrop |
| `background.sidebar` | `#0E1626` | Nav panel |
| `surface.default` | `#121C2E` | Panels/tables |
| `surface.raised` | `#19263B` | Drawer/popover |
| `surface.hover` | `#1E2D44` | Row hover |
| `surface.selected` | `#123247` | Selected row/nav |
| `border.subtle` | `#29384E` | Decorative separators |
| `border.control` | `#6B809B` | Essential input outlines, not decorative panel default |
| `text.primary` | `#F1F5F9` | Titles/body |
| `text.secondary` | `#C2CEDD` | Context/labels |
| `text.muted` | `#94A3B8` | Metadata; still readable |
| `text.disabled` | `#76869C` | Disabled only; never critical evidence |
| `accent.default` | `#38BDF8` | Primary CTA background, links, selection |
| `accent.hover` | `#7DD3FC` | Primary hover |
| `accent.foreground` | `#07111E` | Text on filled cyan button |
| `focus.ring` | `#67E8F9` | 2 px ring + 2 px opaque offset |
| `status.success.text` / `.bg` | `#6EE7B7` / `#10312B` | Completed/reconciled |
| `status.warning.text` / `.bg` | `#FCD34D` / `#352A12` | Review/warning |
| `status.danger.text` / `.bg` | `#FDA4AF` / `#3C1B2A` | Blocker/error; distinguish domain vs system label |
| `status.info.text` / `.bg` | `#7DD3FC` / `#123247` | Processing/info |
| `status.neutral.text` / `.bg` | `#CBD5E1` / `#263449` | Not assessed/not applicable |

Green means gate/step completed only within declared scope. Cyan means action or active process; red is reserved for blocking/critical control, not every variance. Disabled fields keep text labels explaining why. Status badge contains icon + text; no color-only dots for important states.

Charts use semantic colors only for statuses; categories use blue/cyan/slate palette with labels or patterns. Do not reuse red to denote a benign product. Negative financial amounts are signed and direction-labeled; color optional. Baseline and proposed targets are neutral outlined badges, not success badges.

### G.2 Typography

Use existing installed sans-serif if reasonable; preference `Inter`, fallback system sans. No dependency/font download assumption. Numeric values use tabular figures; source IDs/cell addresses can use system monospace.

| Role | Size / line height | Weight | Use |
| --- | --- | --- | --- |
| Product wordmark | 18 / 24 px | 650 or nearest available | REVEAL |
| Page title | 24 / 32 px | 600 | Overview, workspaces |
| Control headline | 20 / 28 px | 600 | Main account decision |
| Section heading | 16 / 24 px | 600 | Named work area |
| KPI / amount emphasis | 28 / 34 px | 600 | Max one focal value per panel |
| Body / table comfortable | 14 / 20 px | 400 | Primary evidence/data |
| Dense table / control label | 13 / 18 px | 400 / 500 | Analyst desktop |
| Supporting context | 13 / 20 px | 400 | Why it matters |
| Metadata / badge | 12 / 16 px | 400 / 500 | Timestamp, run, statuses |

No font under 12 px. Sentence case UI, uppercase only short mode badges. Avoid long all-caps headings. IDs wrap/copy at detail view; important amounts not ellipsized. Exact dates displayed `30 Jun 2026`; timestamps `08 Oct 2026, 02:36 WIB`. Data cutoff and processing timestamp are different fields.

### G.3 Spacing, radius and elevation

Base unit 4 px; scale 4, 8, 12, 16, 20, 24, 32, 40. Page padding 24 desktop / 16 tablet / 12 mobile. Panels padding 16–20; titles/body gap 8; table toolbar/table gap 12. Do not use oversized hero whitespace.

Radius: input/button 6 px; badge 4 px; panel/drawer inner surface 8 px; modal 10 px maximum. Status pills may use full radius only for compact badges; default rectangular forms. Shadows: none for normal panels; popover `0 8px 24px rgba(0,0,0,0.28)`; drawer `-8px 0 32px rgba(0,0,0,0.32)`. Borders and surface difference convey elevation. No ambient glow, animated gradient or widespread glass effects.

### G.4 Iconography

Reuse installed outline icon set; suggested Lucide if already present. 16 px inline, 18–20 nav/actions; stroke 1.75–2 px. Stable mapping: upload/file, shield-alert/blocker, clipboard/review, check/complete, link/lineage, history/audit, scale/reconciliation. Decorative icons aria-hidden; icon-only actions require accessible name and tooltip. No emoji/cartoon status indicators.

### G.5 Table density and behavior

| Rule | Dense desktop | Comfortable / tablet |
| --- | --- | --- |
| Row height minimum | 40 px | 48 px |
| Header min height | 36 px | 40 px |
| Horizontal cell padding | 12 px | 12–16 px |
| Default page size | 25 rows | 25 rows |
| Page choices | 25 / 50 / 100 if backend supported | Same; no unlimited render |
| Number alignment | Right, tabular | Right, tabular |
| ID/text alignment | Left | Left |

Pin identifier and critical status when table scrolls horizontally; avoid more than two pinned columns on narrow view. Default stable server sort; column sort indication + `aria-sort`. Amount has currency and units in header; exact value on detail/copy. Dates never ambiguous numeric day/month strings. Source totals unchanged by pagination; row counts clearly filtered vs total.

Hover lifts surface only; selected includes checkbox + left accent. Row navigation is a real link or explicit `View details` button, not mouse-only `<tr>` onClick. Inline controls stop accidental row activation. Avoid dense nested expandable rows in P0; use sheet. Required fields and blocking condition cannot be hidden by column preferences. Virtualization P2, only after measured performance need and accessibility review.

### G.6 Formatting and copy

UI English is a design choice for judge/demo consistency; localized Indonesian UI can be a future option. Use concise operational phrases: `3 records require review`, `Awaiting cedant revision`, `Source file unavailable`, `Allocation exceeds unassigned balance`, `Review submitted`, `Statement released`. Avoid marketing copy or certainty such as `100% accurate`, `AI detects fraud`, `Risk solved`.

Visible currency uses ISO code: `IDR 120,000`; compact summary may use `IDR 1.2m`, with exact amount in tooltip/detail. Full financial tables avoid abbreviations. Never use `M` ambiguously between juta and miliar. Percent display 1 decimal unless basis requires precision; delta percent rates use `percentage points`, ratio movement uses declared units.

Dates/currency formatting chosen at app level and consistent; raw source preserves original locale and value. Null monetary value displays `Not available`, not `IDR 0`. Empty owner = `Unassigned`. Buttons name the action (`Submit for review`), not vague `OK`.

## H. Component Inventory

**Library choice:** inspect actual package manifest before selecting components. Use existing shadcn wrappers backed by Base UI or the installed primitive system consistently. Do not introduce a second competing dialog/select system. Entries below are intent, not claims of exact currently installed APIs.

| Name | Purpose / reusability | Data input | Interaction | shadcn / custom | Priority |
| --- | --- | --- | --- | --- | --- |
| `AppShell` | All pages: geometry/layout | Nav, profile, scope | Navigate/collapse | Custom composition | P0 |
| `SidebarNav` | All pages: semantic navigation | Routes, active, counts | Link/tooltips | Installed nav primitives + custom | P0 |
| `GlobalScopeBar` | All pages: scope | Cedants, periods, treaties, currencies | Apply/change scope | Select/Popover wrappers | P0 |
| `ProvenanceStrip` | All pages/export preview | Mode, run, cutoff, freshness, coverage | Inspect run/source | Custom | P0 |
| `StatusBadge` | Reusable semantic status | Namespace, state, label, icon | Optional explanatory tooltip | Badge + custom mapping | P0 |
| `ControlBanner` | Overview/account | Gate state, reasons, coverage | Open blockers/output | Alert/Card composition | P0 |
| `PipelineStatus` | Overview/batch | Stock counts by state/dataset | Filter stage | Custom exact layout | P0 |
| `ControlChecklist` | Account release/settlement | Gates, dependencies, reasons | Inspect unresolved gate | Custom | P0 |
| `ExceptionTable` | All operational queues | Exceptions, paging, sort, selection | Open, assign, prepare report | Table + controls | P0 |
| `FilterToolbar` | Queues/aggregates | Schema, current/pending query | Apply/reset | Select/Input/Popover | P0 |
| `EntityDetailSheet` | Exceptions/claims/matches/events | Entity, tabs, authority | Inspect/action/close | Sheet/Dialog primitive | P0 |
| `EvidenceValueDiff` | Validation/audit/reconciliation | Typed old/new/expected, locators | Copy/open source | Custom semantic table | P0 |
| `SourceLocator` | Evidence across modules | File/sheet/row/cell/version | Open focused preview | Custom + tooltip | P0 |
| `SourcePreview` | Intake and lineage | Authorized parsed rows/cells | Scroll/jump/copy | Table custom | P0 |
| `FileReceiveForm` | Intake/import categories | File + context + parser config | Upload/remove/validate | Input + upload custom | P0 |
| `MappingWorkbench` | Cedant input standardization | Schema G or marked demo, columns, transforms | Map/approve/run | Table/Select + custom | P0 |
| `ProcessingRunPanel` | Intake/validation/recon | Job step, counts, heartbeat, failure | Inspect/retry | Progress if real + custom | P0 |
| `RuleEvidencePanel` | Validation/claims | Rule version, applicability, input/output | Inspect/next action | Card/Tabs custom | P0 |
| `ReviewActionBar` | Permission-aware mutations | Actor, allowed actions, entity version | Submit/approve/reject | Buttons/Dialog/Form | P0 |
| `ReconciliationTotals` | Account/pair | Expected/actual/delta/currency/basis | Open line group | Custom | P0 |
| `CashAllocationEditor` | Cash group | Residual, candidates, allocations | Draft/split/submit | Form/Table/Dialog | P0 |
| `ClaimFlagsList` | Claim queue/detail | Flag reasons, priority, rule coverage | Inspect flag/evidence | Custom list + Badge | P0 |
| `AuditEventList` | Audit/embedded histories | Events, actor, before/after, links | Open event/entity | Table/timeline custom | P0 |
| `OutputSnapshotPanel` | Readiness + evidence | Version manifest, approval, exclusions | Inspect/export | Card/Table custom | P0 |
| `EmptyState` / `ErrorState` / `LoadingState` | All panels/pages | Semantic reason, action, correlation | Retry/receive/reset | Alert/Skeleton custom | P0 |
| `AccountControlMatrix` | Overview | Scoped gate counts, deadline, owner | Select/open account | Table custom | P0 |
| `QualityBreakdown` | Data Quality | Rates, counts, denominators | Filter queue | Accessible horizontal bars | P0 minimal |
| `ClaimsAttentionPanel` | Overview | Distinct pending flags/amounts | Open claims | Custom compact list | P0 |
| `RecentActivityPanel` | Overview | Latest domain events | Open audit | Custom compact list | P0 |
| `DecisionEvidencePanel` | Overview/output | Reported vs controlled basis/coverage | Inspect snapshot | Table custom | P0; calculated bridge P1 |
| `BaselineReferencePanel` | Collapsible fixed case baseline | Source page + original metric wording | Expand definitions | Custom read-only | P0 |
| `DemoScenarioControl` | Prototype only | Scenario state/mode/fixed clock | Load/reset with confirmation | Dialog/Select | P0 |
| `CedantComparison` / `SLATrend` | Diagnostic trends | Comparable historical series | Drill-down | Existing chart library if present | P1 |
| `MappingTemplateManager` / `RuleConfigViewer` | Knowledge continuity | Versioned config approvals | Inspect/propose | Table/Form | P1 |
| `GlobalEntitySearch` | Cross-entity navigation | Access-filtered search index | Search/jump | Command/Input | P1 |
| `SavedViews` / `DenseVirtualGrid` | Power users/performance | User view config/large data | Save/scroll | Custom | P2 |

P0 inventory includes minimal implementations for a coherent end-to-end journey; it does not imply all components have full production capabilities. Every visible enabled button must either perform its named action or open its real review form. Unimplemented actions disabled with explanation.

## I. Data Visualization Specification

### I.1 Selected visuals and data contracts

| Visualization / priority | Question | Data required | Type / why | Interaction → destination |
| --- | --- | --- | --- | --- |
| Processing stock strip / P0 | Di stage mana pekerjaan tertahan? | Unique IDs, last completed stage, hold origin, run | Segmented horizontal bar + stage counts; part-to-whole without false funnel | Stage segment → corresponding queue |
| Account control matrix / P0 | Akun mana belum siap dan mengapa? | Account gates, coverage, owners, due clock | Table with textual statuses; exact comparison more useful than decorative heatmap | Account → scoped overview/recon |
| Quality category bars / P0 minimal | Kategori apa paling banyak memengaruhi record? | Distinct affected records by category, total included | Horizontal bars, sorted; count + rate labels; overlap declared | Category → Validation filtered |
| Reconciliation comparison / P0 | Apa nilai acuan, aktual dan delta? | Explicit pair basis, currency, sign, line dimension | Aligned financial table; expected/actual need exact values | Line → evidence/match workspace |
| Claims flag summary / P0 | Mengapa klaim masuk antrean? | Distinct claim IDs, nonexclusive flags, reviewed state | Ranked list with counts; avoid falsely exclusive pie | Flag → Claims filtered |
| SLA/deadline list / P0 | Apa yang terlambat dan jam apa dipakai? | Actual starts, calendar, due, completed time | Due list with clock label; not guessed average | Breach → batch/account/claim |
| Cedant normalized comparison / P1 | Siapa paling sering menimbulkan friction? | Comparable rate per cedant/period + N + coverage | Dot/bar comparison with numerator/denominator; normalized for volume | Cedant → DQ/Validation |
| First-pass/turnaround trend / P1 | Apakah proses membaik antarperiode? | Comparable historical definitions, sample counts, clock | Line chart for ≥3 actual points; two periods use simple delta table | Point → period scope |
| Gross reconciliation delta by reason / P1 | Dari mana selisih terbentuk? | Mutually classified ledger adjustments and exact reconciliation | Waterfall only if additive ledger identity verified | Bar → affected lines |
| Reported-to-controlled evidence bridge / P1 | Berapa perubahan berasal dari koreksi tertentu? | Same-cohort versioned metrics, attributable corrections | Step/bridge with explicit method; non-additive ratio effects require ordered recomputation | Step → calculation evidence |

Tidak membuat donut “data trust”, radar, 3D charts, dual-axis metrics, animated counters atau decorative map. Severity matrix P2 hanya jika distribusi dua variabel benar-benar mengubah assignment decision.

### I.2 Common chart rules

1. Title berbentuk pertanyaan/insight operasional; subtitle scope, basis, N, as-of. Numbers come from engine, not local chart mock arrays.
2. Bars begin at zero; rates show denominators; percent axis 0–100 jika membandingkan clearance. Line truncation explicit; no misleading scales.
3. Neutral comparison + semantic status only when threshold approved. Missing point leaves gap, no interpolated invented performance.
4. Max six simultaneously distinct categories; long tail grouped `Other` with breakdown accessible. One record may belong to multiple rule categories; list not pie.
5. Legend labels meaningful; every visual accessible as table/list. Chart tooltip keyboard-accessible and never sole source of amount/status.
6. Hover does not persistently change scope; click/keyboard activation does, with query and breadcrumb preservation. Legend toggle updates visible subset and discloses hidden categories; it must not mutate global totals.
7. Minimum chart height 180 px; no hidden axis text at tablet. Existing installed chart library reused; no new dependency chosen solely for visual spectacle.

## J. Interaction & Drill-down Model

### J.1 Navigation contract

Canonical pattern: Overview blocker → filtered queue → entity detail → source / rule / resolution history. Context includes cedant, treaty, period, currency, dataset, run, severity/status, sort and page. Use URL query params for shareable/back-restorable state and stable opaque IDs for detail selection.

Example proposed URL: `/validation?cedant=bahtera&period=2026-Q2&severity=critical&run=demo-run-01&exception=demo-ex-01`. IDs here illustrative only. If a detail is directly linked, load its authorized scope and show scope mismatch explanation before applying a different global selector; never silently display entity from cedant A under cedant B header.

Closing detail returns to previous row, scroll and filter. Browser Back closes detail then restores previous scope/page. Search/filter result changes restore focus to toolbar or table heading, not arbitrary row. Cross-module link contains return reference; no stack of nested drawers. Source preview within sheet tab or opens full source page with return link; retain original exception reference.

### J.2 Detail sheet / modal geometry

Desktop sheet width `min(560px, 42vw)` but minimum 480 px when screen permits; financial comparison can use 720 px `wide` sheet, or full workspace if two-sided table needs it. Tablet detail uses full-width sheet; mobile full-screen detail. Header/footer sticky; body only scroll region, footer doesn't cover content.

Open focus to labeled heading or first relevant control. Modal focus trap, Escape closes unless pending unsaved edit; restore invoking focus. Overlay 45% dark, body inert. Dirty edit shows `Discard changes?`; save operation pending cannot be dismissed as if canceled while backend committing. Only one modal at a time; approval dialog replaces or layers with proper focus management, no drawer-in-drawer design.

### J.3 Domain state machines

| Entity | Transition | Required evidence / effect |
| --- | --- | --- |
| Intake | Received → Needs mapping → Ready to process → Processing → Completed / Failed | Source metadata, mapping approval, job result; failed resume/idempotent retry |
| Exception | Open → Assigned/In review → Awaiting source / Pending approval → Resolved | Reason/evidence + current revalidation; reopen if finding returns |
| Adjustment | Draft → Submitted → Approved / Rejected → Applied to new record version | Distinct authorized checker; source immutable; rerun before gate |
| Claim review | New → In review → Awaiting evidence / Pending decision → Completed | Flags, docs, actor authority; liability decision separate |
| Cash allocation | Draft → Submitted → Approved / Rejected | Amount residual and account validation; approved totals recompute |
| Statement | Draft → Ready for approval → Issued → Superseded by revision | Versioned final sources, successful gates, signed approval |
| Output | Not ready → Ready → Snapshot generated → Stale/Superseded | Manifest + referenced versions; input change invalidates current readiness |

Severity, workflow, processing job, imported payment state and statement state are separate namespaces. Do not maintain a universal `status = approved` for all entities. **Atomicity:** approved mutation, record version and audit event commit together; otherwise no success message. Pending review alone never changes monetary totals.

### J.4 Mutation safeguards and microinteractions

Hover 100–120 ms; focus immediate; sidebar collapse 160 ms; sheet 180–220 ms. Respect reduced-motion: no sliding or shimmer when preferred, retain instant state feedback. No animated numbers/charts; avoid blocking operational sequence.

Disabled button explains unmet gate inline or tooltip also accessible on focus via companion message. Primary approve/release dialog summarizes scope, changes, residuals, versions and reason; labels specific (`Approve allocation`, `Release statement`). Destructive reset restricted to DEMO mode with explicit confirmation.

Optimistic updates allowed for local filters/density only; financial/status mutations wait for server. Submit disables double-click; idempotency key and entity version prevent double writes. Version conflict: `This record changed. Review the latest version before submitting.` Preserve draft for comparison; no blind overwrite. Failed mutation leaves entity unchanged and draft available.

Success toast concise 4–6 seconds plus durable updated status/event. Toast never sole evidence. If background data updates while reading, show `New assessment available` rather than resorting rows under pointer; refresh applies new run and clears selection with notice.

## K. Empty / Loading / Error / Success States

| Situation | Display | Allowed action | Forbidden behavior |
| --- | --- | --- | --- |
| No source | Empty state + specific missing file category | Receive file | Show zero success KPIs |
| Source, no assessment | `Not assessed` + coverage pending | Run controls/configure prerequisites | Green “No exceptions” |
| No filtered results | Filters visible + “No results match” | Clear filters | Conflate with no underlying data |
| Full assessed, no blockers | Completion summary + run/coverage | Continue to review | Assume release without approvals |
| First page load | Skeleton structure, `aria-busy` | Navigation remains operable | Invented values / fake chart data |
| Filter reload | Header/query pending; stale data labeled or skeleton for changed scope | Cancel/change filter | Old scope numbers under new label |
| Long processing | Real stage, heartbeat, job ID; timeout message if stalled | Inspect/retry safe failure | Fake percentage/time countdown |
| Parse failure | User-language reason and affected source | Reupload/select sheet | Stack trace primary UX |
| Missing rule/treaty/rates | `Not evaluated - configuration missing` | View required config | “Pass” by default |
| Summary request fails | Panel error and correlation ID; independent panels unaffected | Retry panel | Whole app blank without recovery |
| API unavailable | Global connectivity notice; stale snapshot if cached | Retry; inspect persisted evidence | Allow release with stale state |
| Not authorized | Restricted view, safe breadcrumb | Return/request access through existing process | Leak rows in disabled table |
| Save conflict | Latest-version warning + draft comparison | Reload and resubmit intentionally | Automatic overwrite |
| Mutation rejected | Validation reason; unchanged totals/status | Correct input | Optimistic success badge remains |
| Success | Durable state update + event + concise toast | Inspect result | Toast-only confirmation |
| Partially assessed scope | Amber coverage summary + exact not-assessed subset | Complete assessment | Weighted average hiding missing data |
| Empty denominator | `Not assessable` with reason | Inspect input basis | NaN, Infinity or 100% |

Error copy includes what failed, business effect and next action; technical correlation ID secondary with copy button. No raw personal data or credential details in error. Retry manual or limited backoff; no endless spinner without observed job state.

## L. Responsive Rules

| Width | Layout | Operational support |
| --- | --- | --- |
| ≥1440 px | Expanded sidebar, 12-col overview, wide tables/sheets | Full analyst workflow |
| 1280–1439 px | Expanded/collapsible sidebar; main 8+4 sections remain if readable | Full analyst workflow; secondary columns scroll locally |
| 1024–1279 px | Collapsed sidebar default; main 8+4 where content fits, otherwise stacked | Full core review; mapping/recon can use full workspace |
| 768–1023 px | Sidebar as overlay; 8-col/stacked panels; scope wrap | Review/assign/evidence usable; mapping table horizontal scroll with pinned fields |
| <768 px | Nav sheet; single column; compact fixed context | Monitoring, read-only evidence and queue inspection prioritized; complex financial approval/mapping delegated to desktop |

On mobile do not hide primary blockers, mode badge, scope or as-of. Replace broad tables with summary cards linking full details; currency and status remain. Desktop-required actions labeled `Open on desktop to map fields` rather than disappearing. Basic keyboard/screen-reader functionality still works on narrow layouts. Touch target minimum design 44 px; density mode restricted to fine pointer desktop.

At 200% zoom, flow remains readable, controls wrap, no fixed content clipping. At 320 px, shell/summary reflows; complex data tables allowed local horizontal scroll with descriptive label. Breakpoints are recommendations, validated against actual content rather than blindly locking grid proportions.

## M. Accessibility Rules

Accessibility targets below are engineering design requirements, not certification claims.

1. Normal text contrast ≥4.5:1; large text ≥3:1; essential controls/focus/status indicators ≥3:1 against adjacent surface. Decorative borders may be subtle; essential input border uses `border.control`.
2. Every status has text/icon beyond color; statuses named specifically (`Blocked`, `Not assessed`). Priority and failure reason accessible as text.
3. Keyboard operates nav, selectors, filters, table links, forms, tabs, sheet, approval dialogs and source preview. Tab order follows reading order. No pointer-only upload or row open.
4. Provide skip link; one page h1; semantic nav/main/section headings. Native table caption, header association, sorting state and meaningful action labels. Prefer native semantics over unnecessary ARIA grid.
5. Focus ring 2 px with offset; never clipped by table containers. Dialog traps focus and returns it; expanded/collapsed nav names remain.
6. Tooltip activates on hover/focus, dismissible with Escape, delay 350 ms, remains while pointer over it; never hides mandatory rule/amount/label. Interactive explanations use popover, not tooltip.
7. Form field labels persistent, validation messages associated via described-by; errors summarized and first invalid field focusable. Required indication not color-only.
8. Progress has named current step; real percentages announce appropriately. `aria-live=polite` for run completion/save, not every row/counter tick; important failure uses alert once.
9. Charts have concise alternative summary and tabular data equivalent; exact values available without hovering. Table row keyboard targets avoid duplicate tab stops for every cell.
10. Reduced-motion respected; no flashing. Do not auto-dismiss important blockers; toast has persistent equivalent. Loading skeleton hidden from screen-reader duplicated content.
11. Sensitive-data masking supports comprehension; authorized reveal is named, deliberate and auditable where required. Evidence download and copy controls describe data scope.
12. Accessibility QA must include keyboard-only, contrast checks on final composited surfaces, narrow/zoom layout and assistive technology smoke review. Tokens alone do not establish conformance.

## N. Recommended Next.js Component Architecture

### N.1 Preservation-first implementation rule

**TECHNICAL ASSUMPTION:** maintain the user-reported Next.js/TypeScript/Tailwind frontend and FastAPI backend. Repository not inspected because unavailable. Before implementing, read actual root and nested `AGENTS.md`, `docs/UI_SPEC.md`, `frontend/package.json`, lockfile, app routes, Tailwind tokens and backend health/config modules. Confirm Next.js version/router, installed UI primitives, existing HTTP client and test conventions. Extend working files; do not rebuild or migrate frameworks merely to match this suggested structure.

No Streamlit replacement, microservices, message bus, real-time socket layer or external identity platform required for competition P0. Data transformations, actuarial calculations and control decisions live in Python backend; browser does presentation, filters and draft input only. Existing health endpoint remains untouched unless a verified issue warrants change.

### N.2 Proposed folder structure

Indented paths are a proposed mapping, not directories claimed to exist. Adapt to existing `src/` or root `app/` convention.

```text
docs/
  UI_UX_MASTER_SPEC.md
frontend/
  src/app/
    layout.tsx
    (control)/layout.tsx
    (control)/overview/page.tsx
    (control)/intake/page.tsx
    (control)/intake/[batchId]/page.tsx
    (control)/data-quality/page.tsx
    (control)/validation/page.tsx
    (control)/reconciliation/page.tsx
    (control)/claims/page.tsx
    (control)/audit/page.tsx
    (control)/outputs/[snapshotId]/page.tsx
  src/components/
    ui/                       # Existing installed primitives/wrappers
    shell/                    # Sidebar, Header, Scope, ProvenanceStrip
    shared/                   # Status, Filter, Empty/Error/Loading, DetailSheet
    evidence/                 # SourceLocator, ValueDiff, Timeline
  src/features/
    overview/                 # Banner, Pipeline, AccountMatrix, DecisionEvidence
    intake/                   # Receive form, mapping, source preview
    quality/                  # Aggregates and category breakdown
    validation/               # Queue, rule evidence, reviewed adjustments
    reconciliation/           # Comparison, match groups, cash allocation
    claims/                   # Queue, flags, review decision
    audit/                    # Events and lineage
    outputs/                  # Snapshot manifest and controlled exports
  src/lib/
    api/                      # Existing client + typed adapters/errors
    domain/                   # Entity types/status namespaces/permissions
    formatting/               # Currency/date/rate/units
    scope/                    # URL serialization and validated scope
  src/styles/                 # Token source/global styles if existing layout uses it
backend/
  main.py                     # Preserve existing app/health entrypoint
  app/api/                    # Suggested routers by domain
  app/models/                 # DTOs, typed decimal/date/version contracts
  app/services/               # Mapping, validation, reconciliation, claims, snapshots
  app/config/                 # Versioned schema/mapping/rule/treaty/rate policies
  app/data/                   # Repository abstraction and demo fixtures
```

`page.tsx` composes feature containers; no one-file application. Shared components do not own business rules. A drawer can be reused as shell, while validation/claims/reconciliation evidence bodies remain domain-specific. Backend layout can be smaller if existing repository is small; avoid folders with meaningless one-line abstraction wrappers.

### N.3 State ownership and data contracts

| State | Owner | Rule |
| --- | --- | --- |
| Source, record versions, rules, exceptions, decisions, amounts | Backend | Authoritative, audited, versioned |
| Scope/filter/sort/page/detail ID | URL + validated client adapter | Shareable and Back-restorable |
| Draft input, sheet tab, density | Component/form state | Not authoritative until committed |
| Sidebar preference | Existing user/local preference store | Reversible, no business significance |
| API cache | Existing fetch/query approach | Key includes full scope, run and data_mode |
| Demonstration scenario | Backend demo repository | Same contracts as real import; never page-local totals |

Use existing fetching approach; add one cache/query library only if a concrete need and repository convention justify it. After mutation, invalidate/refetch related entity, queue, overview summary, reconciliation gate, audit and output readiness for affected scope. Cancel/outdate overlapping requests using current request/scope identity; stale response must not win a later filter.

**Core API types (conceptual; no implemented endpoint claims):**

- `ScopeRef`: cedant_id, treaty_id, period_id, currency, optional product_id.
- `SourceRef`: file_id/version, content hash, source type, locator, receive timestamp, declared data period/cutoff.
- `AssessmentRef`: run_id, included source versions, schema/mapping/rule/treaty/rate versions, coverage, outcome, computed_at.
- `Exception`: stable ID, record_id/version, rule_id/version, severity, release_blocking, issue_family, state, owner, source ref, typed observed/standardized/expected values, evidence, next_actions, entity_version.
- `Money`: decimal string + ISO currency + precision/rounding policy. Python decimal for control arithmetic; frontend number may be used for plotted scaled display only, never authoritative totals.
- `ClaimReview`: claim ID, imported claim/payment states, flags, priority, assessment coverage, reviewer, authorized decision with evidence/version.
- `MatchGroup`: comparison type, input references, allocations ledger, currency, expected/actual/delta, direction, residual, explanation, approval.
- `AuditEvent`: actor, before/after, rule/reason, entity/version, correlation, timestamp/timezone, source refs.
- `OutputSnapshot`: scope/cutoff, full source+rule version manifest, included/excluded record IDs/counts, metric definitions, approvals, unresolved disclosures, data_mode, status/currentness.

Dates use ISO date values; timestamps timezone-aware ISO; display WIB by default. Policy/claim IDs strings, keeping leading zeros. No float rounding for currency. Applicability is explicit enum, not boolean default false. All rows and aggregates include dataset/data_mode/run to prevent case/demo/imported mixing.

### N.4 Proposed API surface

Routes are **TECHNICAL ASSUMPTION**, renamed to match existing API once inspected.

| Operation | Suggested route | Contract |
| --- | --- | --- |
| Health | Existing health endpoint | Connectivity only; never dataset readiness |
| Scope/config catalog | `GET /api/scopes`, `/api/config-manifest` | Available periods, source coverage, approved config |
| Overview | `GET /api/overview` | One coherent run/scope summary, not mixed cached counts |
| Receive source | `POST /api/batches` | Multipart file+metadata; returns accepted batch/job; dedup/idempotency |
| Inspect/map | `GET /api/batches/{id}`, `POST /api/batches/{id}/mapping-proposals` | Original source + mapping proposal/version |
| Mapping approval | `POST /api/mappings/{id}/review` | Actor, entity version, approve/reject + reason |
| Run controls | `POST /api/batches/{id}/runs`, `GET /api/runs/{id}` | Config versions, honest job state, resumable safe retry |
| Quality and worklist | `GET /api/quality`, `/api/exceptions` | Server filters/sort/pagination, total count, coverage |
| Inspect/action exception | `GET /api/exceptions/{id}`, `POST /api/exceptions/{id}/actions` | Valid action enum, actor authority, expected entity version, reason/evidence |
| Draft correction/review | `POST /api/adjustments`, `/api/adjustments/{id}/review` | New record version only on approval; audit atomic |
| Reconciliation | `GET /api/reconciliations`, `POST /api/reconciliations/runs` | Explicit source/pair basis and account sign policy |
| Cash allocation/review | `POST /api/allocations`, `/api/allocations/{id}/review` | Residual check, version guard, maker-checker |
| Claim worklist/review | `GET /api/claims`, `POST /api/claims/{id}/reviews` | Separate triage state and authority decision; no payment operation |
| Statement readiness/release | `GET /api/statements/{id}/readiness`, `POST /api/statements/{id}/release` | Server gate check current versions; creates issuance snapshot |
| Audit/lineage | `GET /api/audit`, `/api/lineage/{entityId}` | Access-filtered events/source refs |
| Output | `GET /api/outputs/{id}`, `POST /api/outputs` | Current approved manifest; clean subset disclosed; mode-specific watermark |

P0 can use synchronous lightweight job execution if measured data sizes fit; retain returned run state rather than fake queue. Poll only while run pending, then stop; starting recommendation 2 seconds, configurable, not performance promise. No background worker required before actual load warrants it.

Errors have stable code, safe user message, affected stage/entity, retryable flag and correlation ID. Permission/validation/conflict/outage distinguishable. Use the repository's HTTP conventions; do not invent client-side release eligibility as substitute for server gate.

### N.5 Data safety and prototype boundaries

Prefer SQLite or existing repository persistence for single-instance demo if no data store exists; choose after repo inspection. Memory-only store must label `Session data - resets on restart`; never claim durable audit. Persisted synthetic fixtures are safer for judge repeatability. No real personal data required in demo.

API credentials and source files not bundled into public frontend/GitHub. Source values masked by role; no unauthenticated source download for real data. Backend checks file content, permissions and scope, not only extension. This spec does not assert compliance with a particular regulation. Production privacy/security controls require a separate verified review using applicable sources before deployment.

## O. MVP Prioritization

### O.1 One coherent working vertical slice

P0 must execute one selected cedant/account example from intake through approved output with linked validation, reconciliation, claims review and audit. All screens share entities and events. UI quality is demonstrated by decision hierarchy and responsive evidence handling, not seven equally elaborate pages.

| Screen / flow | Competition prototype depth | Priority / effort interpretation | Definition of done |
| --- | --- | --- | --- |
| Overview | Full interactive banner/pipeline/queue/account controls | P0; high relevance and demo impact | Every displayed live/demo metric reconciles with underlying entity count |
| Intake | One source format path + selected mapping; source preview | P0; core and moderately high effort | Actual parse and versioned mapping, or explicit synthetic preloaded mapping path with no false upload claim |
| Validation | One configurable monetary rule + one format rule + evidence/review/rerun | P0; critical path | Finding → source/correction → approved version → actual revalidation |
| Reconciliation | Bordereau–RK comparison + manual cash match and one split example if time permits | P0; high relevance and effort | Expected/actual/delta computed, approvals enforced, bank residual consistent |
| Claims Review | Deterministic flags on one applicable claim family + human review | P0 minimal; high case relevance | Explainable flag, coverage, decision and audit; no arbitrary AI score |
| Audit / Output | Linked event list + snapshot lineage + controlled export | P0; proof of business value | Output links back to source/version; export includes disclosure |
| Data Quality | Read-only category/field counts derived from same run | P0 minimal; low additional effort | Deep link to same validation issues, no duplicate model |
| Historical trends/composite score/agent clustering | Deferred | P1/P2 | Requires historical data, governed model/basis |
| Full 106-field production mapping | Data-dependent | P1 expansion after G inspection | No invented canonical names/numbers; actual schema loaded |
| Pricing/credibility engine, treaty renegotiation execution | Outside REVEAL P0 | RE-RATE/REBIND separate work | Output handoff supports them, does not simulate complete actuarial approval |

A supported file importer is required to call the demo an intake-capable functional prototype. If only preloaded synthetic data works, describe it as an **interactive workflow prototype** and disable upload until actual parser implemented. If actual data engine works but selected controls are partial, state exact rule/config coverage in output.

### O.2 Non-goals for competition P0

Real payment execution, automatic legal claim rejection, cedant messaging integration, pricing recommendation engine, universal file parser, SSO rollout, core-system posting, large-scale real-time streaming, full notifications, multi-country compliance and automated fraud prediction are outside scope. Buttons for these do not appear enabled. Source-preserving import and controlled output remain the focus.

### O.3 Real data vs demo policy

Three distinct views:

| Evidence type | Label | Allowed content |
| --- | --- | --- |
| Static reference | `CASE BASELINE` | Numbers explicitly from S1 with page/source; never filter-responsive or represented as fresh engine result |
| Synthetic operational dataset | `DEMO DATA - synthetic` | Coherent fixtures with fictitious IDs and config; all calculations reproducible; exports watermarked |
| Imported operational dataset | `IMPORTED DATA` + assessment coverage | Actual files and computed results with source/config versions; imported alone does not mean trustworthy |

Proposed KPI targets appear only in reference/target panel labeled `PROPOSED TARGET`. Findings from S4 appear only in optional `Project analysis - not revalidated` reference note until source calculations are integrated. Never mix synthetic and imported entities in one aggregate. Switching mode resets scope/cache/selection and warns about pending drafts.

### O.4 Synthetic fixture contract for a repeatable demo

Everything below is **DESIGN ASSUMPTION / DEMO DATA**, deliberately unrelated to verified case findings. Case names may serve as fictional scenario labels, but all IDs, amounts and events are synthetic.

| Entity | Synthetic inputs | Expected control result |
| --- | --- | --- |
| Account | `DEMO-ACCT-01`, Bahtera Life, demo TL treaty, Q2 2026, IDR; cutoff 30 Jun 2026 | One scoped story; synthetic treaty/rate config clearly tagged |
| Premium record `SYN-POL-001` | Source standard premium IDR100,000; synthetic governed calculation expects IDR120,000 | One blocking monetary difference IDR20,000; row remains traceable |
| Premium records `SYN-POL-002/003` | IDR200,000 and IDR300,000; pass applicable demo rules | Initial source total IDR600,000; approved corrected total IDR620,000 |
| Commission | TL 12.5% standard premium for this synthetic scope; no EP/facultative/PC applicable to this fixture, explicit applicability | Original draft IDR75,000; corrected IDR77,500 |
| Claim `SYN-CLM-001` | Recognized reinsured claim IDR100,000; event within demo contestability window; evidence review pending | Enhanced review flag; human authority may record No change, no inferred fraud |
| Draft statement | Premium IDR600,000 − commission IDR75,000 − claim IDR100,000 | Original net IDR425,000 |
| Controlled statement | Premium IDR620,000 − commission IDR77,500 − claim IDR100,000 | Approved net IDR442,500; net delta IDR17,500, not IDR20,000 |
| Bank movement `SYN-BANK-001` | Incoming IDR442,500, received after statement issuance; unallocated | Allocation to issued account leaves zero residual; bank receipt not required to issue RK |

The synthetic rate lookup generating IDR120,000 must be explicit in demo config, e.g. demo reinsured amount IDR100,000,000 × demo rate 1.2 per mille with full-period factor 1.0 = IDR120,000. These are invented demonstration inputs, not rates in F. They cannot be applied to imported case records. If correction is a received cedant revision, preserve IDR100,000 source version and link new IDR120,000 source version. If analyst draft correction, require different checker and configured evidence; no source overwrite.

Conservation assertions for future implementers: premium record count three; initial one distinct failed record and one blocking issue; after approved revalidation zero blocking issues with full demo-rule coverage; claims queue one until human review; draft and controlled net values as above; cash allocation sum never exceeds IDR442,500; all generated events and summary counters update together. Case baseline 38% is not overwritten by fixture first-pass rate 2/3.

Demo clock is explicitly fixed to scenario dates and shown as such. Required synthetic chronology: policy inception 1 Jul 2025; claim event 10 Jun 2026; claim report 15 Jun 2026; historically recognized/paid status, if used, dated 25 Jun 2026; data cutoff 30 Jun 2026; file receipt 10 Jul 2026; correction/revalidation/claims review and statement issue 11 Jul 2026; later bank receipt/allocation 12 Jul 2026. The fixture intentionally advances its scenario clock to reveal the later settlement step; label `Demo clock`, separate from actual wall clock. Audit actions inside each day follow their causal sequence and use distinct timestamps. Inception-to-event is under 24 months, producing the demo contestability review signal without implying rejection. These dates are entirely synthetic. Bank matching cannot precede receipt. Reset returns to initial scenario and is available only in DEMO mode, not imported mode.

## P. 2–4 Minute Judge Demo Journey

**Recommended duration:** 3 minutes 30 seconds, a design recommendation; not a guidebook-mandated semifinal presentation. Scenario uses coherent fixture O.4. Keep reference/baseline outside the live demo metrics.

| Time | Screen / action | Narration in Bahasa Indonesia | Evidence and value |
| --- | --- | --- | --- |
| 0:00–0:25 | Overview; point at mode, account readiness and blockers | “Manajemen perlu tahu angka mana yang sudah terkendali sebelum dipakai meninjau harga. Di contoh sintetis ini, satu akun belum siap karena premi berbeda dari hasil pemeriksaan dan satu klaim memerlukan review.” | Honesty about demo and control scope; no false pricing conclusion |
| 0:25–0:50 | Intake batch/source preview + saved mapping version | “Format asli cedant tetap diterima. REVEAL menampilkan mapping, versi dan sel sumbernya sehingga proses tidak bergantung pada ingatan satu analis.” | Raw-to-standardized lineage, received file not confused with validated file |
| 0:50–1:30 | Overview issue → Validation detail → source/rule → approved revision and rerun | “Di sini premi sumber 100 ribu, sementara aturan demo menghasilkan 120 ribu. Perubahan tidak disembunyikan: bukti dan reviewer dicatat, kemudian kontrol dijalankan ulang.” | Finding resolved by actual engine rerun; no one-click fabricated fix |
| 1:30–1:55 | Claims detail, flag contestability, record authorized review | “Flag ini mewajibkan pemeriksaan, bukan otomatis menuduh fraud atau menolak klaim. Keputusan tetap diberikan pihak berwenang berdasarkan bukti.” | Review state separate from paid/claim amount; clean path still accountable |
| 1:55–2:35 | Reconciliation expected/actual/delta → revised draft → release review | “Koreksi premi juga mengubah komisi. Selisih neto menjadi 17.500, bukan 20.000. RK terbit dari output final yang telah direkonsiliasi dan disetujui.” | Numerical consistency and independent statement gate |
| 2:35–2:55 | Later bank receipt → approve cash allocation → settlement state | “Setelah kas diterima, alokasinya dicocokkan ke akun tersebut. Penerbitan RK dan penutupan settlement memiliki kontrol yang berbeda.” | Residual zero through approved match, no fake prerequisite |
| 2:55–3:30 | Overview → output snapshot → audit lineage | “Setiap angka output dapat ditelusuri ke sumber, aturan dan penyelesaiannya. Output ini memberi dasar terkendali untuk RE-RATE; kesimpulan risiko dan tarif tetap membutuhkan analisis aktuaria.” | PROBLEM → CONTROL → TRACEABILITY → ACTION → BUSINESS VALUE |

For 2 minutes, batch already received and claims review already documented, but show evidence/version; do not pretend live upload/review was executed. For 4 minutes, include actual file receive and a version conflict example. Presenter role switches must show `Demo role` and different actor events; not a claim of production authentication.

**Fallback:** if backend unavailable, use last persisted demo snapshot marked `Read-only demonstration - backend unavailable`. Do not replace it with animated success or assert mutations succeeded. Capture/seed fixtures before demo; use reset only in synthetic mode. No external email/payment/cedant contact is performed.

## Q. Implementation Roadmap

### Q.1 Prototype build roadmap after specification review

Time estimates are **TECHNICAL ASSUMPTION**, based on one frontend/backend-capable builder with domain review, existing working foundation and limited synthetic scope. Not a promise to finish production controls before competition deadline. Total target approximately 6–10 focused development days; actual repo/data readiness may change it. Do not start coding before review requested by the user.

| Phase | Objective / activities | Owner proposed | Estimate | Investment / KPI | Decision gate |
| --- | --- | --- | --- | --- | --- |
| 0 Inspect & reconcile | Read repository/AGENTS, map current architecture, verify health, obtain schema/rates or approved synthetic config | Builder + case lead | 0.5–1 day | Existing tools; unresolved config manifest | Architecture and data-mode baseline documented |
| 1 Shell & contracts | Tokens, shell, provenance, DTOs, state namespaces, fixture store and routing | Frontend + backend builder | 1–1.5 days | No external purchase assumed; coherent scope/state | Baseline/demo/imported visibly separated |
| 2 Intake & validation | Parse limited format, mapping version, source preview, actual rules, correction/review/rerun | Backend + TA domain reviewer | 1.5–2.5 days | Parser/rule coverage disclosed | Exception resolved by actual rerun with audit |
| 3 Financial & claims controls | Pairwise recon, residual allocations, claim signals/authority and output gate | Builder + TA/claims reviewer | 1.5–2.5 days | Fixture totals and approvals reconciled | Statement release independent from later cash match |
| 4 Overview & evidence | Engine-derived aggregates, DQ minimal, audit lineage, snapshot/export | Builder + case lead | 1 day | No page-local metric arrays | All demo drill-downs match one dataset |
| 5 Validate & rehearse | Numerical/state checks, keyboard/zoom, backend failure, script timing, reset | Case lead + builder/reviewer | 0.5–1.5 days | Acceptance checks below | Honest complete journey, repeatable demo under 4 min |

If deadline requires shorter path, prioritize preloaded synthetic workflow and state clearly what is functional. Do not inflate scope by promising real 106-field integration without G and test data.

### Q.2 Six-month enterprise pilot recommendation

Budget context **CASE FACT:** Rp400 juta for first six months. The allocation below is an **illustrative planning cap**, not vendor quotes, approved spend or a financial model. It covers REVEAL pilot implementation scope, not automatically every RE-RATE/REBIND program cost. Confirm overlaps against total program budget before adoption.

| Workstream | Illustrative envelope | Why / constraint |
| --- | --- | --- |
| Data/process/rule discovery and SOP | Rp60 juta | Establish actual schema, mapping, clocks and sign/rule basis |
| Application and controlled engine build | Rp140 juta | Limited cedant/account scope, preserve current architecture |
| Pilot integration, deployment and security essentials | Rp70 juta | Read/import adapters and controlled exports, not full core replacement |
| UAT, training and pilot support | Rp50 juta | Five remaining analysts' availability constrained; use nominated champions |
| Independent control/quality review | Rp40 juta | Verify decisions, arithmetic and lineage before scale |
| Contingency | Rp40 juta | Source-format changes and integration uncertainty |
| **Total cap** | **Rp400 juta** | Base illustrative envelope fits six-month case cap |

Budget downside stress example: if application or integration estimate exceeds cap, defer P1 trends/search/portal and reduce scope; do not remove mandatory source/approval/reconciliation controls. No ROI percentage claimed without labor cost, actual processing volume, recoverability, hosting and benefit realization data. Reconciled cash exposure is not profit, and potential claims corrections are not automatically realized savings.

| Phase / timeline | Objective / activities | Proposed accountable owner | KPI / proposed target | Decision gate |
| --- | --- | --- | --- | --- |
| Diagnose & Design / month 1 | Verify A–G, clocks, source formats, mappings, rules, treaty precedence; prioritize value leakage | TA manager + actuary/claims authority | Approved definitions and representative sample coverage | No material missing basis in pilot slice |
| Pilot / months 2–3 | One cedant/treaty/account, parallel shadow runs; read-only statement comparison then controlled release | TA manager + engineering owner | Field/rule coverage, first-pass, time, differences, escalation burden | No unexplained material difference; audit/source reproducible |
| Validate / month 4 | Independent reviewer tests corrections, approvals, allocations, claims flags, false positives, workload and security | Risk/control owner + internal audit review | Rework/false-positive and failure recovery within approved tolerance | Business owners approve pilot controls and cutover |
| Scale / months 5–6 | Expand to second cedant and more supported formats; document reusable templates/SOP | TA manager + nominated analyst champions | Targets from S4 evaluated as proposals: STP ≥85%, standardization ≤2 business days, RK ≤10 agreed-clock days, revisions <5% | Benefits demonstrated on comparable cohorts within budget |
| Optimize / after month 6 | Trends, approved cedant scorecard, RE-RATE handoff and REBIND governance | Business program owner | Persistency of operational gains; controlled analytical usage | Further investment after evidence and budget approval |

Targets are not guaranteed; pilot measurements determine revised commitments. Claim fast-track target ≤5 business days applies only to complete, cleared cohort, and must report all-claims time and waiting/held count to avoid cherry-picking. S4 zero unidentified cash / zero unexplained differences are control aspirations; identify legacy stock and timing exceptions separately.

Parallel-run exit requires account-by-account reconciliation and rollback plan; do not force cedant format change or stop existing process until counterparties can continue operating. Training uses two internal champions rather than consuming all remaining analysts simultaneously. Shadow cedant scorecard has no automatic penalty; any treaty consequence belongs to later REBIND negotiation.

### Q.3 Initiative → operational driver → financial logic

| Initiative | Driver | KPI | Financial implication; measurement restriction |
| --- | --- | --- | --- |
| Reusable mapping + intake gate | Less manual transformation and late correction | Standardization effort/time, first-pass, rework | Potential labor capacity/cost avoidance; not cash saving until hours/cost mechanism measured |
| Governed premium/commission rules | Detect under/overstatement before release | Confirmed adjustment amount, post-issue revisions | Net signed correction by account; separate recoverable/recovered and premium refund obligations |
| Reconciliation and cash allocation | Explain differences, reduce unidentified cash and delay | Residual balances, allocation time, settlement age | Better liquidity control; allocation itself does not create revenue |
| Claims triage | Earlier accountable evidence review | Review coverage, confirmed leakage, fast-track/all-claim TAT | Avoided improper future payment only after counterfactual/basis verified; exposure ≠ savings |
| Controlled output + lineage | Reproducible data for actuarial study | Snapshot coverage, restatements, tracing time | Reduces decision uncertainty; no premium uplift claimed merely because dashboard exists |

## R. Risks / UX Trade-offs

Probability and impact below are qualitative **DESIGN ASSUMPTION**, not assessed quantitative risk ratings.

| Risk / trade-off | Probability | Impact | Mitigation / product decision | Proposed owner |
| --- | --- | --- | --- | --- |
| Demo/reference numbers read as actual case calculations | High | High | Persistent mode label, segregated stores, sourced baseline, watermarked exports; S4 unverified findings excluded from live dataset | Case lead + product owner |
| Composite trust score conceals missing evidence | Medium | High | P0 gate/coverage matrix, no weighted score | TA manager |
| Statement cannot issue because bank cash not yet received | Medium | High | Separate release and settlement gates; show deadlines/receivable state | TA manager + finance |
| UI turns claim flag into unauthorized rejection | Medium | High | Processing hold, reason/evidence and claims authority decision; no auto-payment/recovery | Claims authority |
| False positives congest limited analyst team | High early pilot | High | Shadow runs, tune applicability, assign owner, risk-based priority, report held volume and all-cohort TAT | TA manager + claims reviewer |
| Manual corrections erase source truth | Medium | High | Immutable source, new record version, maker-checker, source revision preferred | Data/control owner |
| One owner becomes new single point of failure | Medium | High | Approved mapping versions, evidence SOP and trained alternate champions | TA manager |
| Data density overwhelms judges or analysts | Medium | Medium | Analyst/management view mode, primary decision banner, progressive disclosure; same authoritative data | Product owner |
| Premium/claim/cash totals use different cutoffs or sign basis | High if unguided | High | Explicit pair basis, cutoff, currency, carry/recognition policy; no auto-netting | TA + actuarial/finance reviewer |
| Revised input leaves old green readiness | Medium | High | Version-bound gates; stale invalidation, server release guard, refetch dependencies | Engineering owner |
| Demo role switch mistaken for real access control | Medium | High | Visible demo role; production backend authorization required | Engineering/security owner |
| Score/threshold treated as actuarial prediction | Medium | High | Categorical rule triage; no AI claims; config approvals and explainability | Actuary + claims authority |
| Five remaining analysts cannot support big-bang pilot | High | High | One scope pilot, nominated reviewers, phased coverage, preserve existing process | Program owner |
| Unknown source formats exceed build scope | High | Medium/High | Supported format manifest, honest failures, versioned mappings, planned manual fallback | TA data owner + engineering |
| Sensitive source data leaked through export/log | Medium | High | Synthetic public demo, role-filtered evidence, safe errors and exports; security review before real deployment | Security/data owner |
| Dark interface harms readability/printing | Medium | Medium | Bright neutral text, contrast verification, print export with light background and provenance | Product owner |
| Claimed impact ignores costs/recovery uncertainty | Medium | High | Explicit assumptions, signed benefits, measured cohorts, no fake ROI; require base/upside/downside financial model separately | Finance/program owner |

Operational credibility requires maker-checker and source versioning; demo feasibility favors a small number of actual controls. The chosen compromise is **full control depth for a narrow slice**, with coverage visible. A large number of unsupported rules or decorative pages would weaken the evidence chain.

## S. Self-Critique & Final Recommendations

### S.1 Quality review of this blueprint

| Quality question | Assessment | Remaining requirement before claim of success |
| --- | --- | --- |
| Enterprise product character? | Spec has restrained dark system, dense tables, evidence sheets and clear authority | Actual rendered implementation needs visual QA; blueprint alone not proof of visual quality |
| Operational realism? | Release/settlement, liability/payment/review and maker/checker distinguished | Process owners confirm clocks, cutoffs, applicability and roles |
| Decision-useful visuals? | Every selected visual has data and drill-down purpose | Remove/disable visuals lacking source/definition |
| Hierarchy obvious? | Account decision → pipeline → queue → evidence | Validate with analyst/judge walkthrough on real screens |
| Addresses root cause? | Source controls, shared definitions, reproducibility and ownership address data uncertainty | Do not claim all portfolio deterioration is data-driven |
| Usable by TA analyst? | Queue, source values, next actions, approvals and retained context specified | Usability smoke review and workload/false-positive pilot |
| Management understanding? | Readiness and decision evidence directly visible | No unsupported “healthy portfolio” or repricing conclusion |
| Traceability visible? | All output path to raw cell/version and events specified | Verify implemented lineage completeness including derived totals |
| Differentiated from generic dashboard? | Control gates and working evidence replace unrelated KPI cards | Must execute actual state mutations rather than screen links only |
| Defensible in Q&A? | Evidence categories, mode separation, missing data and limits explicit | Revalidate S4 findings with A–G before using case outcome numbers |
| MVP feasible? | One end-to-end account slice, minimal secondary modules | Actual repo/timeline review; 6–10 days illustrative only |
| Architecture simple? | Existing stack, modular monolith/service layer, no unjustified realtime layer | Confirm repository conventions; simplify suggested folders if needed |
| Unsupported metrics removed? | Numeric score/AI model and copied live case figures excluded | Approve metric denominators/thresholds before live use |
| Distinguishes data defects vs true risk? | Controlled basis and residual uncertainty separated | Actuarial exposure, mix, experience and credibility study still required |

### S.2 Implementation acceptance checklist

These are future implementation checks, not tests already executed in this specification session.

**Evidence and arithmetic:**

- [ ] CASE BASELINE, DEMO DATA, IMPORTED DATA and PROPOSED TARGET unmistakably distinct across screen and export.
- [ ] Actual schema G used if claiming 106-field support; demo excerpt never marketed as full integration.
- [ ] Counts conserve unique records, held/excluded rows; issue count differs from affected record count.
- [ ] Initial first-pass history immutable; current clearance not substituted for it.
- [ ] Currency, scope, period and sign basis comparable before aggregate/reconciliation.
- [ ] O.4 synthetic amounts calculate premium 620,000, commission 77,500, net 442,500 and delta 17,500; no hard-coded success counter.
- [ ] Missing source/config, denominator zero, partial assessment and failed jobs never shown as Pass/100%.
- [ ] Reported vs controlled A/E/LR withheld until actual calculation/basis available; no unsupported portfolio conclusion.

**Workflow and control:**

- [ ] Upload parse → mapping approval → validation really occurs for claimed supported format.
- [ ] Source is immutable; approved correction/new source version triggers revalidation and invalidates stale output readiness.
- [ ] Claim flag remains separate from authorized liability decision and imported paid status.
- [ ] Bank receipt/approved match closes settlement; statement can issue after appropriate noncash release gates.
- [ ] Allocation residual cannot go negative; suggested match is not approved match; repeated submission cannot duplicate transaction.
- [ ] Maker cannot approve own material action; server checks authority and current entity version.
- [ ] Successful mutation, domain event and dependent data refresh remain consistent; conflict/error leaves draft recoverable.
- [ ] Every output and material total has source/versions/rules/reviews/exclusions manifest.
- [ ] Unidentified portfolio cash remains discoverable even when cedant filter excludes unassigned records.

**UX and demo:**

- [ ] Overview blocker to source/rule evidence within three navigation actions; Back restores scope, filter, selection context and focus.
- [ ] Tables/readiness show current/stale distinction; scope transition never mislabels old numbers.
- [ ] Enabled buttons do real actions; deferred modules clearly planned; parser/backend failure has honest recovery.
- [ ] Keyboard-only shell/filter/dialog/detail journey works; no tooltip-only critical evidence.
- [ ] Final foreground/composited contrast, 200% zoom and 320px monitoring reflow checked.
- [ ] Synthetic scenario reset and rehearse 2–4 minutes without faking API/mutation success.
- [ ] Repository conventions and all applicable `AGENTS.md` read before code modification; existing health connection preserved.

### S.3 Decisions fixed by this proposed design

1. Keep seven destinations, with grouped navigation; Data Quality diagnoses, Validation executes.
2. Make the Account Control Banner, Exception Command Center and two gate checklists the core of Overview.
3. Separate statement-release readiness, settlement readiness and actuarial decision sufficiency.
4. Use immutable source, versioned transformations, explicit evidence and maker-checker for material changes.
5. Use categorical rule-based claim triage; no invented AI probability, fraud finding or automatic liability rejection.
6. Build one working account slice before expanding across formats/106-field schema and histories.
7. Preserve the reported Next.js–FastAPI stack after actual repository inspection.
8. Treat REVEAL as controlled evidence handoff to RE-RATE/REBIND; no automatic +15% approval/rejection.

### S.4 Blocking gaps for implementation versus safe assumptions

| Gap | Blocks | Safe progress before resolved |
| --- | --- | --- |
| Actual repository/AGENTS/UI_SPEC unavailable | Verified code integration and migration decisions | Review this blueprint; design tokens/entities conceptually |
| A–G and schema/rates unavailable | Real calculations, 106-field claim, detailed treaty enforcement | Explicit synthetic demo fixture/config |
| Rule precedence, premium units, ANB ties, rounding/FX missing | Reliable imported-data recalculation | Display required config and Not evaluated |
| SLA anchor/day type and holiday calendar uncertain | Real overdue calculations and baseline comparison | Labeled demo clock, source-worded baseline |
| Reconciliation tolerance/opening balances/recognition policy missing | Real exact settlement reconciliation | Explicit exact synthetic example; no tolerance pass claims |
| Authentication/authority/retention policy unverified | Real-data multiuser deployment | Masked synthetic role demonstration only |
| S4 derived findings not revalidated | Presenting those outcomes as proven | Preserve strategic architecture, not unverified numeric findings |

**Final recommendation:** approve the product direction and data/control contracts first. Then inspect the real repository and implement the narrow P0 journey. Judge credibility comes from being able to trace, change, approve and reproduce one account correctly; expansion follows evidence. This session stops at the complete specification for review, as requested. No UI production code, external messages, deployment or payment action has been performed.
