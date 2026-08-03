import dayjs from 'dayjs'
import isBetween from 'dayjs/plugin/isBetween'
import Papa from 'papaparse'
import { saveAs } from 'file-saver'

dayjs.extend(isBetween)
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
  MedicalReport,
  HealthScore,
  MonthlySummary
} from '@/types'

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

export function formatDate(date: string | Date, format: string = 'YYYY-MM-DD'): string {
  return dayjs(date).format(format)
}

export function formatDateTime(date: string | Date, format: string = 'YYYY-MM-DD HH:mm'): string {
  return dayjs(date).format(format)
}

export function getAge(birthDate: string): { years: number; months: number } {
  const birth = dayjs(birthDate)
  const now = dayjs()
  const years = now.diff(birth, 'year')
  const months = now.diff(birth, 'month') % 12
  return { years, months }
}

export function calculateNextDate(lastDate: string, intervalDays: number): string {
  return dayjs(lastDate).add(intervalDays, 'day').format('YYYY-MM-DD')
}

export function isDateExpired(date: string): boolean {
  return dayjs(date).isBefore(dayjs(), 'day')
}

export function daysUntil(date: string): number {
  return dayjs(date).diff(dayjs(), 'day')
}

export function getStatusColor(status: 'completed' | 'upcoming' | 'expired'): string {
  switch (status) {
    case 'completed':
      return '#67c23a'
    case 'upcoming':
      return '#e6a23c'
    case 'expired':
      return '#f56c6c'
    default:
      return '#909399'
  }
}

export function calculateHealthScore(dailyRecords: DailyRecord[], weightRecords: WeightRecord[]): HealthScore {
  const last30Days = dailyRecords.filter(r => dayjs(r.date).isAfter(dayjs().subtract(30, 'day')))

  if (last30Days.length === 0) {
    return {
      overall: 0,
      diet: 0,
      exercise: 0,
      mood: 0,
      digestion: 0,
      weight: 0
    }
  }

  const moodScores: Record<string, number> = {
    excellent: 100,
    good: 80,
    normal: 60,
    bad: 40,
    terrible: 20
  }

  const avgMood = last30Days.reduce((sum, r) => sum + moodScores[r.mood], 0) / last30Days.length
  const avgExercise = last30Days.reduce((sum, r) => sum + r.exerciseMinutes, 0) / last30Days.length
  const avgExerciseScore = Math.min(avgExercise / 60 * 100, 100)
  const dietScore = last30Days.filter(r => r.foodAmount > 0).length / last30Days.length * 100
  const digestionScore = last30Days.filter(r => r.poopCount > 0).length / last30Days.length * 100

  let weightScore = 100
  if (weightRecords.length >= 2) {
    const sortedWeights = [...weightRecords].sort((a, b) => a.date.localeCompare(b.date))
    const latestWeight = sortedWeights[sortedWeights.length - 1].weight
    const previousWeight = sortedWeights[sortedWeights.length - 2].weight
    const change = Math.abs(latestWeight - previousWeight) / previousWeight
    if (change > 0.10) {
      weightScore = 50
    }
  }

  const overall = Math.round((avgMood + avgExerciseScore + dietScore + digestionScore + weightScore) / 5)

  return {
    overall,
    diet: Math.round(dietScore),
    exercise: Math.round(avgExerciseScore),
    mood: Math.round(avgMood),
    digestion: Math.round(digestionScore),
    weight: weightScore
  }
}

export function calculateMonthlySummary(
  petId: string,
  year: number,
  month: number,
  dailyRecords: DailyRecord[],
  weightRecords: WeightRecord[],
  medicalRecords: MedicalHistory[],
  vaccineRecords: VaccineRecord[]
): MonthlySummary {
  const startOfMonth = dayjs(`${year}-${month}-01`)
  const endOfMonth = startOfMonth.endOf('month')

  const monthDailyRecords = dailyRecords.filter(r => dayjs(r.date).isBetween(startOfMonth, endOfMonth, 'day', '[]'))
  const monthWeightRecords = weightRecords.filter(r => dayjs(r.date).isBetween(startOfMonth, endOfMonth, 'day', '[]'))
  const monthMedicalRecords = medicalRecords.filter(r => dayjs(r.date).isBetween(startOfMonth, endOfMonth, 'day', '[]'))
  const monthVaccineRecords = vaccineRecords.filter(r => dayjs(r.date).isBetween(startOfMonth, endOfMonth, 'day', '[]'))

  const moodScores: Record<string, number> = {
    excellent: 5,
    good: 4,
    normal: 3,
    bad: 2,
    terrible: 1
  }

  const averageWeight = monthWeightRecords.length > 0
    ? monthWeightRecords.reduce((sum, r) => sum + r.weight, 0) / monthWeightRecords.length
    : 0

  const totalExerciseMinutes = monthDailyRecords.reduce((sum, r) => sum + r.exerciseMinutes, 0)
  const averageMood = monthDailyRecords.length > 0
    ? monthDailyRecords.reduce((sum, r) => sum + moodScores[r.mood], 0) / monthDailyRecords.length
    : 0
  const totalFoodAmount = monthDailyRecords.reduce((sum, r) => sum + r.foodAmount, 0)
  const totalWaterAmount = monthDailyRecords.reduce((sum, r) => sum + r.waterAmount, 0)

  const poops = monthDailyRecords.reduce(
    (acc, r) => {
      const isAbnormal = r.poopNote && r.poopNote.length > 0
      acc.normal += isAbnormal ? 0 : r.poopCount
      acc.abnormal += isAbnormal ? r.poopCount : 0
      return acc
    },
    { normal: 0, abnormal: 0 }
  )

  return {
    year,
    month,
    petId,
    averageWeight,
    totalExerciseMinutes,
    averageMood,
    totalFoodAmount,
    totalWaterAmount,
    poops,
    medicalRecords: monthMedicalRecords.length,
    vaccineRecords: monthVaccineRecords.length
  }
}

export function exportToJSON(
  pets: Pet[],
  weightRecords: WeightRecord[],
  temperatureRecords: TemperatureRecord[],
  vaccineRecords: VaccineRecord[],
  dewormingRecords: DewormingRecord[],
  medicalHistory: MedicalHistory[],
  allergyRecords: AllergyRecord[],
  dailyRecords: DailyRecord[],
  medications: Medication[],
  medicalReports: MedicalReport[]
): void {
  const data = {
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    pets,
    weightRecords,
    temperatureRecords,
    vaccineRecords,
    dewormingRecords,
    medicalHistory,
    allergyRecords,
    dailyRecords,
    medications,
    medicalReports
  }

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  saveAs(blob, `pet-health-backup-${formatDate(new Date(), 'YYYY-MM-DD')}.json`)
}

export function exportToCSV(records: any[], filename: string): void {
  const csv = Papa.unparse(records)
  const BOM = '\uFEFF'
  const blob = new Blob([BOM + csv], { type: 'text/csv;charset=utf-8' })
  saveAs(blob, `${filename}-${formatDate(new Date(), 'YYYY-MM-DD')}.csv`)
}

export function importFromJSON(file: File): Promise<any> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string)
        resolve(data)
      } catch (error) {
        reject(error)
      }
    }
    reader.onerror = reject
    reader.readAsText(file)
  })
}

export function readFileAsBlob(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(new Blob([reader.result as ArrayBuffer], { type: file.type }))
    reader.onerror = reject
    reader.readAsArrayBuffer(file)
  })
}

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

export function checkMedicationConflict(newMedication: string, existingMedications: string[]): boolean {
  const conflicts: Record<string, string[]> = {
    '阿司匹林': ['布洛芬', '萘普生'],
    '布洛芬': ['阿司匹林', '萘普生'],
    '萘普生': ['阿司匹林', '布洛芬']
  }

  return existingMedications.some(med => {
    const conflictList = conflicts[newMedication] || []
    return conflictList.includes(med)
  })
}
