// Movement library. Demos are flat illustrations from the RepDB free exercise
// dataset (start and peak pose), animated in pairs by ExerciseDemo.

export type Exercise = {
  id: string
  nama: string
  en: string
  pola: string
  alat: string
  cue: string[]
  salah: string[]
}

export const EXERCISES: Record<string, Exercise> = {
  'dead-bug': {
    id: 'dead-bug',
    nama: 'Dead Bug',
    en: 'Dead Bug',
    pola: 'Anti-ekstensi',
    alat: 'Tanpa alat',
    cue: [
      'Tempel punggung bawah ke lantai sepanjang gerakan.',
      'Lengan lurus ke atas, lutut menekuk 90 derajat.',
      'Turunkan lengan kanan dan kaki kiri pelan, lalu tukar.',
    ],
    salah: ['Punggung bawah melengkung naik dari lantai.', 'Gerakan terlalu cepat sampai perut kehilangan tegangan.'],
  },
  'dead-bug-hold': {
    id: 'dead-bug-hold',
    nama: 'Dead Bug Hold',
    en: 'Dead Bug Hold',
    pola: 'Anti-ekstensi',
    alat: 'Tanpa alat',
    cue: [
      'Tahan posisi satu lengan dan satu kaki berlawanan.',
      'Kalau punggung mau naik, angkat kaki lebih tinggi.',
      'Buang napas pelan, jangan tahan napas.',
    ],
    salah: ['Lengan turun ke samping, bukan ke samping telinga.', 'Pinggang melengkung karena napas ditahan.'],
  },
  'hollow-body-hold': {
    id: 'hollow-body-hold',
    nama: 'Hollow Body Hold',
    en: 'Hollow Body Hold',
    pola: 'Anti-ekstensi',
    alat: 'Tanpa alat',
    cue: [
      'Angkat bahu dan kaki sedikit, badan seperti huruf C.',
      'Punggung bawah tetap menempel lantai.',
      'Tekuk lutut kalau posisi mulai turun.',
    ],
    salah: ['Punggung melengkung dan perut menonjol keluar.', 'Menahan napas sampai badan gemetar lalu jatuh.'],
  },
  'ab-wheel-rollout': {
    id: 'ab-wheel-rollout',
    nama: 'Ab Wheel Rollout',
    en: 'Ab Wheel Rollout',
    pola: 'Anti-ekstensi',
    alat: 'Ab wheel',
    cue: [
      'Bertumpu lutut, kencangkan perut sebelum bergerak.',
      'Gulir sejauh punggung masih netral.',
      'Tarik kembali pakai perut, bukan pinggang.',
    ],
    salah: ['Pinggang melengkung di posisi bawah.', 'Gulir terlalu jauh sebelum kuat menahan.'],
  },
  plank: {
    id: 'plank',
    nama: 'Plank',
    en: 'Plank',
    pola: 'Anti-ekstensi',
    alat: 'Tanpa alat',
    cue: ['Siku tepat di bawah bahu, badan satu garis lurus.', 'Kencangkan perut dan bokong.', 'Napas normal, jangan ditahan.'],
    salah: ['Pinggul turun mendekati lantai.', 'Pinggul naik seperti tenda.'],
  },
  'plank-knee-tuck': {
    id: 'plank-knee-tuck',
    nama: 'Plank Knee Tuck',
    en: 'Plank Knee Tuck',
    pola: 'Anti-ekstensi',
    alat: 'Tanpa alat',
    cue: ['Dari plank tinggi, tarik satu lutut ke dada.', 'Pinggul jangan naik.', 'Kembali pelan, ganti kaki.'],
    salah: ['Pinggul ikut naik setiap tarikan.', 'Gerakan cepat sampai badan bergoyang.'],
  },
  'side-plank': {
    id: 'side-plank',
    nama: 'Side Plank',
    en: 'Side Plank',
    pola: 'Lateral',
    alat: 'Tanpa alat',
    cue: ['Siku di bawah bahu, kaki bertumpuk.', 'Angkat pinggul sampai badan lurus.', 'Bahu atas jangan jatuh ke depan.'],
    salah: ['Pinggul turun ke lantai.', 'Badan memutar ke depan.'],
  },
  'side-plank-leg-lift': {
    id: 'side-plank-leg-lift',
    nama: 'Side Plank Leg Lift',
    en: 'Side Plank with Leg Lift',
    pola: 'Lateral',
    alat: 'Tanpa alat',
    cue: ['Dari side plank, angkat kaki atas sedikit.', 'Pinggul tetap tinggi.', 'Turunkan pelan tanpa menyentuh kaki bawah.'],
    salah: ['Pinggul ikut turun saat kaki diangkat.', 'Kaki atas hanya bergerak sedikit sekali.'],
  },
  'reverse-crunches': {
    id: 'reverse-crunches',
    nama: 'Reverse Crunch',
    en: 'Reverse Crunches',
    pola: 'Fleksi',
    alat: 'Tanpa alat',
    cue: ['Tekuk lutut, angkat pinggul dari lantai.', 'Angkat dengan perut, bukan ayunan kaki.', 'Turunkan pelan 2–3 detik.'],
    salah: ['Mengayun kaki sampai pakai momentum.', 'Pinggul hanya naik sedikit, kerja perut hilang.'],
  },
  'lying-leg-raise': {
    id: 'lying-leg-raise',
    nama: 'Lying Leg Raise',
    en: 'Lying Leg Raise',
    pola: 'Fleksi',
    alat: 'Tanpa alat',
    cue: ['Kaki lurus, punggung bawah menempel lantai.', 'Turunkan kaki pelan sampai hampir menyentuh lantai.', 'Kalau punggung melengkung, tekuk lutut sedikit.'],
    salah: ['Punggung melengkung dan pinggang nyeri.', 'Kaki jatuh cepat karena gravitasi.'],
  },
  'hanging-knee-raise': {
    id: 'hanging-knee-raise',
    nama: 'Hanging Knee Raise',
    en: 'Hanging Knee Raise',
    pola: 'Fleksi',
    alat: 'Pull-up bar',
    cue: ['Gantung dengan bahu aktif, jangan pasif.', 'Angkat lutut ke dada memakai perut.', 'Tanpa ayunan, turun pelan.'],
    salah: ['Badan berayun seperti pendulum.', 'Hanya mengangkat lutut sedikit tanpa memutar panggul.'],
  },
  'bicycle-crunch': {
    id: 'bicycle-crunch',
    nama: 'Bicycle Crunch',
    en: 'Bicycle Crunch',
    pola: 'Rotasi',
    alat: 'Tanpa alat',
    cue: ['Siku ke lutut berlawanan, putar dari badan.', 'Leher rileks, tangan jangan menarik kepala.', 'Satu hitungan per sisi, pelan.'],
    salah: ['Menarik leher dengan tangan.', 'Terlalu cepat sampai badan hanya bergoyang.'],
  },
  'glute-bridge': {
    id: 'glute-bridge',
    nama: 'Glute Bridge',
    en: 'Glute Bridge',
    pola: 'Pinggul',
    alat: 'Tanpa alat',
    cue: ['Tumit menekan lantai, angkat pinggul.', 'Remas bokong di atas, jangan melengkungkan pinggang.', 'Lutut sejajar, jangan masuk ke dalam.'],
    salah: ['Pinggang melengkung di posisi atas.', 'Mendorong pakai ujung kaki, bukan tumit.'],
  },
  'bird-dog': {
    id: 'bird-dog',
    nama: 'Bird Dog',
    en: 'Bird-Dog',
    pola: 'Anti-rotasi',
    alat: 'Tanpa alat',
    cue: ['Posisi merangkak, punggung netral.', 'Luruskan tangan kanan dan kaki kiri.', 'Pinggul tetap rata, jangan miring.'],
    salah: ['Pinggul naik atau turun saat kaki diangkat.', 'Punggung melengkung karena kaki diangkat terlalu tinggi.'],
  },
  'bird-dog-hold': {
    id: 'bird-dog-hold',
    nama: 'Bird Dog Hold',
    en: 'Bird Dog Hold',
    pola: 'Anti-rotasi',
    alat: 'Tanpa alat',
    cue: ['Tahan satu tangan dan satu kaki terentang.', 'Regangkan ujung jari dan tumit berlawanan arah.', 'Napas tenang, perut dikencangkan.'],
    salah: ['Badan bergoyang karena tangan tidak stabil.', 'Napas ditahan sepanjang hold.'],
  },
  'mountain-climbers': {
    id: 'mountain-climbers',
    nama: 'Mountain Climber Pelan',
    en: 'Mountain Climbers',
    pola: 'Anti-ekstensi',
    alat: 'Tanpa alat',
    cue: ['Plank tinggi, tarik lutut bergantian.', 'Pinggul rendah dan stabil.', 'Pelan dulu, kecepatan belakangan.'],
    salah: ['Pinggul naik turun mengikuti kaki.', 'Terlalu cepat sampai perut lepas tegangan.'],
  },
  'push-up': {
    id: 'push-up',
    nama: 'Push-Up',
    en: 'Push-Up',
    pola: 'Tubuh atas',
    alat: 'Tanpa alat',
    cue: ['Tangan selebar bahu, badan lurus.', 'Siku dekat badan, jangan melebar.', 'Turun sampai dada dekat lantai.'],
    salah: ['Pinggul turun lebih dulu.', 'Kepala menunduk, leher tegang.'],
  },
  'bodyweight-squat': {
    id: 'bodyweight-squat',
    nama: 'Squat Tanpa Beban',
    en: 'Bodyweight Squat',
    pola: 'Tubuh bawah',
    alat: 'Tanpa alat',
    cue: ['Kaki selebar bahu, berat di seluruh telapak.', 'Turun seperti mau duduk, dada tetap tegak.', 'Lutut searah ujung kaki.'],
    salah: ['Lutut masuk ke dalam.', 'Tumit terangkat dari lantai.'],
  },
  'cat-cow': {
    id: 'cat-cow',
    nama: 'Cat-Cow',
    en: 'Cat-Cow',
    pola: 'Mobilitas',
    alat: 'Tanpa alat',
    cue: ['Merangkak, tarik napas sambil punggung melengkung ke bawah.', 'Buang napas sambil punggung membulat.', 'Gerakkan seluruh tulang punggung, pelan.'],
    salah: ['Hanya menggerakkan pinggang bawah.', 'Gerakan cepat tanpa ikut napas.'],
  },
}

/** Body areas a movement works. Ids match the zones in MuscleMap. */
export const MUSCLE_LABELS: Record<string, string> = {
  bahu: 'Bahu',
  dada: 'Dada',
  atas: 'Perut atas',
  bawah: 'Perut bawah',
  samping: 'Sisi pinggang',
  dalam: 'Inti dalam',
  'punggung-atas': 'Punggung atas',
  'punggung-bawah': 'Punggung bawah',
  bokong: 'Bokong',
  paha: 'Paha',
}

const MUSCLES: Record<string, string[]> = {
  'dead-bug': ['dalam', 'bawah'],
  'dead-bug-hold': ['dalam', 'bawah'],
  'hollow-body-hold': ['atas', 'bawah', 'dalam'],
  'ab-wheel-rollout': ['atas', 'dalam', 'punggung-bawah'],
  plank: ['dalam', 'samping', 'bahu'],
  'plank-knee-tuck': ['atas', 'dalam'],
  'side-plank': ['samping', 'dalam'],
  'side-plank-leg-lift': ['samping', 'bokong'],
  'reverse-crunches': ['bawah', 'atas'],
  'lying-leg-raise': ['bawah', 'dalam'],
  'hanging-knee-raise': ['bawah', 'atas', 'dalam'],
  'bicycle-crunch': ['samping', 'atas'],
  'glute-bridge': ['bokong', 'paha', 'punggung-bawah'],
  'bird-dog': ['dalam', 'punggung-bawah', 'bokong'],
  'bird-dog-hold': ['dalam', 'punggung-bawah', 'bahu'],
  'mountain-climbers': ['atas', 'dalam', 'bahu'],
  'push-up': ['dada', 'bahu', 'atas'],
  'bodyweight-squat': ['paha', 'bokong'],
  'cat-cow': ['punggung-bawah', 'punggung-atas'],
}

/** Areas worked by a movement, for the body map slide. */
export function ototOf(id: string): string[] {
  return MUSCLES[id] ?? []
}

export function exerciseOf(id: string): Exercise {
  const found = EXERCISES[id]
  if (!found) throw new Error(`Unknown exercise: ${id}`)
  return found
}

const START_POSES = new Set([
  'dead-bug',
  'plank-knee-tuck',
  'side-plank-leg-lift',
  'reverse-crunches',
  'lying-leg-raise',
  'hanging-knee-raise',
  'bicycle-crunch',
  'glute-bridge',
  'bird-dog',
  'mountain-climbers',
  'push-up',
  'bodyweight-squat',
  'ab-wheel-rollout',
  'cat-cow',
])

/** Image pair for a demo. Holds have a single frame. */
export function demoImages(id: string) {
  const base = `/exercise/${id}`
  if (START_POSES.has(id)) return { start: `${base}-start.webp`, peak: `${base}-peak.webp` }
  return { start: `${base}-main.webp` }
}

/**
 * One short form video per movement, so it can play inside the app.
 * Every id was checked against YouTube oEmbed: the title matches the movement.
 */
const VIDEO_IDS: Record<string, string> = {
  'dead-bug': 'g_BYB0R-4Ws',
  'dead-bug-hold': 'frbsQUGlBhE',
  'hollow-body-hold': 'HAfUt2Cco74',
  'ab-wheel-rollout': 'j6lR4u193gE',
  plank: 'ASdvN_XEl_c',
  'plank-knee-tuck': 'LyRBm9Rc5K8',
  'side-plank': 'iNbH7_edNI8',
  'side-plank-leg-lift': '7yvcZ-nGNlA',
  'reverse-crunches': 'yH-oSzE5_g0',
  'lying-leg-raise': 'SuIxXbKnwx4',
  'hanging-knee-raise': 'X-ACS9vpRyU',
  'bicycle-crunch': '1we3bh9uhqY',
  'glute-bridge': 'wPM8icPu6H8',
  'bird-dog': 'ZdAHe9_HeEw',
  'bird-dog-hold': '1QSrCGRxEyM',
  'mountain-climbers': 'ixxk9Qfn61o',
  'push-up': 'WDIpL0pjun0',
  'bodyweight-squat': 'RClKKQqsvXA',
  'cat-cow': 'CE_5RWjFA3Q',
}

export function videoIdOf(id: string) {
  return VIDEO_IDS[id] ?? ''
}

/** Player inside the app. Needs internet. */
export function videoEmbedUrl(id: string) {
  return `https://www.youtube-nocookie.com/embed/${videoIdOf(id)}?playsinline=1&rel=0&modestbranding=1`
}

export function videoWatchUrl(id: string) {
  return `https://www.youtube.com/watch?v=${videoIdOf(id)}`
}

/** YouTube search for a real demo of this movement. */
export function videoSearchUrl(ex: Exercise) {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(`${ex.en} proper form tutorial`)}`
}
