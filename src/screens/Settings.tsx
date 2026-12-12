import { MapPin, Bell, BellOff, Minus, Plus, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { useState } from 'react'

import { Btn, Card, Chip } from '../components/ui'
import { exerciseOf } from '../lib/exercises'
import { dayKey, fmtTarget, type Mode } from '../lib/model'
import { askPermission, nativeNotifications } from '../lib/notify'
import { CITIES, PRAYER_KEYS, cityOf, nearestCity, prayerTimes, timesOf } from '../lib/prayer'
import { FAMILIES, sessionsOf } from '../lib/program'
import { useStore } from '../lib/store'

export function Settings() {
  const store = useStore()
  const [confirmReset, setConfirmReset] = useState(false)
  const [locMsg, setLocMsg] = useState('')
  const [notifMsg, setNotifMsg] = useState('')

  async function toggleNotif() {
    if (store.notif) {
      store.setNotif(false)
      setNotifMsg('')
      return
    }
    if (!nativeNotifications()) {
      setNotifMsg('Notifikasi hanya jalan di APK Android.')
      return
    }
    const ok = await askPermission()
    store.setNotif(ok)
    setNotifMsg(
      ok
        ? 'Notifikasi aktif. Pengingat disiapkan 30 hari ke depan.'
        : 'Izin notifikasi ditolak. Buka Setelan Android → Aplikasi → TM-Gym → Notifikasi.',
    )
  }
  const families = Object.values(FAMILIES)
  const sessions = sessionsOf(store.mode)
  const city = cityOf(store.prayer.cityId)
  const today = prayerTimes(new Date(), city.lat, city.lng)
  const times = timesOf(store.prayer, store.reminders)
  const daysAtLevel = (key: string) => Math.floor((Date.now() - (store.levelSince[key] ?? Date.now())) / 86_400_000)

  function detectCity() {
    if (!navigator.geolocation) {
      setLocMsg('HP ini tidak memberi lokasi. Pilih kota manual.')
      return
    }
    setLocMsg('Mencari lokasi…')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const found = nearestCity(pos.coords.latitude, pos.coords.longitude)
        store.setCity(found.id)
        setLocMsg(`Kota terdeteksi: ${found.nama}`)
      },
      () => setLocMsg('Izin lokasi ditolak. Pilih kota manual di bawah.'),
      { timeout: 12000, enableHighAccuracy: false },
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-4 px-4 pt-3 pb-4">
      <Card>
        <h2 className="text-[0.95rem] font-bold">Program</h2>
        <p className="mt-0.5 text-xs text-faint">Pilih sesi singkat setelah salat, atau satu sesi penuh di rumah.</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {(
            [
              { id: 'salat', label: 'Setelah Salat', desc: '5 sesi × 3–5 menit' },
              { id: 'penuh', label: 'Sesi Penuh', desc: '25–30 menit, 3×/minggu' },
            ] as { id: Mode; label: string; desc: string }[]
          ).map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => store.setMode(o.id)}
              aria-pressed={store.mode === o.id}
              className={`rounded-2xl border p-3 text-left transition ${
                store.mode === o.id ? 'border-volt bg-volt-soft/50' : 'border-line bg-shell/50 hover:border-line-strong'
              }`}
            >
              <p className="text-[0.9rem] font-bold">{o.label}</p>
              <p className="mt-0.5 text-2xs text-faint">{o.desc}</p>
            </button>
          ))}
        </div>
      </Card>

      <Card>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-[0.95rem] font-bold">Jam salat</h2>
            <p className="mt-0.5 text-xs text-faint">
              Dihitung dari posisi matahari di kota kamu. Bisa beda 1–2 menit dari jadwal masjid.
            </p>
          </div>
          <Btn
            size="sm"
            variant={store.prayer.auto ? 'primary' : 'dark'}
            onClick={() => store.setPrayerAuto(!store.prayer.auto)}
          >
            {store.prayer.auto ? 'Otomatis' : 'Manual'}
          </Btn>
        </div>

        <div className="mt-3 flex gap-2">
          <select
            value={city.id}
            onChange={(e) => store.setCity(e.target.value)}
            aria-label="Kota untuk jam salat"
            className="min-w-0 flex-1 rounded-xl border border-line bg-shell px-3 py-2 text-sm text-ink"
          >
            {CITIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nama}
              </option>
            ))}
          </select>
          <Btn variant="dark" size="sm" icon={<MapPin className="size-4" />} onClick={detectCity}>
            Lokasi
          </Btn>
        </div>
        {locMsg && <p className="mt-2 text-2xs text-faint">{locMsg}</p>}

        {store.prayer.auto && (
          <ul className="mt-3 grid grid-cols-5 gap-1.5 text-center">
            {PRAYER_KEYS.map((k) => (
              <li key={k} className="rounded-xl border border-line bg-shell/50 py-1.5">
                <p className="text-2xs text-faint capitalize">{k}</p>
                <p className="tabular text-[0.8rem] font-bold">{today[k]}</p>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <h2 className="text-[0.95rem] font-bold">Level gerakan</h2>
        <p className="mt-0.5 text-xs text-faint">Naik satu level setelah 2 minggu nyaman. Jangan tambah repetisi tanpa henti.</p>
        <ul className="mt-3 flex flex-col gap-2.5">
          {families.map((fam) => {
            const idx = store.levels[fam.key] ?? 0
            const level = fam.levels[Math.min(idx, fam.levels.length - 1)]
            const ex = exerciseOf(level.exerciseId)
            const days = daysAtLevel(fam.key)
            return (
              <li key={fam.key} className="rounded-2xl border border-line bg-shell/40 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[0.88rem] font-semibold">
                      {fam.judul} <span className="text-faint">· L{idx + 1}</span>
                    </p>
                    <p className="truncate text-xs text-muted">
                      {ex.nama} · {fmtTarget(level)}
                    </p>
                    <p className="mt-0.5 text-2xs text-faint">
                      {level.note}
                      {idx < fam.levels.length - 1 && days >= 14 ? ' · siap naik level' : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Chip
                      onClick={() => store.setLevel(fam.key, Math.max(0, idx - 1))}
                      className="size-9 justify-center px-0"
                      aria-label={`Turunkan level ${fam.judul}`}
                    >
                      <Minus className="size-4" />
                    </Chip>
                    <Chip
                      onClick={() => store.setLevel(fam.key, Math.min(fam.levels.length - 1, idx + 1))}
                      className="size-9 justify-center px-0"
                      aria-label={`Naikkan level ${fam.judul}`}
                    >
                      <Plus className="size-4" />
                    </Chip>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      </Card>

      <Card>
        <h2 className="text-[0.95rem] font-bold">Pengingat</h2>
        <p className="mt-0.5 text-xs text-faint">
          {store.prayer.auto
            ? `Mengikuti jam salat ${city.nama}. Matikan “Otomatis” di atas kalau mau isi jam sendiri.`
            : 'Jam isian sendiri. Notifikasi memakai jam ini.'}
        </p>
        <ul className="mt-3 flex flex-col gap-2">
          {sessions.map((s) => (
            <li key={s.key} className="flex items-center justify-between gap-3">
              <span className="text-[0.88rem]">{s.judul}</span>
              {store.prayer.auto ? (
                <span className="tabular text-sm font-bold text-muted">{times[s.key] ?? s.waktu}</span>
              ) : (
                <input
                  type="time"
                  value={store.reminders[s.key] ?? s.waktu}
                  onChange={(e) => store.setReminder(s.key, e.target.value)}
                  className="tabular rounded-xl border border-line bg-shell px-3 py-1.5 text-sm text-ink"
                />
              )}
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[0.95rem] font-bold">Notifikasi latihan</p>
            <p className="mt-0.5 text-xs text-faint">
              {!nativeNotifications()
                ? 'Hanya jalan di APK Android. Di browser tidak ada notifikasi.'
                : store.notif
                  ? `Muncul di jam sesi ${store.prayer.auto ? city.nama : 'manual'}, walau app ditutup. Dijadwalkan ulang 30 hari ke depan setiap app dibuka.`
                  : 'Mati. Hidupkan kalau mau diingatkan tiap jam sesi. Izin Android diminta saat tombol ditekan.'}
            </p>
          </div>
          <Btn
            variant={store.notif ? 'primary' : 'dark'}
            size="sm"
            icon={store.notif ? <Bell className="size-4" /> : <BellOff className="size-4" />}
            onClick={toggleNotif}
          >
            {store.notif ? 'Aktif' : 'Mati'}
          </Btn>
        </div>
        {notifMsg && <p className="mt-2 text-2xs text-faint">{notifMsg}</p>}
      </Card>

      <Card>
        <h2 className="text-[0.95rem] font-bold">Istirahat antar set</h2>
        <p className="mt-0.5 text-xs text-faint">
          {store.rest} detik sekarang. 30–60 detik adalah standar untuk latihan abs dan plank. Pilih 45–60 detik kalau masih terasa
          sesak.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {[15, 30, 45, 60, 90].map((sec) => (
            <Chip
              key={sec}
              active={store.rest === sec}
              onClick={() => store.setRest(sec)}
              aria-label={`Istirahat ${sec} detik`}
            >
              {sec} detik
            </Chip>
          ))}
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[0.95rem] font-bold">Bunyi & getar</p>
            <p className="text-xs text-faint">Bunyi saat set selesai, hitung mundur 3 detik, dan istirahat habis.</p>
          </div>
          <Btn
            variant="dark"
            size="sm"
            icon={store.sound ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
            onClick={() => store.setSound(!store.sound)}
          >
            {store.sound ? 'Aktif' : 'Mati'}
          </Btn>
        </div>
      </Card>

      <Card>
        <h2 className="text-[0.95rem] font-bold">Data</h2>
        <p className="mt-0.5 text-xs text-faint">
          Total {Object.values(store.done).reduce((n, k) => n + k.length, 0)} gerakan tercatat sejak {new Date(store.installedAt).toLocaleDateString('id-ID')}.
        </p>
        <div className="mt-3">
          {confirmReset ? (
            <div className="flex gap-2">
              <Btn
                variant="danger"
                size="sm"
                className="flex-1"
                onClick={() => {
                  store.resetAll()
                  setConfirmReset(false)
                }}
              >
                Ya, hapus semua
              </Btn>
              <Btn variant="dark" size="sm" className="flex-1" onClick={() => setConfirmReset(false)}>
                Batal
              </Btn>
            </div>
          ) : (
            <Btn variant="dark" size="sm" icon={<RotateCcw className="size-4" />} onClick={() => setConfirmReset(true)}>
              Reset data & level
            </Btn>
          )}
        </div>
      </Card>

      <p className="px-1 pb-2 text-2xs leading-relaxed text-faint">
        Demo gerakan: RepDB free exercise dataset (repdb.co). Aplikasi ini alat bantu latihan, bukan saran medis. Kalau ada nyeri
        punggung atau cedera, konsultasi dulu ke tenaga kesehatan.
      </p>
      <p className="pb-2 text-center text-2xs text-faint">
        {dayKey()} · TM-Gym v1 · dibuat untuk latihan di rumah
      </p>
    </div>
  )
}
