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
      <div className="flex items-center justify-between gap-2 text-2xs text-faint">
        <span>Video dari YouTube. Butuh internet.</span>
        <span className="flex shrink-0 items-center gap-3">
          <a href={videoWatchUrl(exerciseId)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-muted hover:text-ink">
            <ExternalLink className="size-3" />
            YouTube
          </a>
          <a href={videoSearchUrl(ex)} target="_blank" rel="noreferrer" className="font-semibold text-muted hover:text-ink">
            Cari lain
          </a>
        </span>
      </div>
    </div>
  )
}
