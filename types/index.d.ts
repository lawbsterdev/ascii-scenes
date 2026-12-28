export type AsciiScenesPulse = {
  calls: number
  errors: number
  agents: string[]
  status: 'busy' | 'waiting' | 'idle'
  /** The share of the context window in use, 0 to 1. */
  fill: number
}

declare module 'claude-code' {
  interface PluginState {
    'ascii-scenes': { pulse: Shaped<AsciiScenesPulse> }
  }
}
