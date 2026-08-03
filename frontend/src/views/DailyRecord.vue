<template>
  <div class="daily-record-page">
    <el-card class="quick-input-card">
      <template #header>
        <div class="card-header">
          <span>今日记录 - {{ todayDate }}</span>
          <el-date-picker
            v-model="selectedDate"
            type="date"
            placeholder="选择日期"
            value-format="YYYY-MM-DD"
            @change="loadDateRecord"
          />
        </div>
      </template>

      <el-form :model="dailyForm" label-position="top">
        <el-row :gutter="24">
          <el-col :xs="24" :sm="12">
            <el-form-item label="饮食量 (g)">
              <el-input-number
                v-model="dailyForm.foodAmount"
                :min="0"
                :step="10"
                style="width: 100%;"
              />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="食物类型">
              <el-input v-model="dailyForm.foodType" placeholder="选填" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="24">
          <el-col :xs="24" :sm="12">
            <el-form-item label="饮水量 (ml)">
              <el-input-number
                v-model="dailyForm.waterAmount"
                :min="0"
                :step="10"
                style="width: 100%;"
              />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="运动时间 (分钟)">
              <el-input-number
                v-model="dailyForm.exerciseMinutes"
                :min="0"
                :step="5"
                style="width: 100%;"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="24">
          <el-col :xs="24" :sm="12">
            <el-form-item label="运动类型">
              <el-input v-model="dailyForm.exerciseType" placeholder="如：散步、奔跑" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="情绪状态">
              <el-radio-group v-model="dailyForm.mood">
                <el-radio-button label="excellent">极好</el-radio-button>
                <el-radio-button label="good">良好</el-radio-button>
                <el-radio-button label="normal">一般</el-radio-button>
                <el-radio-button label="bad">较差</el-radio-button>
                <el-radio-button label="terrible">很差</el-radio-button>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="24">
          <el-col :xs="24" :sm="8">
            <el-form-item label="排便次数">
              <el-input-number
                v-model="dailyForm.poopCount"
                :min="0"
                :step="1"
                style="width: 100%;"
              />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="8">
            <el-form-item label="排尿次数">
              <el-input-number
                v-model="dailyForm.urineCount"
                :min="0"
                :step="1"
                style="width: 100%;"
              />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="8">
            <el-form-item label="情绪备注">
              <el-input v-model="dailyForm.moodNote" placeholder="选填" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="排便备注">
          <el-input
            v-model="dailyForm.poopNote"
            type="textarea"
            :rows="2"
            placeholder="描述排便颜色、形状等"
          />
        </el-form-item>

        <el-form-item label="排尿备注">
          <el-input
            v-model="dailyForm.urineNote"
            type="textarea"
            :rows="2"
            placeholder="描述尿量、颜色等"
          />
        </el-form-item>

        <el-form-item label="其他备注">
          <el-input
            v-model="dailyForm.note"
            type="textarea"
            :rows="2"
            placeholder="其他需要记录的信息"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" size="large" @click="saveDailyRecord" :loading="saving">
            {{ existingRecord ? '更新记录' : '保存记录' }}
          </el-button>
          <el-button v-if="existingRecord" type="danger" size="large" @click="deleteRecord">
            删除记录
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card style="margin-top: 24px;">
      <template #header>
        <span>历史记录</span>
      </template>
      <el-table :data="sortedRecords" style="width: 100%">
        <el-table-column prop="date" label="日期" width="120" />
        <el-table-column label="饮食">
          <template #default="{ row }">
            {{ row.foodAmount }}g
          </template>
        </el-table-column>
        <el-table-column label="饮水">
          <template #default="{ row }">
            {{ row.waterAmount }}ml
          </template>
        </el-table-column>
        <el-table-column label="运动">
          <template #default="{ row }">
            {{ row.exerciseMinutes }}分钟
          </template>
        </el-table-column>
        <el-table-column label="情绪">
          <template #default="{ row }">
            <el-tag :type="getMoodTagType(row.mood)">
              {{ getMoodText(row.mood) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="排便">
          <template #default="{ row }">
            {{ row.poopCount }}次
          </template>
        </el-table-column>
        <el-table-column label="排尿">
          <template #default="{ row }">
            {{ row.urineCount }}次
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100">
          <template #default="{ row }">
            <el-button link type="primary" @click="selectDate(row.date)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useAppStore } from '@/stores/app'
import { formatDate } from '@/utils'
import type { DailyRecord } from '@/types'

const appStore = useAppStore()

const todayDate = formatDate(new Date())
const selectedDate = ref(todayDate)
const saving = ref(false)
const existingRecord = ref<DailyRecord | null>(null)

const dailyForm = ref<Partial<DailyRecord>>({
  date: todayDate,
  foodAmount: 0,
  foodType: '',
  waterAmount: 0,
  exerciseMinutes: 0,
  exerciseType: '',
  mood: 'normal',
  moodNote: '',
  poopCount: 0,
  poopNote: '',
  urineCount: 0,
  urineNote: '',
  note: ''
})

const sortedRecords = computed(() => {
  return [...appStore.currentPetDailyRecords].sort((a, b) => b.date.localeCompare(a.date))
})

function getMoodText(mood: string): string {
  const map: Record<string, string> = {
    excellent: '极好',
    good: '良好',
    normal: '一般',
    bad: '较差',
    terrible: '很差'
  }
  return map[mood] || mood
}

function getMoodTagType(mood: string): 'success' | 'primary' | 'warning' | 'danger' {
  const map: Record<string, 'success' | 'primary' | 'warning' | 'danger'> = {
    excellent: 'success',
    good: 'success',
    normal: 'primary',
    bad: 'warning',
    terrible: 'danger'
  }
  return map[mood] || 'info'
}

function loadDateRecord() {
  const record = appStore.currentPetDailyRecords.find(r => r.date === selectedDate.value)
  if (record) {
    existingRecord.value = record
    dailyForm.value = { ...record }
  } else {
    existingRecord.value = null
    dailyForm.value = {
      date: selectedDate.value,
      foodAmount: 0,
      foodType: '',
      waterAmount: 0,
      exerciseMinutes: 0,
      exerciseType: '',
      mood: 'normal',
      moodNote: '',
      poopCount: 0,
      poopNote: '',
      urineCount: 0,
      urineNote: '',
      note: ''
    }
  }
}

function selectDate(date: string) {
  selectedDate.value = date
  loadDateRecord()
}

async function saveDailyRecord() {
  if (!appStore.currentPet) return

  saving.value = true
  try {
    if (existingRecord.value) {
      await appStore.updateDailyRecord({
        ...existingRecord.value,
        ...dailyForm.value
      } as DailyRecord)
      ElMessage.success('记录已更新')
    } else {
      await appStore.addDailyRecord({
        petId: appStore.currentPet.id,
        date: selectedDate.value,
        ...dailyForm.value
      } as DailyRecord)
      ElMessage.success('记录已保存')
    }
    loadDateRecord()
  } finally {
    saving.value = false
  }
}

async function deleteRecord() {
  if (!existingRecord.value) return

  await ElMessageBox.confirm('确定要删除这条记录吗？', '确认删除', {
    confirmButtonText: '删除',
    cancelButtonText: '取消',
    type: 'warning'
  })

  await appStore.deleteDailyRecord(existingRecord.value.id)
  ElMessage.success('记录已删除')
  loadDateRecord()
}

watch(
  () => appStore.currentPetId,
  () => {
    loadDateRecord()
  }
)

onMounted(() => {
  loadDateRecord()
})
</script>

<style lang="scss" scoped>
.daily-record-page {
  .quick-input-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
  }
}
</style>
