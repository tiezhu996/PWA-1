import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { initDB, generateId, getCurrentPetId, setCurrentPetId, getSettings, saveSettings } from '@/storage'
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

export const useAppStore = defineStore('app', () => {
  const pets = ref<Pet[]>([])
  const currentPetId = ref<string | null>(getCurrentPetId())
  const weightRecords = ref<WeightRecord[]>([])
  const temperatureRecords = ref<TemperatureRecord[]>([])
  const vaccineRecords = ref<VaccineRecord[]>([])
  const dewormingRecords = ref<DewormingRecord[]>([])
  const medicalHistory = ref<MedicalHistory[]>([])
  const allergyRecords = ref<AllergyRecord[]>([])
  const dailyRecords = ref<DailyRecord[]>([])
  const medications = ref<Medication[]>([])
  const medicationLogs = ref<MedicationLog[]>([])
  const medicalReports = ref<MedicalReport[]>([])
  const notifications = ref<Notification[]>([])
  const settings = ref<AppSettings>(getSettings())
  const loading = ref(false)
  const dbReady = ref(false)

  const currentPet = computed(() => {
    if (!currentPetId.value) return null
    return pets.value.find(p => p.id === currentPetId.value) || null
  })

  const currentPetWeightRecords = computed(() => {
    if (!currentPetId.value) return []
    return weightRecords.value.filter(r => r.petId === currentPetId.value)
  })

  const currentPetLatestWeight = computed(() => {
    if (currentPetWeightRecords.value.length === 0) return null
    const sorted = [...currentPetWeightRecords.value].sort((a, b) => a.date.localeCompare(b.date))
    return sorted[sorted.length - 1]
  })

  const currentPetTemperatureRecords = computed(() => {
    if (!currentPetId.value) return []
    return temperatureRecords.value.filter(r => r.petId === currentPetId.value)
  })

  const currentPetVaccineRecords = computed(() => {
    if (!currentPetId.value) return []
    return vaccineRecords.value.filter(r => r.petId === currentPetId.value)
  })

  const currentPetDewormingRecords = computed(() => {
    if (!currentPetId.value) return []
    return dewormingRecords.value.filter(r => r.petId === currentPetId.value)
  })

  const currentPetMedicalHistory = computed(() => {
    if (!currentPetId.value) return []
    return medicalHistory.value.filter(r => r.petId === currentPetId.value)
  })

  const currentPetAllergyRecords = computed(() => {
    if (!currentPetId.value) return []
    return allergyRecords.value.filter(r => r.petId === currentPetId.value)
  })

  const currentPetDailyRecords = computed(() => {
    if (!currentPetId.value) return []
    return dailyRecords.value.filter(r => r.petId === currentPetId.value)
  })

  const currentPetMedications = computed(() => {
    if (!currentPetId.value) return []
    return medications.value.filter(m => m.petId === currentPetId.value)
  })

  const currentPetMedicalReports = computed(() => {
    if (!currentPetId.value) return []
    return medicalReports.value.filter(r => r.petId === currentPetId.value)
  })

  const unreadNotifications = computed(() => {
    return notifications.value.filter(n => !n.isRead)
  })

  async function initialize() {
    if (dbReady.value) return

    loading.value = true
    try {
      const db = await initDB()

      pets.value = await db.getAll('pets')
      weightRecords.value = await db.getAll('weightRecords')
      temperatureRecords.value = await db.getAll('temperatureRecords')
      vaccineRecords.value = await db.getAll('vaccineRecords')
      dewormingRecords.value = await db.getAll('dewormingRecords')
      medicalHistory.value = await db.getAll('medicalHistory')
      allergyRecords.value = await db.getAll('allergyRecords')
      dailyRecords.value = await db.getAll('dailyRecords')
      medications.value = await db.getAll('medications')
      medicationLogs.value = await db.getAll('medicationLogs')
      medicalReports.value = await db.getAll('medicalReports')
      notifications.value = await db.getAll('notifications')

      if (!currentPetId.value && pets.value.length > 0) {
        setCurrentPet(pets.value[0].id)
      }

      dbReady.value = true
    } catch (error) {
      console.error('Failed to initialize database:', error)
    } finally {
      loading.value = false
    }
  }

  function setCurrentPet(petId: string) {
    currentPetId.value = petId
    setCurrentPetId(petId)
  }

  async function addPet(pet: Omit<Pet, 'id' | 'createdAt' | 'updatedAt'>): Promise<Pet> {
    const db = await initDB()
    const now = new Date().toISOString()
    const newPet: Pet = {
      ...pet,
      id: generateId(),
      createdAt: now,
      updatedAt: now
    }
    await db.put('pets', newPet)
    pets.value.push(newPet)

    if (!currentPetId.value) {
      setCurrentPet(newPet.id)
    }

    return newPet
  }

  async function updatePet(pet: Pet): Promise<void> {
    const db = await initDB()
    pet.updatedAt = new Date().toISOString()
    await db.put('pets', pet)
    const index = pets.value.findIndex(p => p.id === pet.id)
    if (index !== -1) {
      pets.value[index] = pet
    }
  }

  async function deletePet(petId: string): Promise<void> {
    const db = await initDB()
    await db.delete('pets', petId)
    pets.value = pets.value.filter(p => p.id !== petId)

    const tx = db.transaction(['weightRecords', 'temperatureRecords', 'vaccineRecords', 'dewormingRecords', 'medicalHistory', 'allergyRecords', 'dailyRecords', 'medications', 'medicalReports', 'notifications'], 'readwrite')

    const allWeight = await tx.store.getAll()
    for (const r of allWeight.filter(x => x.petId === petId)) {
      await tx.store.delete(r.id)
    }

    weightRecords.value = weightRecords.value.filter(r => r.petId !== petId)
    temperatureRecords.value = temperatureRecords.value.filter(r => r.petId !== petId)
    vaccineRecords.value = vaccineRecords.value.filter(r => r.petId !== petId)
    dewormingRecords.value = dewormingRecords.value.filter(r => r.petId !== petId)
    medicalHistory.value = medicalHistory.value.filter(r => r.petId !== petId)
    allergyRecords.value = allergyRecords.value.filter(r => r.petId !== petId)
    dailyRecords.value = dailyRecords.value.filter(r => r.petId !== petId)
    medications.value = medications.value.filter(m => m.petId !== petId)
    medicalReports.value = medicalReports.value.filter(r => r.petId !== petId)
    notifications.value = notifications.value.filter(n => n.petId !== petId)

    if (currentPetId.value === petId) {
      currentPetId.value = pets.value.length > 0 ? pets.value[0].id : null
      if (currentPetId.value) {
        setCurrentPetId(currentPetId.value)
      }
    }
  }

  async function addWeightRecord(record: Omit<WeightRecord, 'id' | 'createdAt'>): Promise<WeightRecord> {
    const db = await initDB()
    const newRecord: WeightRecord = {
      ...record,
      id: generateId(),
      createdAt: new Date().toISOString()
    }
    await db.put('weightRecords', newRecord)
    weightRecords.value.push(newRecord)
    return newRecord
  }

  async function deleteWeightRecord(id: string): Promise<void> {
    const db = await initDB()
    await db.delete('weightRecords', id)
    weightRecords.value = weightRecords.value.filter(r => r.id !== id)
  }

  async function addTemperatureRecord(record: Omit<TemperatureRecord, 'id' | 'createdAt'>): Promise<TemperatureRecord> {
    const db = await initDB()
    const newRecord: TemperatureRecord = {
      ...record,
      id: generateId(),
      createdAt: new Date().toISOString()
    }
    await db.put('temperatureRecords', newRecord)
    temperatureRecords.value.push(newRecord)
    return newRecord
  }

  async function deleteTemperatureRecord(id: string): Promise<void> {
    const db = await initDB()
    await db.delete('temperatureRecords', id)
    temperatureRecords.value = temperatureRecords.value.filter(r => r.id !== id)
  }

  async function addVaccineRecord(record: Omit<VaccineRecord, 'id' | 'createdAt' | 'updatedAt'>): Promise<VaccineRecord> {
    const db = await initDB()
    const now = new Date().toISOString()
    const newRecord: VaccineRecord = {
      ...record,
      id: generateId(),
      createdAt: now,
      updatedAt: now
    }
    await db.put('vaccineRecords', newRecord)
    vaccineRecords.value.push(newRecord)
    return newRecord
  }

  async function updateVaccineRecord(record: VaccineRecord): Promise<void> {
    const db = await initDB()
    record.updatedAt = new Date().toISOString()
    await db.put('vaccineRecords', record)
    const index = vaccineRecords.value.findIndex(r => r.id === record.id)
    if (index !== -1) {
      vaccineRecords.value[index] = record
    }
  }

  async function deleteVaccineRecord(id: string): Promise<void> {
    const db = await initDB()
    await db.delete('vaccineRecords', id)
    vaccineRecords.value = vaccineRecords.value.filter(r => r.id !== id)
  }

  async function addDewormingRecord(record: Omit<DewormingRecord, 'id' | 'createdAt' | 'updatedAt'>): Promise<DewormingRecord> {
    const db = await initDB()
    const now = new Date().toISOString()
    const newRecord: DewormingRecord = {
      ...record,
      id: generateId(),
      createdAt: now,
      updatedAt: now
    }
    await db.put('dewormingRecords', newRecord)
    dewormingRecords.value.push(newRecord)
    return newRecord
  }

  async function updateDewormingRecord(record: DewormingRecord): Promise<void> {
    const db = await initDB()
    record.updatedAt = new Date().toISOString()
    await db.put('dewormingRecords', record)
    const index = dewormingRecords.value.findIndex(r => r.id === record.id)
    if (index !== -1) {
      dewormingRecords.value[index] = record
    }
  }

  async function deleteDewormingRecord(id: string): Promise<void> {
    const db = await initDB()
    await db.delete('dewormingRecords', id)
    dewormingRecords.value = dewormingRecords.value.filter(r => r.id !== id)
  }

  async function addMedicalHistory(record: Omit<MedicalHistory, 'id' | 'createdAt'>): Promise<MedicalHistory> {
    const db = await initDB()
    const newRecord: MedicalHistory = {
      ...record,
      id: generateId(),
      createdAt: new Date().toISOString()
    }
    await db.put('medicalHistory', newRecord)
    medicalHistory.value.push(newRecord)
    return newRecord
  }

  async function deleteMedicalHistory(id: string): Promise<void> {
    const db = await initDB()
    await db.delete('medicalHistory', id)
    medicalHistory.value = medicalHistory.value.filter(r => r.id !== id)
  }

  async function addAllergyRecord(record: Omit<AllergyRecord, 'id' | 'createdAt'>): Promise<AllergyRecord> {
    const db = await initDB()
    const newRecord: AllergyRecord = {
      ...record,
      id: generateId(),
      createdAt: new Date().toISOString()
    }
    await db.put('allergyRecords', newRecord)
    allergyRecords.value.push(newRecord)
    return newRecord
  }

  async function deleteAllergyRecord(id: string): Promise<void> {
    const db = await initDB()
    await db.delete('allergyRecords', id)
    allergyRecords.value = allergyRecords.value.filter(r => r.id !== id)
  }

  async function addDailyRecord(record: Omit<DailyRecord, 'id' | 'createdAt'>): Promise<DailyRecord> {
    const db = await initDB()
    const newRecord: DailyRecord = {
      ...record,
      id: generateId(),
      createdAt: new Date().toISOString()
    }
    await db.put('dailyRecords', newRecord)
    dailyRecords.value.push(newRecord)
    return newRecord
  }

  async function updateDailyRecord(record: DailyRecord): Promise<void> {
    const db = await initDB()
    await db.put('dailyRecords', record)
    const index = dailyRecords.value.findIndex(r => r.id === record.id)
    if (index !== -1) {
      dailyRecords.value[index] = record
    }
  }

  async function deleteDailyRecord(id: string): Promise<void> {
    const db = await initDB()
    await db.delete('dailyRecords', id)
    dailyRecords.value = dailyRecords.value.filter(r => r.id !== id)
  }

  async function addMedication(medication: Omit<Medication, 'id' | 'createdAt' | 'updatedAt'>): Promise<Medication> {
    const db = await initDB()
    const now = new Date().toISOString()
    const newMedication: Medication = {
      ...medication,
      id: generateId(),
      createdAt: now,
      updatedAt: now
    }
    await db.put('medications', newMedication)
    medications.value.push(newMedication)
    return newMedication
  }

  async function updateMedication(medication: Medication): Promise<void> {
    const db = await initDB()
    medication.updatedAt = new Date().toISOString()
    await db.put('medications', medication)
    const index = medications.value.findIndex(m => m.id === medication.id)
    if (index !== -1) {
      medications.value[index] = medication
    }
  }

  async function deleteMedication(id: string): Promise<void> {
    const db = await initDB()
    await db.delete('medications', id)
    medications.value = medications.value.filter(m => m.id !== id)
    medicationLogs.value = medicationLogs.value.filter(l => l.medicationId !== id)
  }

  async function addMedicationLog(log: Omit<MedicationLog, 'id' | 'createdAt'>): Promise<MedicationLog> {
    const db = await initDB()
    const newLog: MedicationLog = {
      ...log,
      id: generateId(),
      createdAt: new Date().toISOString()
    }
    await db.put('medicationLogs', newLog)
    medicationLogs.value.push(newLog)
    return newLog
  }

  async function updateMedicationLog(log: MedicationLog): Promise<void> {
    const db = await initDB()
    await db.put('medicationLogs', log)
    const index = medicationLogs.value.findIndex(l => l.id === log.id)
    if (index !== -1) {
      medicationLogs.value[index] = log
    }
  }

  async function addMedicalReport(report: Omit<MedicalReport, 'id' | 'createdAt'>): Promise<MedicalReport> {
    const db = await initDB()
    const newReport: MedicalReport = {
      ...report,
      id: generateId(),
      createdAt: new Date().toISOString()
    }
    await db.put('medicalReports', newReport)
    medicalReports.value.push(newReport)
    return newReport
  }

  async function deleteMedicalReport(id: string): Promise<void> {
    const db = await initDB()
    await db.delete('medicalReports', id)
    medicalReports.value = medicalReports.value.filter(r => r.id !== id)
  }

  async function addNotification(notification: Omit<Notification, 'id' | 'createdAt'>): Promise<Notification> {
    const db = await initDB()
    const newNotification: Notification = {
      ...notification,
      id: generateId(),
      createdAt: new Date().toISOString()
    }
    await db.put('notifications', newNotification)
    notifications.value.push(newNotification)
    return newNotification
  }

  async function markNotificationAsRead(id: string): Promise<void> {
    const db = await initDB()
    const notification = notifications.value.find(n => n.id === id)
    if (notification) {
      notification.isRead = true
      await db.put('notifications', notification)
    }
  }

  async function markAllNotificationsAsRead(): Promise<void> {
    const db = await initDB()
    for (const notification of notifications.value) {
      if (!notification.isRead) {
        notification.isRead = true
        await db.put('notifications', notification)
      }
    }
  }

  function updateSettings(newSettings: Partial<AppSettings>): void {
    settings.value = { ...settings.value, ...newSettings }
    saveSettings(settings.value)
  }

  return {
    pets,
    currentPetId,
    currentPet,
    weightRecords,
    temperatureRecords,
    vaccineRecords,
    dewormingRecords,
    medicalHistory,
    allergyRecords,
    dailyRecords,
    medications,
    medicationLogs,
    medicalReports,
    notifications,
    settings,
    loading,
    dbReady,
    currentPetWeightRecords,
    currentPetLatestWeight,
    currentPetTemperatureRecords,
    currentPetVaccineRecords,
    currentPetDewormingRecords,
    currentPetMedicalHistory,
    currentPetAllergyRecords,
    currentPetDailyRecords,
    currentPetMedications,
    currentPetMedicalReports,
    unreadNotifications,
    initialize,
    setCurrentPet,
    addPet,
    updatePet,
    deletePet,
    addWeightRecord,
    deleteWeightRecord,
    addTemperatureRecord,
    deleteTemperatureRecord,
    addVaccineRecord,
    updateVaccineRecord,
    deleteVaccineRecord,
    addDewormingRecord,
    updateDewormingRecord,
    deleteDewormingRecord,
    addMedicalHistory,
    deleteMedicalHistory,
    addAllergyRecord,
    deleteAllergyRecord,
    addDailyRecord,
    updateDailyRecord,
    deleteDailyRecord,
    addMedication,
    updateMedication,
    deleteMedication,
    addMedicationLog,
    updateMedicationLog,
    addMedicalReport,
    deleteMedicalReport,
    addNotification,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    updateSettings
  }
})
