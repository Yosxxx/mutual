import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const formatCount = (n: number) => n.toLocaleString('en-US')

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 })

/** Count for big displays: full below 10,000 ("9,876"), then short ("12.3K", "2.5M"). Pair with formatCount for the exact value. */
export const formatCompact = (n: number) => (Math.abs(n) < 10_000 ? formatCount(n) : compact.format(n))
