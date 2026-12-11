// Two programs: short sessions after each prayer, or one full home session.
// A "family" groups a movement with three harder versions of itself, so a
// level-up is one tap and never a bigger rep count alone.

import type { Item, Level, SessionDef } from './model'

export type Family = {
  key: string
  judul: string
  fokus: string
  levels: Level[]
}

export const FAMILIES: Record<string, Family> = {
  anti: {
    key: 'anti',
    judul: 'Anti-ekstensi',
    fokus: 'Mengunci perut supaya tidak menonjol',
    levels: [
      { exerciseId: 'dead-bug', target: 8, unit: 'rep', perSide: true, note: 'Awalan. Fokus punggung bawah menempel lantai.' },
      { exerciseId: 'dead-bug-hold', target: 15, unit: 'detik', perSide: true, note: 'Tahan posisi, bukan ulang gerakan.' },
      { exerciseId: 'hollow-body-hold', target: 20, unit: 'detik', note: 'Seluruh perut bekerja, dari atas sampai bawah.' },
      { exerciseId: 'ab-wheel-rollout', target: 8, unit: 'rep', note: 'Butuh ab wheel. Paling kuat untuk menebalkan abs.' },
    ],
  },
  plank: {
    key: 'plank',
    judul: 'Plank',
    fokus: 'Ketahanan inti dan postur',
    levels: [
      { exerciseId: 'plank', target: 25, unit: 'detik', note: 'Siku di bawah bahu, badan lurus.' },
      { exerciseId: 'plank', target: 40, unit: 'detik', note: 'Waktu lebih panjang, kualitas tetap sama.' },
      { exerciseId: 'plank-knee-tuck', target: 10, unit: 'rep', perSide: true, note: 'Gerakan dinamis, pinggul tetap tenang.' },
    ],
  },
  samping: {
    key: 'samping',
    judul: 'Sisi pinggang',
    fokus: 'Oblique dan garis pinggang',
    levels: [
      { exerciseId: 'side-plank', target: 20, unit: 'detik', perSide: true, note: 'Ini yang hilang dari program awal.' },
      { exerciseId: 'side-plank-leg-lift', target: 8, unit: 'rep', perSide: true, note: 'Tambah beban dengan angkat kaki atas.' },
      { exerciseId: 'side-plank-leg-lift', target: 12, unit: 'rep', perSide: true, note: 'Repetisi lebih banyak, tetap pelan.' },
    ],
  },
  bawah: {
    key: 'bawah',
    judul: 'Perut bawah',
    fokus: 'Bagian bawah rectus abdominis',
    levels: [
      { exerciseId: 'reverse-crunches', target: 10, unit: 'rep', note: 'Angkat pinggul, bukan ayun kaki.' },
      { exerciseId: 'lying-leg-raise', target: 10, unit: 'rep', note: 'Rentang gerak lebih panjang.' },
      { exerciseId: 'hanging-knee-raise', target: 8, unit: 'rep', note: 'Butuh pull-up bar. Paling berat.' },
    ],
  },
  rotasi: {
    key: 'rotasi',
    judul: 'Rotasi',
    fokus: 'Perut depan dan samping sekaligus',
    levels: [
      { exerciseId: 'bicycle-crunch', target: 10, unit: 'rep', perSide: true, note: 'Pelan, jangan tarik leher.' },
      { exerciseId: 'bicycle-crunch', target: 14, unit: 'rep', perSide: true, note: 'Tempo sama, repetisi naik.' },
      { exerciseId: 'bicycle-crunch', target: 18, unit: 'rep', perSide: true, note: 'Jaga kualitas sampai repetisi terakhir.' },
    ],
  },
  glute: {
    key: 'glute',
    judul: 'Pinggul',
    fokus: 'Pinggul netral, punggung bawah aman',
    levels: [
      { exerciseId: 'glute-bridge', target: 12, unit: 'rep', note: 'Remas bokong di posisi atas.' },
      { exerciseId: 'glute-bridge', target: 18, unit: 'rep', note: 'Repetisi naik, tempo tetap lambat.' },
      { exerciseId: 'glute-bridge', target: 24, unit: 'rep', note: 'Tahan 2 detik di atas setiap repetisi.' },
    ],
  },
  stabil: {
    key: 'stabil',
    judul: 'Stabilisasi',
    fokus: 'Anti-rotasi, punggung aman',
    levels: [
      { exerciseId: 'bird-dog', target: 6, unit: 'rep', perSide: true, note: 'Pinggul tetap rata.' },
      { exerciseId: 'bird-dog-hold', target: 12, unit: 'detik', perSide: true, note: 'Tahan posisi, bukan ulang.' },
      { exerciseId: 'bird-dog-hold', target: 20, unit: 'detik', perSide: true, note: 'Waktu lebih panjang, badan tetap tenang.' },
    ],
  },
  push: {
    key: 'push',
    judul: 'Dorong',
    fokus: 'Dada dan bahu',
    levels: [
      { exerciseId: 'push-up', target: 8, unit: 'rep', note: 'Turun ke lutut kalau belum kuat.' },
      { exerciseId: 'push-up', target: 14, unit: 'rep', note: 'Badan lurus penuh.' },
      { exerciseId: 'push-up', target: 20, unit: 'rep', note: 'Total 20 repetisi bersih.' },
    ],
  },
  squat: {
    key: 'squat',
    judul: 'Squat',
    fokus: 'Kaki dan pinggul',
    levels: [
      { exerciseId: 'bodyweight-squat', target: 12, unit: 'rep', note: 'Turun sampai paha sejajar.' },
      { exerciseId: 'bodyweight-squat', target: 18, unit: 'rep', note: 'Tempo 2 detik turun.' },
      { exerciseId: 'bodyweight-squat', target: 25, unit: 'rep', note: 'Jaga lutut searah kaki.' },
    ],
  },
  finisher: {
    key: 'finisher',
    judul: 'Finisher',
    fokus: 'Napas dan perut naik',
    levels: [
      { exerciseId: 'mountain-climbers', target: 20, unit: 'detik', note: 'Pelan dan stabil.' },
      { exerciseId: 'mountain-climbers', target: 30, unit: 'detik', note: 'Tempo naik sedikit.' },
      { exerciseId: 'mountain-climbers', target: 40, unit: 'detik', note: 'Tempo cepat, pinggul tetap rendah.' },
    ],
  },
  mobilitas: {
    key: 'mobilitas',
    judul: 'Mobilitas',
    fokus: 'Pemanasan punggung',
    levels: [{ exerciseId: 'cat-cow', target: 30, unit: 'detik', note: 'Ikuti napas, jangan cepat.' }],
  },
}

export function familyOf(key: string): Family {
  const found = FAMILIES[key]
  if (!found) throw new Error(`Unknown family: ${key}`)
  return found
}

type Draft = {
  key: string
  judul: string
  waktu: string
  ringkas: string
  blocks: { judul: string; items: { familyKey: string; sets: number }[] }[]
}

function build(def: Draft): SessionDef {
  let i = 0
  return {
    key: def.key,
    judul: def.judul,
    waktu: def.waktu,
    ringkas: def.ringkas,
    blocks: def.blocks.map((b) => ({
      judul: b.judul,
      items: b.items.map<Item>((item) => ({ key: `${def.key}:${i++}`, familyKey: item.familyKey, sets: item.sets })),
    })),
  }
}

/** Short sessions, one per prayer time. */
export const SALAT_SESSIONS: SessionDef[] = [
  build({
    key: 'subuh',
    judul: 'Subuh',
    waktu: '04:45',
    ringkas: 'Kunci perut, badan masih dingin',
    blocks: [{ judul: 'Setelah Subuh', items: [{ familyKey: 'anti', sets: 2 }] }],
  }),
  build({
    key: 'zuhur',
    judul: 'Zuhur',
    waktu: '12:05',
    ringkas: 'Tahan posisi, latih ketahanan',
    blocks: [{ judul: 'Setelah Zuhur', items: [{ familyKey: 'plank', sets: 2 }] }],
  }),
  build({
    key: 'asar',
    judul: 'Asar',
    waktu: '15:15',
    ringkas: 'Perut bawah',
    blocks: [{ judul: 'Setelah Asar', items: [{ familyKey: 'bawah', sets: 2 }] }],
  }),
  build({
    key: 'magrib',
    judul: 'Magrib',
    waktu: '18:00',
    ringkas: 'Sisi pinggang dan rotasi',
    blocks: [{ judul: 'Setelah Magrib', items: [{ familyKey: 'samping', sets: 2 }, { familyKey: 'rotasi', sets: 1 }] }],
  }),
  build({
    key: 'isya',
    judul: 'Isya',
    waktu: '19:15',
    ringkas: 'Pinggul dan stabilisasi sebelum tidur',
    blocks: [{ judul: 'Setelah Isya', items: [{ familyKey: 'glute', sets: 2 }, { familyKey: 'stabil', sets: 2 }] }],
  }),
]

/** One full session, 25–30 minutes, three times a week. */
export const FULL_SESSION: SessionDef = build({
  key: 'penuh',
  judul: 'Sesi Penuh',
  waktu: '17:00',
  ringkas: '25–30 menit, 3× seminggu, ada hari istirahat',
  blocks: [
    { judul: 'Pemanasan', items: [{ familyKey: 'mobilitas', sets: 1 }] },
    {
      judul: 'Blok A · 2 putaran',
      items: [
        { familyKey: 'anti', sets: 2 },
        { familyKey: 'samping', sets: 2 },
        { familyKey: 'glute', sets: 2 },
      ],
    },
    { judul: 'Blok B · gerakan utama', items: [{ familyKey: 'bawah', sets: 3 }] },
    {
      judul: 'Blok C · 2 putaran',
      items: [
        { familyKey: 'push', sets: 2 },
        { familyKey: 'squat', sets: 2 },
        { familyKey: 'stabil', sets: 2 },
      ],
    },
    { judul: 'Finisher', items: [{ familyKey: 'finisher', sets: 1 }] },
  ],
})

export function sessionsOf(mode: 'salat' | 'penuh'): SessionDef[] {
  return mode === 'salat' ? SALAT_SESSIONS : [FULL_SESSION]
}

export function allItems(session: SessionDef): Item[] {
  return session.blocks.flatMap((b) => b.items)
}

export function totalSets(session: SessionDef) {
  return allItems(session).reduce((sum, item) => sum + item.sets, 0)
}
