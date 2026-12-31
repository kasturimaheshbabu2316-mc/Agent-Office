/**
 * Base agent class following EdgeDash patterns
 */

import type { Agent, AgentResult } from './types'

export abstract class BaseAgent implements Agent {
  abstract name: string

  protected async sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  protected buildResult(
    status: 'ok' | 'failed' | 'skipped',
    recordsTouched: number,
    notes?: string,
    duration?: number,
  ): AgentResult {
    return {
      agent: this.name,
      status,
      recordsTouched,
      notes,
      duration,
    }
  }
}