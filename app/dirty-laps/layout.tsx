import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'DIRTY LAPS BY 11RUNCLUB — Rewind 2026 · Save the Date 24.09.2027',
  description:
    'Rückblick auf Dirty Laps 2026, die 4×400m-Staffel aufs Parkdeck der ENTER Technikwelt Derendingen. Save the Date: Dirty Laps 2027 am Freitag, 24.09.2027.',
}

export default function DirtyLapsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
