import { openDB, DBSchema, IDBPDatabase } from 'idb'
import type {
  Pet,
  WeightRecord,
  TemperatureRecord,
  VaccineRecord,
  DewormingRecord,
  MedicalHistory,
  AllergyRecord,
  DailyRecord,
  Medication,
  MedicationLog,
  MedicalReport,
  Notification,
  AppSettings
} from '@/types'

interface PetHealthDB extends DBSchema {
  pets: {
    key: string
    value: Pet
    indexes: { 'by-name': string }
  }
  weightRecords: {
    key: string
    value: WeightRecord
    indexes: { 'by-pet': string; 'by-date': string }
  }
  temperatureRecords: {
    key: string
    value: TemperatureRecord
    indexes: { 'by-pet': string; 'by-date': string }
  }
  vaccineRecords: {
    key: string
    value: VaccineRecord
    indexes: { 'by-pet': string; 'by-date': string; 'by-status': string }
  }
  dewormingRecords: {
    key: string
    value: DewormingRecord
    indexes: { 'by-pet': string; 'by-date': string; 'by-status': string }
  }
  medicalHistory: {
    key: string
    value: MedicalHistory
    indexes: { 'by-pet': string; 'by-date': string }
  }
  allergyRecords: {
    key: string
    value: AllergyRecord
    indexes: { 'by-pet': string }
  }
  dailyRecords: {
    key: string
    value: DailyRecord
    indexes: { 'by-pet': string; 'by-date': string }
  }
  medications: {
    key: string
    value: Medication
    indexes: { 'by-pet': string; 'by-status': string }
  }
  medicationLogs: {
    key: string
    value: MedicationLog
    indexes: { 'by-medication': string; 'by-date': string }
  }
  medicalReports: {
    key: string
    value: MedicalReport
    indexes: { 'by-pet': string; 'by-date': string }
  }
  notifications: {
    key: string
    value: Notification
    indexes: { 'by-pet': string; 'by-read': string; 'by-date': string }
  }
}

const DB_NAME = 'pet-health-db'
const DB_VERSION = 1

let db: IDBPDatabase<PetHealthDB> | null = null

export async function initDB(): Promise<IDBPDatabase<PetHealthDB>> {
  if (db) return db

  db = await openDB<PetHealthDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('pets')) {
        const petStore = db.createObjectStore('pets', { keyPath: 'id' })
        petStore.createIndex('by-name', 'name')
      }

      if (!db.objectStoreNames.contains('weightRecords')) {
        const store = db.createObjectStore('weightRecords', { keyPath: 'id' })
        store.createIndex('by-pet', 'petId')
        store.createIndex('by-date', 'date')
      }

      if (!db.objectStoreNames.contains('temperatureRecords')) {
        const store = db.createObjectStore('temperatureRecords', { keyPath: 'id' })
        store.createIndex('by-pet', 'petId')
        store.createIndex('by-date', 'date')
      }

      if (!db.objectStoreNames.contains('vaccineRecords')) {
        const store = db.createObjectStore('vaccineRecords', { keyPath: 'id' })
        store.createIndex('by-pet', 'petId')
        store.createIndex('by-date', 'date')
        store.createIndex('by-status', 'status')
      }

      if (!db.objectStoreNames.contains('dewormingRecords')) {
        const store = db.createObjectStore('dewormingRecords', { keyPath: 'id' })
        store.createIndex('by-pet', 'petId')
        store.createIndex('by-date', 'date')
        store.createIndex('by-status', 'status')
      }

      if (!db.objectStoreNames.contains('medicalHistory')) {
        const store = db.createObjectStore('medicalHistory', { keyPath: 'id' })
        store.createIndex('by-pet', 'petId')
        store.createIndex('by-date', 'date')
      }

      if (!db.objectStoreNames.contains('allergyRecords')) {
        const store = db.createObjectStore('allergyRecords', { keyPath: 'id' })
        store.createIndex('by-pet', 'petId')
      }

      if (!db.objectStoreNames.contains('dailyRecords')) {
        const store = db.createObjectStore('dailyRecords', { keyPath: 'id' })
        store.createIndex('by-pet', 'petId')
        store.createIndex('by-date', 'date')
      }

      if (!db.objectStoreNames.contains('medications')) {
        const store = db.createObjectStore('medications', { keyPath: 'id' })
        store.createIndex('by-pet', 'petId')
        store.createIndex('by-status', 'status')
      }

      if (!db.objectStoreNames.contains('medicationLogs')) {
        const store = db.createObjectStore('medicationLogs', { keyPath: 'id' })
        store.createIndex('by-medication', 'medicationId')
        store.createIndex('by-date', 'date')
      }

      if (!db.objectStoreNames.contains('medicalReports')) {
        const store = db.createObjectStore('medicalReports', { keyPath: 'id' })
        store.createIndex('by-pet', 'petId')
        store.createIndex('by-date', 'date')
      }

      if (!db.objectStoreNames.contains('notifications')) {
        const store = db.createObjectStore('notifications', { keyPath: 'id' })
        store.createIndex('by-pet', 'petId')
        store.createIndex('by-read', 'isRead')
        store.createIndex('by-date', 'date')
      }
    }
  })

  return db
}

export function getDB(): IDBPDatabase<PetHealthDB> | null {
  return db
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

const SETTINGS_KEY = 'pet-health-settings'

export function getSettings(): AppSettings {
  const settings = localStorage.getItem(SETTINGS_KEY)
  return settings
    ? JSON.parse(settings)
    : {
        theme: 'light',
        language: 'zh-CN',
        notificationEnabled: true,
        notificationDaysBefore: 7,
        weightUnit: 'kg',
        temperatureUnit: 'celsius'
      }
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
}

export const CURRENT_PET_KEY = 'current-pet-id'

export function getCurrentPetId(): string | null {
  return localStorage.getItem(CURRENT_PET_KEY)
}

export function setCurrentPetId(id: string): void {
  localStorage.setItem(CURRENT_PET_KEY, id)
}
