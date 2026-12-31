/**
 * IndexedDB storage layer for offline-first support
 */

export const DB_NAME = 'pixel-office'
export const DB_VERSION = 1

export interface FileRecord {
  id: string
  name: string
  type: string
  data: string
  uploadedAt: string
}

export interface DataRecord {
  id: string
  content: unknown
  sourceFile: string
  cleaned: boolean
  qualityScore: number
}

export interface CycleLog {
  agent: string
  status: string
  recordsTouched: number
  notes?: string
  duration: number
  timestamp: string
}

export class Storage {
  private db: IDBDatabase | null = null
  private isOnline: boolean = navigator.onLine

  constructor() {
    this.init()
    window.addEventListener('online', () => {
      this.isOnline = true
    })
    window.addEventListener('offline', () => {
      this.isOnline = false
    })
  }

  private async init() {
    return new Promise<void>((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION)

      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        this.db = request.target?.result || null
        resolve()
      }

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result

        // Files store
        const filesStore = db.createObjectStore('files', { keyPath: 'id' })
        filesStore.createIndex('name', 'name', { unique: false })
        filesStore.createIndex('uploadedAt', 'uploadedAt', { unique: false })

        // Data records store
        const dataStore = db.createObjectStore('data', { keyPath: 'id' })
        dataStore.createIndex('sourceFile', 'sourceFile', { unique: false })
        dataStore.createIndex('cleaned', 'cleaned', { unique: false })

        // Cycle log store
        const logStore = db.createObjectStore('cycleLog', { keyPath: 'id', autoIncrement: true })
        logStore.createIndex('agent', 'agent', { unique: false })
        logStore.createIndex('timestamp', 'timestamp', { unique: false })
      }
    })
  }

  async saveFile(file: FileRecord): Promise<void> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(['files'], 'readwrite')
      const store = tx.objectStore('files')
      store.put(file)
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
  }

  async getFiles(): Promise<FileRecord[]> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(['files'], 'readonly')
      const store = tx.objectStore('files')
      const request = store.getAll()
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }

  async saveData(record: DataRecord): Promise<void> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(['data'], 'readwrite')
      const store = tx.objectStore('data')
      store.put(record)
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
  }

  async getDataRecords(): Promise<DataRecord[]> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(['data'], 'readonly')
      const store = tx.objectStore('data')
      const request = store.getAll()
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }

  async logCycle(log: CycleLog): Promise<void> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(['cycleLog'], 'readwrite')
      const store = tx.objectStore('cycleLog')
      store.add({ ...log, timestamp: new Date().toISOString() })
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
  }

  async getCycleLog(agent?: string): Promise<CycleLog[]> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(['cycleLog'], 'readonly')
      const store = tx.objectStore('cycleLog')

      if (agent) {
        const index = store.index('agent')
        const request = index.getAll(agent)
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error)
      } else {
        const request = store.getAll()
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error)
      }
    })
  }

  get isOnline(): boolean {
    return this.isOnline && navigator.onLine
  }
}

export const storage = new Storage()