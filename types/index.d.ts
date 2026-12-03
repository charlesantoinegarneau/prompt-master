export type Status = 'idle' | 'working'

/** A rewrite waiting for the person's choice, shown in the pane. */
export type Proposal = {
  /** The rewritten prompt. */
  prompt: string
  /** One line on what changed and why. */
  note: string
  /** The rough prompt it was made from. */
  original: string
  /** The answers the person gave, one `question -> answer` a line. */
  answers: readonly string[]
}

declare module 'claude-code' {
  interface PluginState {
    'prompt-master': {
      status: Status
      original: string | null
      proposal: Proposal | null
    }
  }
}
