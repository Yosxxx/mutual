/** "lena.travels" -> "LT", "maya" -> "MA", "danielk_" -> "DA". */
function initials(username: string): string {
  const [first = username, second] = username.split(/[._]+/).filter(Boolean)
  const letters = second ? first.charAt(0) + second.charAt(0) : first.slice(0, 2)
  return letters.toUpperCase()
}

/** Initials-only avatar (Instagram exports contain no photos). Decorative: the username is always next to it. */
export function Avatar({ username }: { username: string }) {
  return (
    <span
      aria-hidden
      className="inline-flex size-10 shrink-0 select-none items-center justify-center rounded-full bg-muted text-[13px] font-medium text-muted-foreground"
    >
      {initials(username)}
    </span>
  )
}
