export interface Pet {
  id: string
  name: string
  species: 'dog' | 'cat' | 'other'
  breed: string
  gender: 'male' | 'female'
  birthDate: string
  weight: number
  avatar?: string
  microchip?: string
  sterilized?: boolean
  createdAt: string
  updatedAt: string
}

export interface WeightRecord {
  id: string
  petId: string
  weight: number
  date: string
  note?: string
  createdAt: string
}

export interface TemperatureRecord {
  id: string
  petId: string
  temperature: number
  date: string
  time: string
  note?: string
  createdAt: string
}

export interface VaccineRecord {
  id: string
  petId: string
  name: string
  date: string
  nextDate?: string
  status: 'completed' | 'upcoming' | 'expired'
  manufacturer?: string
  lotNumber?: string
  veterinarian?: string
  note?: string
  createdAt: string
  updatedAt: string
}

export interface DewormingRecord {
  id: string
  petId: string
  name: string
  type: 'internal' | 'external' | 'both'
  date: string
  nextDate?: string
  status: 'completed' | 'upcoming' | 'expired'
  weight?: number
  veterinarian?: string
  note?: string
  createdAt: string
  updatedAt: string
}

export interface MedicalHistory {
  id: string
  petId: string
  date: string
  diagnosis: string
  symptoms?: string
  treatment?: string
  veterinarian?: string
  clinic?: string
  cost?: number
  note?: string
  createdAt: string
}

export interface AllergyRecord {
  id: string
  petId: string
  allergen: string
  type: 'food' | 'environment' | 'medication' | 'other'
  severity: 'mild' | 'moderate' | 'severe'
  symptoms?: string
  firstOccurrence?: string
  note?: string
  createdAt: string
}

export interface DailyRecord {
  id: string
  petId: string
  date: string
  foodAmount: number
  foodType?: string
  waterAmount: number
  poopCount: number
  poopNote?: string
  urineCount: number
  urineNote?: string
  exerciseMinutes: number
  exerciseType?: string
  mood: 'excellent' | 'good' | 'normal' | 'bad' | 'terrible'
  moodNote?: string
  note?: string
  createdAt: string
}

export interface Medication {
  id: string
  petId: string
  name: string
  dosage: string
  frequency: string
  startDate: string
  endDate?: string
  timeSlots: string[]
  conflict?: string[]
  note?: string
  status: 'active' | 'completed' | 'paused'
  createdAt: string
  updatedAt: string
}

export interface MedicationLog {
  id: string
  medicationId: string
  date: string
  time: string
  status: 'taken' | 'skipped' | 'missed'
  note?: string
  createdAt: string
}

export interface MedicalReport {
  id: string
  petId: string
  title: string
  type: 'blood' | 'urine' | 'x-ray' | 'ultrasound' | 'other'
  date: string
  veterinarian?: string
  clinic?: string
  cost?: number
  file?: Blob
  fileName?: string
  mimeType?: string
  indicators: HealthIndicator[]
  conclusion?: string
  recommendation?: string
  createdAt: string
}

export interface HealthIndicator {
  name: string
  value: number
  unit: string
  referenceRange?: string
  status: 'normal' | 'high' | 'low'
}

export interface Notification {
  id: string
  petId: string
  type: 'vaccine' | 'deworming' | 'medication' | 'reminder'
  title: string
  message: string
  date: string
  isRead: boolean
  createdAt: string
}

export interface AppSettings {
  theme: 'light' | 'dark'
  language: 'zh-CN' | 'en'
  notificationEnabled: boolean
  notificationDaysBefore: number
  weightUnit: 'kg' | 'lb'
  temperatureUnit: 'celsius' | 'fahrenheit'
}

export interface HealthScore {
  overall: number
  diet: number
  exercise: number
  mood: number
  digestion: number
  weight: number
}

export interface MonthlySummary {
  year: number
  month: number
  petId: string
  averageWeight: number
  totalExerciseMinutes: number
  averageMood: number
  totalFoodAmount: number
  totalWaterAmount: number
  poops: { normal: number; abnormal: number }
  medicalRecords: number
  vaccineRecords: number
}
