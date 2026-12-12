import { cn } from '@/lib/utils'

/** "lena.travels" -> "LT", "maya" -> "MA", "danielk_" -> "DA". */
export function initials(username: string): string {
  const parts = username.split(/[._]+/).filter(Boolean)
  const letters =
    parts.length >= 2 ? (parts[0]![0]! + parts[1]![0]!) : (parts[0] ?? username).replace(/[^\p{L}\p{N}]/gu, '').slice(0, 2)
  return letters.toUpperCase()
}

interface AvatarProps {
  username: string
  className?: string
}

/** Initials-only avatar (Instagram exports contain no photos). Decorative: the username is always next to it. */
export function Avatar({ username, className }: AvatarProps) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex size-10 shrink-0 select-none items-center justify-center rounded-full bg-muted text-[13px] font-medium text-muted-foreground',
        className,
      )}
    >
      {initials(username)}
    </span>
  )
}
