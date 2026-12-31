/**
 * Design Agent - creates neat visual layouts from data
 * Pattern: Follows EdgeDash agent protocol with single goal and stop conditions
 */

import { BaseAgent } from './agent-base'
import type { AgentResult } from './types'
import { storage, type DataRecord } from '../storage'

export interface VisualDesign {
  type: 'table' | 'chart' | 'dashboard'
  data: unknown
  layout: Record<string, unknown>
  title: string
}

export class DesignerAgent extends BaseAgent {
  name = 'DesignerAgent'

  async run(
    goal: string,
    stopConditions: Record<string, unknown>,
  ): Promise<AgentResult> {
    const startTime = performance.now()
    const maxRecords = stopConditions.maxRecords as number || 50

    try {
      const records = await storage.getDataRecords()
      const cleanedRecords = records.filter(r => r.cleaned && r.qualityScore > 50)

      if (cleanedRecords.length === 0) {
        return this.buildResult('skipped', 0, 'No cleaned data available')
      }

      // Create visual designs
      const designs = this.createDesigns(cleanedRecords.slice(0, maxRecords))

      // Store designs for the formatter agent
      const designRecord = {
        id: `design-${Date.now()}`,
        content: { designs, count: designs.length },
        sourceFile: 'design-generation',
        cleaned: true,
        qualityScore: 95,
      }
      await storage.saveData(designRecord)

      const duration = performance.now() - startTime
      return this.buildResult('ok', designs.length, `Created ${designs.length} visual designs`, duration)

    } catch (error) {
      const duration = performance.now() - startTime
      return this.buildResult('failed', 0, error instanceof Error ? error.message : String(error), duration)
    }
  }

  private createDesigns(records: DataRecord[]): VisualDesign[] {
    const designs: VisualDesign[] = []

    // Table design for structured data
    const tableDesign: VisualDesign = {
      type: 'table',
      data: records.map(r => r.content),
      layout: { columns: 'auto', pageSize: 'letter', orientation: 'portrait' },
      title: 'Data Analysis Report',
    }
    designs.push(tableDesign)

    // Chart design for numeric data
    const chartData = this.extractNumericData(records)
    if (chartData.values.length > 0) {
      const chartDesign: VisualDesign = {
        type: 'chart',
        data: chartData,
        layout: { type: 'bar', title: 'Data Overview' },
        title: 'Visual Summary Chart',
      }
      designs.push(chartDesign)
    }

    // Dashboard design
    const dashboardDesign: VisualDesign = {
      type: 'dashboard',
      data: { records: records.length, avgQuality: this.calculateAvgQuality(records) },
      layout: { sections: ['summary', 'details', 'charts'] },
      title: 'Analysis Dashboard',
    }
    designs.push(dashboardDesign)

    return designs
  }

  private extractNumericData(records: DataRecord[]): { labels: string[], values: number[] } {
    const labels: string[] = []
    const values: number[] = []

    records.forEach((record, i) => {
      labels.push(`Row ${i + 1}`)
      const content = JSON.stringify(record.content)
      values.push(content.length)
    })

    return { labels, values }
  }

  private calculateAvgQuality(records: DataRecord[]): number {
    if (records.length === 0) return 0
    const total = records.reduce((sum, r) => sum + r.qualityScore, 0)
    return Math.round(total / records.length)
  }
}