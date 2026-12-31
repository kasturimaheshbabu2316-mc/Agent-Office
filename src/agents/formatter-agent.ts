/**
 * Format Agent - exports data to target formats (Excel, CSV, etc.)
 * Pattern: Follows EdgeDash agent protocol with single goal and stop conditions
 */

import { BaseAgent } from './agent-base'
import type { AgentResult } from './types'
import { storage, type DataRecord } from '../storage'

export interface ExportFormat {
  type: 'xlsx' | 'csv' | 'json'
  data: unknown
  filename: string
}

export class FormatAgent extends BaseAgent {
  name = 'FormatAgent'

  async run(
    goal: string,
    stopConditions: Record<string, unknown>,
  ): Promise<AgentResult> {
    const startTime = performance.now()
    const maxExports = stopConditions.maxExports as number || 10

    try {
      const records = await storage.getDataRecords()
      const cleanedRecords = records.filter(r => r.cleaned)

      if (cleanedRecords.length === 0) {
        return this.buildResult('skipped', 0, 'No cleaned data available to export')
      }

      // Create exports in different formats
      const exports: ExportFormat[] = []

      // CSV export
      exports.push({
        type: 'csv',
        data: this.toCSV(cleanedRecords),
        filename: `data-export-${Date.now()}.csv`,
      })

      // JSON export
      exports.push({
        type: 'json',
        data: cleanedRecords.map(r => r.content),
        filename: `data-export-${Date.now()}.json`,
      })

      // Excel-like export structure (would use xlsx library in production)
      exports.push({
        type: 'xlsx',
        data: this.toExcelFormat(cleanedRecords),
        filename: `data-export-${Date.now()}.xlsx`,
      })

      // Store exports for download
      const exportRecord = {
        id: `exports-${Date.now()}`,
        content: { exports, count: exports.length },
        sourceFile: 'export-generation',
        cleaned: true,
        qualityScore: 100,
      }
      await storage.saveData(exportRecord)

      const duration = performance.now() - startTime
      return this.buildResult('ok', exports.length, `Created ${exports.length} export files`, duration)

    } catch (error) {
      const duration = performance.now() - startTime
      return this.buildResult('failed', 0, error instanceof Error ? error.message : String(error), duration)
    }
  }

  private toCSV(records: DataRecord[]): string {
    if (records.length === 0) return ''

    const allKeys = new Set<string>()
    records.forEach(r => {
      if (typeof r.content === 'object' && r.content !== null) {
        Object.keys(r.content).forEach(k => allKeys.add(k))
      }
    })

    const headers = Array.from(allKeys)
    const lines = [headers.join(',')]

    records.forEach(record => {
      if (typeof record.content === 'object' && record.content !== null) {
        const row = headers.map(h => {
          const val = (record.content as Record<string, unknown>)[h]
          return `"${String(val ?? '').replace(/"/g, '""')}"`
        })
        lines.push(row.join(','))
      } else {
        lines.push(`"${String(record.content).replace(/"/g, '""')}"`)
      }
    })

    return lines.join('\n')
  }

  private toExcelFormat(records: DataRecord[]): { sheets: { name: string, data: unknown[] }[] } {
    return {
      sheets: [
        {
          name: 'CleanedData',
          data: records.map(r => r.content),
        }
      ]
    }
  }
}