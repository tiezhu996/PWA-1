<template>
  <div class="pet-profile-page">
    <el-card v-if="appStore.currentPet" class="basic-info-card">
      <template #header>
        <div class="card-header">
          <span>基础信息</span>
          <el-button type="primary" @click="showEditDialog = true">
            <el-icon><Edit /></el-icon>
            编辑
          </el-button>
        </div>
      </template>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="名称">
          {{ appStore.currentPet.name }}
        </el-descriptions-item>
        <el-descriptions-item label="物种">
          {{ speciesText }}
        </el-descriptions-item>
        <el-descriptions-item label="品种">
          {{ appStore.currentPet.breed }}
        </el-descriptions-item>
        <el-descriptions-item label="性别">
          {{ genderText }}
        </el-descriptions-item>
        <el-descriptions-item label="出生日期">
          {{ appStore.currentPet.birthDate }}
        </el-descriptions-item>
        <el-descriptions-item label="年龄">
          {{ ageText }}
        </el-descriptions-item>
        <el-descriptions-item label="当前体重">
          {{ currentWeight }} kg
        </el-descriptions-item>
        <el-descriptions-item label="是否绝育">
          {{ appStore.currentPet.sterilized ? '是' : '否' }}
        </el-descriptions-item>
        <el-descriptions-item label="芯片号" v-if="appStore.currentPet.microchip">
          {{ appStore.currentPet.microchip }}
        </el-descriptions-item>
      </el-descriptions>
    </el-card>

    <el-tabs v-model="activeTab" class="profile-tabs" style="margin-top: 24px;">
      <el-tab-pane label="体重曲线" name="weight">
        <div class="chart-container">
          <div class="chart-wrapper" ref="weightChartRef"></div>
        </div>
      </el-tab-pane>

      <el-tab-pane label="体温曲线" name="temperature">
        <div class="chart-container">
          <div class="chart-wrapper" ref="temperatureChartRef"></div>
        </div>
      </el-tab-pane>

      <el-tab-pane label="疫苗记录" name="vaccine">
        <el-table :data="appStore.currentPetVaccineRecords" style="width: 100%">
          <el-table-column prop="name" label="疫苗名称" />
          <el-table-column prop="date" label="接种日期" />
          <el-table-column prop="nextDate" label="下次接种" />
          <el-table-column label="状态">
            <template #default="{ row }">
              <el-tag :type="getVaccineTagType(row.status)">
                {{ getVaccineStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120">
            <template #default="{ row }">
              <el-button link type="danger" @click="deleteVaccine(row.id)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <el-button type="primary" style="margin-top: 16px;" @click="showVaccineDialog = true">
          添加疫苗记录
        </el-button>
      </el-tab-pane>

      <el-tab-pane label="驱虫记录" name="deworming">
        <el-table :data="appStore.currentPetDewormingRecords" style="width: 100%">
          <el-table-column prop="name" label="驱虫药名称" />
          <el-table-column label="类型">
            <template #default="{ row }">
              {{ getDewormingTypeText(row.type) }}
            </template>
          </el-table-column>
          <el-table-column prop="date" label="驱虫日期" />
          <el-table-column prop="nextDate" label="下次驱虫" />
          <el-table-column label="状态">
            <template #default="{ row }">
              <el-tag :type="getVaccineTagType(row.status)">
                {{ getVaccineStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120">
            <template #default="{ row }">
              <el-button link type="danger" @click="deleteDeworming(row.id)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <el-button type="primary" style="margin-top: 16px;" @click="showDewormingDialog = true">
          添加驱虫记录
        </el-button>
      </el-tab-pane>

      <el-tab-pane label="病史" name="medical">
        <el-table :data="appStore.currentPetMedicalHistory" style="width: 100%">
          <el-table-column prop="date" label="日期" />
          <el-table-column prop="diagnosis" label="诊断" />
          <el-table-column prop="symptoms" label="症状" />
          <el-table-column prop="treatment" label="治疗" />
          <el-table-column prop="veterinarian" label="兽医" />
          <el-table-column label="操作" width="120">
            <template #default="{ row }">
              <el-button link type="danger" @click="deleteMedicalHistory(row.id)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <el-button type="primary" style="margin-top: 16px;" @click="showMedicalDialog = true">
          添加病史记录
        </el-button>
      </el-tab-pane>

      <el-tab-pane label="过敏史" name="allergy">
        <el-table :data="appStore.currentPetAllergyRecords" style="width: 100%">
          <el-table-column prop="allergen" label="过敏原" />
          <el-table-column label="类型">
            <template #default="{ row }">
              {{ getAllergyTypeText(row.type) }}
            </template>
          </el-table-column>
          <el-table-column label="严重程度">
            <template #default="{ row }">
              <el-tag :type="getSeverityTagType(row.severity)">
                {{ getSeverityText(row.severity) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="symptoms" label="症状" />
          <el-table-column label="操作" width="120">
            <template #default="{ row }">
              <el-button link type="danger" @click="deleteAllergy(row.id)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <el-button type="primary" style="margin-top: 16px;" @click="showAllergyDialog = true">
          添加过敏记录
        </el-button>
      </el-tab-pane>
    </el-tabs>

    <el-dialog v-model="showEditDialog" title="编辑宠物信息" width="500px">
      <el-form :model="editForm" label-width="80px">
        <el-form-item label="名称">
          <el-input v-model="editForm.name" />
        </el-form-item>
        <el-form-item label="物种">
          <el-select v-model="editForm.species">
            <el-option label="狗" value="dog" />
            <el-option label="猫" value="cat" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="品种">
          <el-input v-model="editForm.breed" />
        </el-form-item>
        <el-form-item label="性别">
          <el-radio-group v-model="editForm.gender">
            <el-radio label="male">公</el-radio>
            <el-radio label="female">母</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="出生日期">
          <el-date-picker
            v-model="editForm.birthDate"
            type="date"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="是否绝育">
          <el-switch v-model="editForm.sterilized" />
        </el-form-item>
        <el-form-item label="芯片号">
          <el-input v-model="editForm.microchip" placeholder="选填" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showEditDialog = false">取消</el-button>
        <el-button type="primary" @click="savePet">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="showVaccineDialog" title="添加疫苗记录" width="500px">
      <el-form :model="vaccineForm" label-width="100px">
        <el-form-item label="疫苗名称">
          <el-input v-model="vaccineForm.name" placeholder="如：狂犬疫苗" />
        </el-form-item>
        <el-form-item label="接种日期">
          <el-date-picker v-model="vaccineForm.date" type="date" value-format="YYYY-MM-DD" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="下次接种">
          <el-date-picker v-model="vaccineForm.nextDate" type="date" value-format="YYYY-MM-DD" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="生产厂家">
          <el-input v-model="vaccineForm.manufacturer" placeholder="选填" />
        </el-form-item>
        <el-form-item label="批号">
          <el-input v-model="vaccineForm.lotNumber" placeholder="选填" />
        </el-form-item>
        <el-form-item label="兽医">
          <el-input v-model="vaccineForm.veterinarian" placeholder="选填" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="vaccineForm.note" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showVaccineDialog = false">取消</el-button>
        <el-button type="primary" @click="saveVaccine">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="showDewormingDialog" title="添加驱虫记录" width="500px">
      <el-form :model="dewormingForm" label-width="100px">
        <el-form-item label="驱虫药名称">
          <el-input v-model="dewormingForm.name" />
        </el-form-item>
        <el-form-item label="类型">
          <el-radio-group v-model="dewormingForm.type">
            <el-radio label="internal">体内</el-radio>
            <el-radio label="external">体外</el-radio>
            <el-radio label="both">体内外</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="驱虫日期">
          <el-date-picker v-model="dewormingForm.date" type="date" value-format="YYYY-MM-DD" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="下次驱虫">
          <el-date-picker v-model="dewormingForm.nextDate" type="date" value-format="YYYY-MM-DD" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="体重">
          <el-input-number v-model="dewormingForm.weight" :min="0" :step="0.1" suffix="kg" />
        </el-form-item>
        <el-form-item label="兽医">
          <el-input v-model="dewormingForm.veterinarian" placeholder="选填" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="dewormingForm.note" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showDewormingDialog = false">取消</el-button>
        <el-button type="primary" @click="saveDeworming">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="showMedicalDialog" title="添加病史记录" width="500px">
      <el-form :model="medicalForm" label-width="100px">
        <el-form-item label="日期">
          <el-date-picker v-model="medicalForm.date" type="date" value-format="YYYY-MM-DD" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="诊断">
          <el-input v-model="medicalForm.diagnosis" />
        </el-form-item>
        <el-form-item label="症状">
          <el-input v-model="medicalForm.symptoms" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="治疗">
          <el-input v-model="medicalForm.treatment" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="兽医">
          <el-input v-model="medicalForm.veterinarian" placeholder="选填" />
        </el-form-item>
        <el-form-item label="诊所">
          <el-input v-model="medicalForm.clinic" placeholder="选填" />
        </el-form-item>
        <el-form-item label="费用">
          <el-input-number v-model="medicalForm.cost" :min="0" :step="1" prefix="¥" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="medicalForm.note" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showMedicalDialog = false">取消</el-button>
        <el-button type="primary" @click="saveMedicalHistory">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="showAllergyDialog" title="添加过敏记录" width="500px">
      <el-form :model="allergyForm" label-width="100px">
        <el-form-item label="过敏原">
          <el-input v-model="allergyForm.allergen" />
        </el-form-item>
        <el-form-item label="类型">
          <el-select v-model="allergyForm.type" style="width: 100%;">
            <el-option label="食物" value="food" />
            <el-option label="环境" value="environment" />
            <el-option label="药物" value="medication" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="严重程度">
          <el-radio-group v-model="allergyForm.severity">
            <el-radio label="mild">轻微</el-radio>
            <el-radio label="moderate">中等</el-radio>
            <el-radio label="severe">严重</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="症状">
          <el-input v-model="allergyForm.symptoms" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="首次出现">
          <el-date-picker v-model="allergyForm.firstOccurrence" type="date" value-format="YYYY-MM-DD" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="allergyForm.note" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAllergyDialog = false">取消</el-button>
        <el-button type="primary" @click="saveAllergy">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted } from 'vue'
import * as echarts from 'echarts'
import { useAppStore } from '@/stores/app'
import { getAge, formatDate } from '@/utils'
import type { Pet, VaccineRecord, DewormingRecord, MedicalHistory, AllergyRecord } from '@/types'

const appStore = useAppStore()

const activeTab = ref('weight')
const showEditDialog = ref(false)
const showVaccineDialog = ref(false)
const showDewormingDialog = ref(false)
const showMedicalDialog = ref(false)
const showAllergyDialog = ref(false)
const weightChartRef = ref<HTMLElement>()
const temperatureChartRef = ref<HTMLElement>()
let weightChart: echarts.ECharts | null = null
let temperatureChart: echarts.ECharts | null = null

const editForm = ref<Partial<Pet>>({})

const vaccineForm = ref<Partial<VaccineRecord>>({
  name: '',
  date: formatDate(new Date()),
  status: 'completed'
})

const dewormingForm = ref<Partial<DewormingRecord>>({
  name: '',
  type: 'both',
  date: formatDate(new Date()),
  status: 'completed'
})

const medicalForm = ref<Partial<MedicalHistory>>({
  date: formatDate(new Date())
})

const allergyForm = ref<Partial<AllergyRecord>>({
  type: 'food',
  severity: 'mild'
})

const speciesText = computed(() => {
  const map: Record<string, string> = { dog: '狗', cat: '猫', other: '其他' }
  return appStore.currentPet ? map[appStore.currentPet.species] : ''
})

const genderText = computed(() => {
  return appStore.currentPet?.gender === 'male' ? '公' : '母'
})

const ageText = computed(() => {
  if (!appStore.currentPet?.birthDate) return ''
  const { years, months } = getAge(appStore.currentPet.birthDate)
  return `${years}岁${months}个月`
})

const currentWeight = computed(() => {
  if (appStore.currentPetWeightRecords.length > 0) {
    const sorted = [...appStore.currentPetWeightRecords].sort((a, b) => a.date.localeCompare(b.date))
    return sorted[sorted.length - 1].weight
  }
  return appStore.currentPet?.weight || 0
})

function getVaccineTagType(status: string): 'success' | 'warning' | 'danger' {
  const map: Record<string, 'success' | 'warning' | 'danger'> = {
    completed: 'success',
    upcoming: 'warning',
    expired: 'danger'
  }
  return map[status] || 'info'
}

function getVaccineStatusText(status: string): string {
  const map: Record<string, string> = {
    completed: '已完成',
    upcoming: '即将到期',
    expired: '已过期'
  }
  return map[status] || status
}

function getDewormingTypeText(type: string): string {
  const map: Record<string, string> = {
    internal: '体内',
    external: '体外',
    both: '体内外'
  }
  return map[type] || type
}

function getAllergyTypeText(type: string): string {
  const map: Record<string, string> = {
    food: '食物',
    environment: '环境',
    medication: '药物',
    other: '其他'
  }
  return map[type] || type
}

function getSeverityTagType(severity: string): 'success' | 'warning' | 'danger' {
  const map: Record<string, 'success' | 'warning' | 'danger'> = {
    mild: 'success',
    moderate: 'warning',
    severe: 'danger'
  }
  return map[severity] || 'info'
}

function getSeverityText(severity: string): string {
  const map: Record<string, string> = {
    mild: '轻微',
    moderate: '中等',
    severe: '严重'
  }
  return map[severity] || severity
}

function initWeightChart() {
  if (!weightChartRef.value) return

  if (weightChart) {
    weightChart.dispose()
  }

  weightChart = echarts.init(weightChartRef.value)

  const records = [...appStore.currentPetWeightRecords]
    .sort((a, b) => a.date.localeCompare(b.date))

  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'axis',
      formatter: '{b}<br/>体重: {c} kg'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: records.map(r => r.date),
      axisLabel: {
        rotate: 45
      }
    },
    yAxis: {
      type: 'value',
      name: '体重(kg)'
    },
    series: [
      {
        name: '体重',
        type: 'line',
        smooth: true,
        data: records.map(r => r.weight),
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.05)' }
          ])
        },
        lineStyle: {
          color: '#409eff',
          width: 2
        },
        itemStyle: {
          color: '#409eff'
        }
      }
    ]
  }

  weightChart.setOption(option)
}

function initTemperatureChart() {
  if (!temperatureChartRef.value) return

  if (temperatureChart) {
    temperatureChart.dispose()
  }

  temperatureChart = echarts.init(temperatureChartRef.value)

  const records = [...appStore.currentPetTemperatureRecords]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-50)

  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'axis',
      formatter: '{b}<br/>体温: {c} °C'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: records.map(r => `${r.date} ${r.time}`),
      axisLabel: {
        rotate: 45
      }
    },
    yAxis: {
      type: 'value',
      name: '体温(°C)',
      min: 35,
      max: 42
    },
    series: [
      {
        name: '体温',
        type: 'line',
        smooth: true,
        data: records.map(r => r.temperature),
        lineStyle: {
          color: '#67c23a',
          width: 2
        },
        itemStyle: {
          color: '#67c23a'
        }
      }
    ]
  }

  temperatureChart.setOption(option)
}

watch(
  () => appStore.currentPet,
  (pet) => {
    if (pet) {
      editForm.value = { ...pet }
    }
    nextTick(() => {
      initWeightChart()
      initTemperatureChart()
    })
  },
  { immediate: true, deep: true }
)

watch(
  () => [appStore.currentPetWeightRecords.length, appStore.currentPetTemperatureRecords.length],
  () => {
    nextTick(() => {
      if (activeTab.value === 'weight') initWeightChart()
      if (activeTab.value === 'temperature') initTemperatureChart()
    })
  }
)

watch(activeTab, (tab) => {
  nextTick(() => {
    if (tab === 'weight') initWeightChart()
    if (tab === 'temperature') initTemperatureChart()
  })
})

async function savePet() {
  if (!appStore.currentPet) return
  await appStore.updatePet(editForm.value as Pet)
  showEditDialog.value = false
  ElMessage.success('保存成功')
}

async function saveVaccine() {
  if (!appStore.currentPet || !vaccineForm.value.name) return

  await appStore.addVaccineRecord({
    petId: appStore.currentPet.id,
    ...vaccineForm.value
  } as VaccineRecord)

  showVaccineDialog.value = false
  vaccineForm.value = {
    name: '',
    date: formatDate(new Date()),
    status: 'completed'
  }
  ElMessage.success('保存成功')
}

async function saveDeworming() {
  if (!appStore.currentPet || !dewormingForm.value.name) return

  await appStore.addDewormingRecord({
    petId: appStore.currentPet.id,
    ...dewormingForm.value
  } as DewormingRecord)

  showDewormingDialog.value = false
  dewormingForm.value = {
    name: '',
    type: 'both',
    date: formatDate(new Date()),
    status: 'completed'
  }
  ElMessage.success('保存成功')
}

async function saveMedicalHistory() {
  if (!appStore.currentPet || !medicalForm.value.diagnosis) return

  await appStore.addMedicalHistory({
    petId: appStore.currentPet.id,
    ...medicalForm.value
  } as MedicalHistory)

  showMedicalDialog.value = false
  medicalForm.value = {
    date: formatDate(new Date())
  }
  ElMessage.success('保存成功')
}

async function saveAllergy() {
  if (!appStore.currentPet || !allergyForm.value.allergen) return

  await appStore.addAllergyRecord({
    petId: appStore.currentPet.id,
    ...allergyForm.value
  } as AllergyRecord)

  showAllergyDialog.value = false
  allergyForm.value = {
    type: 'food',
    severity: 'mild'
  }
  ElMessage.success('保存成功')
}

async function deleteVaccine(id: string) {
  await ElMessageBox.confirm('确定要删除这条疫苗记录吗？', '确认删除', {
    confirmButtonText: '删除',
    cancelButtonText: '取消',
    type: 'warning'
  })
  await appStore.deleteVaccineRecord(id)
  ElMessage.success('删除成功')
}

async function deleteDeworming(id: string) {
  await ElMessageBox.confirm('确定要删除这条驱虫记录吗？', '确认删除', {
    confirmButtonText: '删除',
    cancelButtonText: '取消',
    type: 'warning'
  })
  await appStore.deleteDewormingRecord(id)
  ElMessage.success('删除成功')
}

async function deleteMedicalHistory(id: string) {
  await ElMessageBox.confirm('确定要删除这条病史记录吗？', '确认删除', {
    confirmButtonText: '删除',
    cancelButtonText: '取消',
    type: 'warning'
  })
  await appStore.deleteMedicalHistory(id)
  ElMessage.success('删除成功')
}

async function deleteAllergy(id: string) {
  await ElMessageBox.confirm('确定要删除这条过敏记录吗？', '确认删除', {
    confirmButtonText: '删除',
    cancelButtonText: '取消',
    type: 'warning'
  })
  await appStore.deleteAllergyRecord(id)
  ElMessage.success('删除成功')
}

onMounted(() => {
  window.addEventListener('resize', () => {
    weightChart?.resize()
    temperatureChart?.resize()
  })
})
</script>

<style lang="scss" scoped>
.pet-profile-page {
  .basic-info-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
  }
}
</style>
