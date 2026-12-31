/**
 * Information Gather Agent - fetches data from uploaded files
 * Pattern: Follows EdgeDash agent protocol with single goal and stop conditions
 */

import { BaseAgent } from './agent-base'
import type { AgentResult } from './types'
import { storage, type FileRecord, type DataRecord } from '../storage'

export class InformationGatherAgent extends BaseAgent {
  name = 'InformationGatherAgent'

  async run(
    goal: string,
    stopConditions: Record<string, unknown>,
  ): Promise<AgentResult> {
    const startTime = performance.now()
    const maxFiles = stopConditions.maxFiles as number || 10

    try {
      const files = await storage.getFiles()
      const filesToProcess = files.slice(0, maxFiles)

      if (filesToProcess.length === 0) {
        return this.buildResult('skipped', 0, 'No files uploaded yet')
      }

      let processed = 0

      for (const file of filesToProcess) {
        // Parse file based on type
        const parsed = this.parseFile(file)
        if (parsed) {
          const record: DataRecord = {
            id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            content: parsed,
            sourceFile: file.name,
            cleaned: false,
            qualityScore: 0,
          }
          await storage.saveData(record)
          processed++
        }
      }

      const duration = performance.now() - startTime
      return this.buildResult('ok', processed, `Processed ${processed} files`, duration)

    } catch (error) {
      const duration = performance.now() - startTime
      return this.buildResult('failed', 0, error instanceof Error ? error.message : String(error), duration)
    }
  }

  private parseFile(file: FileRecord): unknown | null {
    try {
      const content = JSON.parse(file.data)

      // Handle different file formats
      if (file.type === 'application/json') {
        return content
      }

      if (file.type === 'text/csv') {
        return this.parseCSV(content as string)
      }

      // For XML, DOCX, etc., we'd use appropriate parsers
      // This is a simplified version for the demo
      if (file.type.includes('xml')) {
        return { format: 'xml', content }
      }

      return content
    } catch {
      return { raw: file.data, format: file.type }
    }
  }

  private parseCSV(csv: string): any[] {
    const lines = csv.split('\n').filter(l => l.trim())
    if (lines.length < 2) return []

    const headers = lines[0].split(',').map(h => h.trim())
    const rows = lines.slice(1).map(line => {
      const values = line.split(',').map(v => v.trim())
      const row: Record<string, string> = {}
      headers.forEach((h, i) => row[h] = values[i] || '')
      return row
    })

    return { format: 'csv', headers, rows }
  }
}