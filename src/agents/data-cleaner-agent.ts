/**
 * Data Cleaner Agent - cleans and validates data
 * Pattern: Follows EdgeDash agent protocol with single goal and stop conditions
 */

import { BaseAgent } from './agent-base'
import type { AgentResult } from './types'
import { storage, type DataRecord } from '../storage'

export class DataCleanerAgent extends BaseAgent {
  name = 'DataCleanerAgent'

  async run(
    goal: string,
    stopConditions: Record<string, unknown>,
  ): Promise<AgentResult> {
    const startTime = performance.now()
    const maxRecords = stopConditions.maxRecords as number || 100

    try {
      const records = await storage.getDataRecords()
      const unprocessed = records.filter(r => !r.cleaned)

      if (unprocessed.length === 0) {
        return this.buildResult('skipped', 0, 'No unprocessed records')
      }

      let cleaned = 0
      let errors = 0

      for (const record of unprocessed.slice(0, maxRecords)) {
        try {
          const cleanedData = this.cleanRecord(record)
          const qualityScore = this.calculateQualityScore(cleanedData)

          // Save updated record
          const updated: DataRecord = {
            ...record,
            content: cleanedData,
            cleaned: true,
            qualityScore,
          }
          await storage.saveData(updated)
          cleaned++

          // Log cycle
          await storage.logCycle({
            agent: this.name,
            status: 'ok',
            recordsTouched: 1,
            notes: `Record cleaned, quality=${qualityScore}`,
            duration: 0,
            timestamp: new Date().toISOString(),
          })

        } catch (error) {
          errors++
          continue
        }
      }

      const duration = performance.now() - startTime
      const notes = errors > 0
        ? `Cleaned ${cleaned} records, ${errors} errors`
        : `Cleaned ${cleaned} records`

      return this.buildResult('ok', cleaned, notes, duration)

    } catch (error) {
      const duration = performance.now() - startTime
      return this.buildResult('failed', 0, error instanceof Error ? error.message : String(error), duration)
    }
  }

  private cleanRecord(record: DataRecord): unknown {
    const content = record.content

    // Basic cleaning: trim strings, remove nulls, normalize
    if (typeof content === 'string') {
      return content.trim()
    }

    if (Array.isArray(content)) {
      return content.map(item => this.cleanValue(item))
    }

    if (typeof content === 'object' && content !== null) {
      const cleaned: Record<string, unknown> = {}
      for (const [key, value] of Object.entries(content)) {
        cleaned[key] = this.cleanValue(value)
      }
      return cleaned
    }

    return content
  }

  private cleanValue(value: unknown): unknown {
    if (typeof value === 'string') {
      return value.trim()
    }
    if (Array.isArray(value)) {
      return value.map(v => this.cleanValue(v))
    }
    if (typeof value === 'object' && value !== null) {
      const cleaned: Record<string, unknown> = {}
      for (const [key, val] of Object.entries(value)) {
        cleaned[key] = this.cleanValue(val)
      }
      return cleaned
    }
    return value
  }

  private calculateQualityScore(data: unknown): number {
    // Simple quality score based on completeness
    const str = JSON.stringify(data)
    const hasContent = str.length > 10
    const completeness = hasContent ? 80 : 0
    const structure = hasContent ? 20 : 0
    return completeness + structure
  }
}