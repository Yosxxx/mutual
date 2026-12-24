export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5 text-foreground">
      <svg
        viewBox="0 0 34 22"
        width="34"
        height="22"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        aria-hidden
        className="shrink-0"
      >
        <circle cx="11" cy="11" r="8.7" />
        <circle cx="23" cy="11" r="8.7" />
      </svg>
      <span className="text-[20px] font-medium leading-none tracking-[-0.03em]">mutual</span>
    </span>
  )
}
