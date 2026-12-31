/**
 * Agent types and results - following EdgeDash patterns
 */

export interface AgentResult {
  agent: string
  status: 'ok' | 'failed' | 'skipped' | 'pending'
  recordsTouched: number
  notes?: string
  duration?: number
}

export interface Task {
  agentName: string
  goal: string
  stopConditions: Record<string, unknown>
  reason: string
}

export interface Plan {
  tasks: Task[]
}

export interface Agent {
  name: string
  run(
    goal: string,
    stopConditions: Record<string, unknown>,
  ): Promise<AgentResult>
}

export interface SystemState {
  filesUploaded: string[]
  dataCleaned: number
  dataTotal: number
  lastAgent: string | null
  isOffline: boolean
}