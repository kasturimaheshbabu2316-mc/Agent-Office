/**
 * Orchestrator for Pixel Office
 * State-driven pipeline orchestrator following EdgeDash patterns
 */

import type { Agent, AgentResult, Plan, Task, SystemState } from './types'
import { InformationGatherAgent } from './info-gather-agent'
import { DataCleanerAgent } from './data-cleaner-agent'
import { DesignerAgent } from './designer-agent'
import { FormatAgent } from './formatter-agent'
import { storage, type CycleLog } from '../storage'

// Agent registry
const AGENT_REGISTRY: Record<string, Agent> = {
  InformationGatherAgent: new InformationGatherAgent(),
  DataCleanerAgent: new DataCleanerAgent(),
  DesignerAgent: new DesignerAgent(),
  FormatAgent: new FormatAgent(),
}

export class Orchestrator {
  private state: SystemState = {
    filesUploaded: [],
    dataCleaned: 0,
    dataTotal: 0,
    lastAgent: null,
    isOffline: true,
  }

  async initialize(): Promise<SystemState> {
    const files = await storage.getFiles()
    const records = await storage.getDataRecords()

    this.state = {
      filesUploaded: files.map(f => f.name),
      dataCleaned: records.filter(r => r.cleaned).length,
      dataTotal: records.length,
      lastAgent: null,
      isOffline: !navigator.onLine,
    }

    return this.state
  }

  buildPlan(): Plan {
    const tasks: Task[] = []

    // 1. Information Gather - if files uploaded
    if (this.state.filesUploaded.length > 0) {
      tasks.push({
        agentName: 'InformationGatherAgent',
        goal: 'Fetch and parse uploaded files',
        stopConditions: { maxFiles: 10 },
        reason: `filesUploaded=${this.state.filesUploaded.length}`,
      })
    } else {
      tasks.push({
        agentName: 'InformationGatherAgent',
        goal: 'Fetch and parse uploaded files',
        stopConditions: { maxFiles: 10 },
        reason: 'skipped: no files uploaded',
      })
    }

    // 2. Data Cleaner - if data exists
    if (this.state.dataTotal > 0) {
      tasks.push({
        agentName: 'DataCleanerAgent',
        goal: 'Clean and validate data records',
        stopConditions: { maxRecords: 100 },
        reason: `totalRecords=${this.state.dataTotal}`,
      })
    } else {
      tasks.push({
        agentName: 'DataCleanerAgent',
        goal: 'Clean and validate data records',
        stopConditions: { maxRecords: 100 },
        reason: 'skipped: no data to clean',
      })
    }

    // 3. Designer - if cleaned data exists
    if (this.state.dataCleaned > 0) {
      tasks.push({
        agentName: 'DesignerAgent',
        goal: 'Create visual layouts from cleaned data',
        stopConditions: { maxRecords: 50 },
        reason: `cleanedRecords=${this.state.dataCleaned}`,
      })
    } else {
      tasks.push({
        agentName: 'DesignerAgent',
        goal: 'Create visual layouts from cleaned data',
        stopConditions: { maxRecords: 50 },
        reason: 'skipped: no cleaned data',
      })
    }

    // 4. Format - if designs created
    const hasDesigns = this.state.dataCleaned > 0
    if (hasDesigns) {
      tasks.push({
        agentName: 'FormatAgent',
        goal: 'Export data to target formats',
        stopConditions: { maxExports: 10 },
        reason: 'data is cleaned and ready for export',
      })
    } else {
      tasks.push({
        agentName: 'FormatAgent',
        goal: 'Export data to target formats',
        stopConditions: { maxExports: 10 },
        reason: 'skipped: no data to export',
      })
    }

    return { tasks }
  }

  async executeCycle(): Promise<AgentResult[]> {
    const results: AgentResult[] = []
    const plan = this.buildPlan()

    for (const task of plan.tasks) {
      const agent = AGENT_REGISTRY[task.agentName]

      if (!agent) {
        results.push({
          agent: task.agentName,
          status: 'failed',
          recordsTouched: 0,
          notes: `Unknown agent: ${task.agentName}`,
        })
        continue
      }

      // Skip if explicitly skipped
      if (task.reason.includes('skipped')) {
        results.push({
          agent: task.agentName,
          status: 'skipped',
          recordsTouched: 0,
          notes: task.reason,
        })
        this.state.lastAgent = task.agentName
        continue
      }

      // Execute agent
      const startTime = performance.now()
      try {
        const result = await agent.run(task.goal, task.stopConditions)
        const duration = performance.now() - startTime

        // Log to cycle log
        const log: CycleLog = {
          agent: result.agent,
          status: result.status,
          recordsTouched: result.recordsTouched,
          notes: result.notes,
          duration: result.duration ?? duration,
          timestamp: new Date().toISOString(),
        }
        await storage.logCycle(log)

        results.push({ ...result, duration: duration })
        this.state.lastAgent = result.agent

      } catch (error) {
        const duration = performance.now() - startTime
        const result: AgentResult = {
          agent: task.agentName,
          status: 'failed',
          recordsTouched: 0,
          notes: error instanceof Error ? error.message : String(error),
          duration,
        }
        results.push(result)

        await storage.logCycle({
          agent: task.agentName,
          status: 'failed',
          recordsTouched: 0,
          notes: result.notes,
          duration,
          timestamp: new Date().toISOString(),
        })
      }
    }

    // Update state
    await this.initialize()

    return results
  }

  getState(): SystemState {
    return this.state
  }

  getPlan(): Plan {
    return this.buildPlan()
  }
}

export const orchestrator = new Orchestrator()