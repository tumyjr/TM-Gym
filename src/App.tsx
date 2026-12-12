import { BookOpen, ChartColumn, Dumbbell, Flame, Home, Settings as SettingsIcon } from 'lucide-react'
import { useEffect, useState } from 'react'

import { useBackHandler } from './lib/back'
import { useSafeAreaInsets } from './lib/insets'
import { syncReminders } from './lib/notify'
import { Library } from './screens/Library'
import { Progress } from './screens/Progress'
import { Settings } from './screens/Settings'
import { Today } from './screens/Today'
import { streakOf } from './lib/log'
import { StoreProvider, useStore } from './lib/store'

type Tab = 'hari' | 'gerakan' | 'progres' | 'setelan'

const TABS: { id: Tab; label: string; icon: typeof Home }[] = [
  { id: 'hari', label: 'Hari Ini', icon: Home },
  { id: 'gerakan', label: 'Gerakan', icon: BookOpen },
  { id: 'progres', label: 'Progres', icon: ChartColumn },
  { id: 'setelan', label: 'Setelan', icon: SettingsIcon },
]

export function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  )
}

function Shell() {
  const [tab, setTab] = useState<Tab>('hari')
  useSafeAreaInsets()
  const store = useStore()
  const streak = streakOf(store.done)

  // Reminder alarms live in Android, so renew the 7-day plan on every open and
  // whenever the city, the times or the switch change.
  useEffect(() => {
    void syncReminders({ mode: store.mode, prayer: store.prayer, reminders: store.reminders, on: store.notif })
  }, [store.mode, store.prayer, store.reminders, store.notif])

  // A fresh 30-day plan each time the app comes back to the screen.
  useEffect(() => {
    const sync = () => {
      if (document.visibilityState !== 'visible') return
      void syncReminders({ mode: store.mode, prayer: store.prayer, reminders: store.reminders, on: store.notif })
    }
    document.addEventListener('visibilitychange', sync)
    return () => document.removeEventListener('visibilitychange', sync)
  }, [store.mode, store.prayer, store.reminders, store.notif])

  // Back on another tab returns to Hari Ini. On Hari Ini it quits as usual.
  useBackHandler(() => {
    if (tab === 'hari') return false
    setTab('hari')
    return true
  })

  return (
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-30 border-b border-line/80 bg-page/90 backdrop-blur-lg">
        <div
          className="mx-auto flex w-full max-w-lg items-center justify-between px-4 pb-3"
          style={{ paddingTop: 'calc(var(--inset-top, 0px) + 12px)' }}
        >
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-xl bg-volt text-volt-ink">
              <Dumbbell className="size-4.5" />
            </span>
            <div className="leading-none">
              <p className="text-[0.95rem] font-black tracking-tight">TM-GYM</p>
              <p className="mt-0.5 text-2xs text-faint">Latihan abs di rumah</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-1.5">
            <Flame className={`size-4 ${streak > 0 ? 'text-volt' : 'text-faint'}`} />
            <span className="tabular text-sm font-bold">{streak}</span>
            <span className="text-2xs text-faint">hari</span>
          </div>
        </div>
      </header>

      <main className="flex-1" style={{ paddingBottom: 'calc(var(--inset-bottom, 0px) + 96px)' }}>
        {tab === 'hari' && <Today />}
        {tab === 'gerakan' && <Library />}
        {tab === 'progres' && <Progress />}
        {tab === 'setelan' && <Settings />}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-page/95 backdrop-blur-lg">
        <div
          className="mx-auto flex w-full max-w-lg items-stretch justify-around px-2 pt-1.5"
          style={{ paddingBottom: 'calc(var(--inset-bottom, 0px) + 8px)' }}
        >
          {TABS.map((t) => {
            const Icon = t.icon
            const active = tab === t.id
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-1 flex-col items-center gap-1 rounded-2xl py-1.5 transition ${
                  active ? 'text-volt' : 'text-faint hover:text-muted'
                }`}
              >
                <Icon className="size-5" strokeWidth={active ? 2.4 : 1.9} />
                <span className="text-2xs font-semibold">{t.label}</span>
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
