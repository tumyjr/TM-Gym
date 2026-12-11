# TM-Gym

Aplikasi latihan abs di rumah. Dua program: sesi singkat setelah salat 5 waktu,
atau satu sesi penuh 25–30 menit. Setiap gerakan punya demo bergerak, cue form,
kesalahan umum, dan tiga level kesulitan.

- **Hari Ini** — kartu sesi, timer set dan istirahat, centang gerakan, streak.
- **Gerakan** — 19 gerakan dengan demo dua frame yang dianimasikan.
- **Progres** — set per hari, streak, riwayat, ekspor CSV.
- **Setelan** — ganti mode, naik/turun level, jam pengingat, reset data.

Data disimpan di browser/HP saja (`localStorage`, kunci `tmgym.v1`). Tanpa akun,
tanpa server.

## Jalankan

```sh
bun install
bun run dev        # http://127.0.0.1:5349
bun run build      # dist/
bun run typecheck
```

## Build APK

APK dibuat di GitHub Actions, bukan di laptop. Setiap push ke `main` (atau tombol
**Run workflow**) membangun APK dan **menimpa** file di release tag `latest`:

<https://github.com/tumyjr/TM-Gym/releases/latest>

Nama file selalu `tm-gym.apk`, jadi link download tidak berubah. Workflow ada di
`.github/workflows/android.yml` dan memakai JDK 21 + Android SDK di runner.

Build lokal (butuh JDK 21 dan Android SDK terpasang):

```sh
bun run android:sync
cd android && ./gradlew assembleDebug
# hasil: android/app/build/outputs/apk/debug/app-debug.apk
```

APK yang dihasilkan adalah **debug build**: bisa dipasang langsung dengan
mengaktifkan "Install unknown apps". Untuk Play Store, perlu keystore dan
`assembleRelease` terpisah.

Build memakai kunci tetap `android/app/tm-debug.p12` (alias `androiddebugkey`,
password `android`), jadi APK baru bisa dipasang menimpa APK lama tanpa
menghapus data. Kunci ini publik dan hanya untuk debug.

APK versi sebelum kunci tetap ini memakai tanda tangan lain. Kalau masih
terpasang, hapus aplikasinya sekali, lalu pasang APK baru.

## Struktur

- `src/lib/program.ts` — dua program, keluarga gerakan, dan tiga level tiap gerakan.
- `src/lib/exercises.ts` — nama, cue form, dan kesalahan umum tiap gerakan.
- `src/lib/store.tsx` — state di `localStorage` (mode, level, log harian, pengingat).
- `src/screens/` — empat tab.
- `public/exercise/` — gambar demo (WebP, ±490 KB total).
- `android/` — proyek Capacitor (appId `com.tumyjr.tmgym`).
- `scripts/make-icons.py` — menggambar ulang ikon launcher dan splash (butuh Python + Pillow).

## Kredit

Demo gerakan memakai ilustrasi dari **RepDB free exercise dataset**
(<https://repdb.co>), dipakai di dalam aplikasi sesuai lisensi datanya.

Aplikasi ini alat bantu latihan, bukan saran medis.
