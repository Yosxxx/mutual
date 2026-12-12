/** Shared data contract. Every agent builds against these types. Do not change without telling the orchestrator. */

/** One Instagram account. Timestamps are milliseconds since epoch. */
export interface Account {
  username: string
  /** Always https://www.instagram.com/<username>/ */
  href: string
  /** When this account started following you (from followers_N.json). */
  followedYouAt?: number
  /** When you started following this account (from following.json). */
  youFollowedAt?: number
}

/** The three result tabs. */
export type TabKey = 'notBack' | 'fans' | 'mutuals'

export type SortKey = 'oldest' | 'newest' | 'az' | 'za'

/** Tab-specific quick filters (FilterChip). 'all' exists on every tab. */
export type FilterKey =
  | 'all'
  | 'overAYear' // notBack: you followed them more than 365 days ago
  | 'thisYear' // fans: they followed you in the current calendar year
  | 'youFirst' // mutuals: you followed before they did
  | 'theyFirst' // mutuals: they followed before you did

export interface Analysis {
  fileName: string
  analyzedAt: number
  followers: Account[]
  following: Account[]
  /** Both ways. */
  mutuals: Account[]
  /** They follow you, you don't follow them. */
  fans: Account[]
  /** You follow them, they don't follow you ("Don't follow back"). */
  notBack: Account[]
}

/** Errors the zip reader can raise. Each maps to an ErrorCard / Dropzone state. */
export type ParseErrorKind =
  | 'wrong-file' // not a .zip at all (Dropzone error state)
  | 'html' // export was made in HTML, not JSON
  | 'missing-files' // zip has no followers_*.json / following.json
  | 'unreadable' // damaged / partial zip, or JSON that won't parse

/** One line of the ErrorCard checklist, e.g. index.html Found / followers_1.json Missing. */
export interface ExportFileCheck {
  name: string
  status: 'found' | 'missing'
}

export class ParseError extends Error {
  kind: ParseErrorKind
  /** What the zip had and lacked; shown as a checklist on the ErrorCard. */
  files: ExportFileCheck[]
  constructor(kind: ParseErrorKind, message?: string, files: ExportFileCheck[] = []) {
    super(message ?? kind)
    this.kind = kind
    this.files = files
    this.name = 'ParseError'
  }
}

/** Progress reported while reading the zip. Real progress, never a timer. */
export interface ParseProgress {
  /** Files read so far / files needed (0..1). */
  ratio: number
  /** Human step line, e.g. "Reading followers_1.json". */
  step: string
}
