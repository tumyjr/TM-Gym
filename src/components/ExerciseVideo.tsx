import { ExternalLink } from 'lucide-react'
import { useEffect } from 'react'

import { cx } from '../lib/cx'
import { exerciseOf, videoEmbedUrl, videoSearchUrl, videoWatchUrl } from '../lib/exercises'
import { keepAwake } from '../lib/keepAwake'

/** YouTube player inside the app, 16:9. Needs internet. */
export function ExerciseVideo({ exerciseId, className }: { exerciseId: string; className?: string }) {
  const ex = exerciseOf(exerciseId)

  // Do not let the screen lock while the example is playing.
  useEffect(() => {
    void keepAwake(true)
    return () => void keepAwake(false)
  }, [])

  return (
    <div className="flex flex-col gap-2">
      <div className={cx('relative w-full overflow-hidden rounded-2xl bg-black', className)} style={{ aspectRatio: '16 / 9' }}>
        <iframe
          src={videoEmbedUrl(exerciseId)}
          title={`Contoh gerakan ${ex.nama}`}
          allow="encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin"
          className="absolute inset-0 size-full border-0"
        />
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-2xs leading-relaxed text-faint">
          Video dari YouTube. Butuh internet. Kalau video tidak muncul, buka di aplikasi YouTube.
        </p>
        <div className="flex items-center gap-2">
          <a
            href={videoWatchUrl(exerciseId)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-2xl border border-line bg-shell-2 text-[0.8rem] font-semibold text-ink transition active:scale-[0.97]"
          >
            <ExternalLink className="size-4" />
            Buka di YouTube
          </a>
          <a
            href={videoSearchUrl(ex)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 items-center rounded-2xl px-3 text-[0.8rem] font-semibold text-muted transition hover:text-ink"
          >
            Cari lain
          </a>
        </div>
      </div>
    </div>
  )
}
