import type { ReactNode } from 'react'

interface BadgeProps {
  kind: string
  children: ReactNode
}

export function Badge({ kind, children }: BadgeProps) {
  const normalized = kind.toLowerCase().replace(/ /g, '-').replace(/\//g, '')
  return <span className={`badge ${normalized}`}>{children}</span>
}
