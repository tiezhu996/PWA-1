<template>
  <div class="home-page">
    <el-row :gutter="24">
      <el-col :xs="24" :sm="12" :md="6" v-for="stat in statsCards" :key="stat.key">
        <div class="stats-card">
          <div class="stats-icon" :class="stat.color">
            <el-icon><component :is="stat.icon" /></el-icon>
          </div>
          <div class="stats-content">
            <div class="stats-value">{{ stat.value }}</div>
            <div class="stats-label">{{ stat.label }}</div>
          </div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="24" style="margin-top: 24px;">
      <el-col :span="24">
        <div class="page-container">
          <div class="section-header">
            <h3>快速操作</h3>
          </div>
          <div class="quick-actions">
            <div class="quick-action-btn" @click="navigateTo('/daily')">
              <div class="action-icon">
                <el-icon><Edit /></el-icon>
              </div>
              <span class="action-text">今日记录</span>
            </div>
            <div class="quick-action-btn" @click="showWeightDialog = true">
              <div class="action-icon">
                <el-icon><Scale /></el-icon>
              </div>
              <span class="action-text">记录体重</span>
            </div>
            <div class="quick-action-btn" @click="showTemperatureDialog = true">
              <div class="action-icon">
                <el-icon><ColdDrink /></el-icon>
              </div>
              <span class="action-text">记录体温</span>
            </div>
            <div class="quick-action-btn" @click="navigateTo('/vaccine')">
              <div class="action-icon">
                <el-icon><Calendar /></el-icon>
              </div>
              <span class="action-text">疫苗驱虫</span>
            </div>
            <div class="quick-action-btn" @click="navigateTo('/medication')">
              <div class="action-icon">
                <el-icon><MedicineBox /></el-icon>
              </div>
              <span class="action-text">用药管理</span>
            </div>
            <div class="quick-action-btn" @click="navigateTo('/dashboard')">
              <div class="action-icon">
                <el-icon><DataAnalysis /></el-icon>
              </div>
              <span class="action-text">数据分析</span>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="24" style="margin-top: 24px;">
      <el-col :xs="24" :lg="16">
        <div class="chart-container">
          <div class="chart-title">体重趋势</div>
          <div class="chart-wrapper" ref="weightChartRef"></div>
        </div>
      </el-col>
      <el-col :xs="24" :lg="8">
        <div class="monthly-summary">
          <div class="summary-title">本月健康综合评分</div>
          <div class="summary-score">{{ healthScore.overall }}</div>
          <div class="summary-label">满分 100 分</div>
          <el-progress
            :percentage="healthScore.overall"
            :color="scoreColor"
            :stroke-width="12"
            :show-text="false"
            style="margin-top: 16px;"
          />
          <div class="score-details" style="margin-top: 16px;">
            <div class="score-item">
              <span>饮食</span>
              <el-tag :type="getTagType(healthScore.diet)" effect="dark">
                {{ healthScore.diet }}分
              </el-tag>
            </div>
            <div class="score-item">
              <span>运动</span>
              <el-tag :type="getTagType(healthScore.exercise)" effect="dark">
                {{ healthScore.exercise }}分
              </el-tag>
            </div>
            <div class="score-item">
              <span>精神</span>
              <el-tag :type="getTagType(healthScore.mood)" effect="dark">
                {{ healthScore.mood }}分
              </el-tag>
            </div>
            <div class="score-item">
              <span>消化</span>
              <el-tag :type="getTagType(healthScore.digestion)" effect="dark">
                {{ healthScore.digestion }}分
              </el-tag>
            </div>
            <div class="score-item">
              <span>体重</span>
              <el-tag :type="getTagType(healthScore.weight)" effect="dark">
                {{ healthScore.weight }}分
              </el-tag>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="24" style="margin-top: 24px;">
      <el-col :span="24">
        <div class="page-container">
          <div class="section-header">
            <h3>即将到期提醒</h3>
          </div>
          <el-timeline v-if="upcomingItems.length > 0">
            <el-timeline-item
              v-for="item in upcomingItems"
              :key="item.id"
              :timestamp="item.date"
              :type="item.type === 'expired' ? 'danger' : item.type === 'upcoming' ? 'warning' : 'primary'"
            >
              <el-card>
                <h4>{{ item.title }}</h4>
                <p style="color: #909399; margin: 0;">{{ item.description }}</p>
              </el-card>
            </el-timeline-item>
          </el-timeline>
          <el-empty v-else description="暂无即将到期的提醒" />
        </div>
      </el-col>
    </el-row>

    <el-dialog v-model="showWeightDialog" title="记录体重" width="400px">
      <el-form :model="weightForm" label-width="80px">
        <el-form-item label="体重">
          <el-input-number v-model="weightForm.weight" :min="0" :step="0.1" size="large" suffix="kg" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="日期">
          <el-date-picker
            v-model="weightForm.date"
            type="date"
            placeholder="选择日期"
            value-format="YYYY-MM-DD"
            style="width: 100%;"
          />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="weightForm.note" type="textarea" :rows="2" placeholder="选填" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showWeightDialog = false">取消</el-button>
        <el-button type="primary" @click="saveWeight">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="showTemperatureDialog" title="记录体温" width="400px">
      <el-form :model="temperatureForm" label-width="80px">
        <el-form-item label="体温">
          <el-input-number v-model="temperatureForm.temperature" :min="35" :max="42" :step="0.1" size="large" suffix="°C" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="日期">
          <el-date-picker
            v-model="temperatureForm.date"
            type="date"
            placeholder="选择日期"
            value-format="YYYY-MM-DD"
            style="width: 100%;"
          />
        </el-form-item>
        <el-form-item label="时间">
          <el-time-select
            v-model="temperatureForm.time"
            :picker-options="{ start: '00:00', step: '00:15', end: '23:45' }"
            placeholder="选择时间"
            style="width: 100%;"
          />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="temperatureForm.note" type="textarea" :rows="2" placeholder="选填" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showTemperatureDialog = false">取消</el-button>
        <el-button type="primary" @click="saveTemperature">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { useAppStore } from '@/stores/app'
import { calculateHealthScore, formatDate } from '@/utils'
import type { WeightRecord, TemperatureRecord } from '@/types'

const router = useRouter()
const appStore = useAppStore()

const showWeightDialog = ref(false)
const showTemperatureDialog = ref(false)
const weightChartRef = ref<HTMLElement>()
let weightChart: echarts.ECharts | null = null

const weightForm = ref<Partial<WeightRecord>>({
  weight: 0,
  date: formatDate(new Date()),
  note: ''
})

const temperatureForm = ref<Partial<TemperatureRecord>>({
  temperature: 38.5,
  date: formatDate(new Date()),
  time: formatDate(new Date(), 'HH:mm'),
  note: ''
})

const latestWeight = computed(() => {
  const records = appStore.currentPetWeightRecords
  if (records.length === 0) return null
  const sorted = [...records].sort((a, b) => a.date.localeCompare(b.date))
  return sorted[sorted.length - 1].weight
})

const statsCards = computed(() => [
  {
    key: 'weight',
    icon: 'Scale',
    label: '当前体重',
    value: latestWeight.value !== null
      ? latestWeight.value + ' kg'
      : '--',
    color: 'blue'
  },
  {
    key: 'records',
    icon: 'Document',
    label: '本月记录',
    value: appStore.currentPetDailyRecords.filter(r => {
      const recordDate = new Date(r.date)
      const now = new Date()
      return recordDate.getMonth() === now.getMonth() && recordDate.getFullYear() === now.getFullYear()
    }).length + ' 天',
    color: 'green'
  },
  {
    key: 'vaccine',
    icon: 'Calendar',
    label: '疫苗待接种',
    value: appStore.currentPetVaccineRecords.filter(r => r.status === 'upcoming' || r.status === 'expired').length,
    color: 'orange'
  },
  {
    key: 'medication',
    icon: 'MedicineBox',
    label: '在用药物',
    value: appStore.currentPetMedications.filter(m => m.status === 'active').length,
    color: 'purple'
  }
])

const healthScore = computed(() => {
  return calculateHealthScore(appStore.currentPetDailyRecords, appStore.currentPetWeightRecords)
})

const scoreColor = computed(() => {
  if (healthScore.value.overall >= 80) return '#67c23a'
  if (healthScore.value.overall >= 60) return '#e6a23c'
  return '#f56c6c'
})

const upcomingItems = computed(() => {
  const items: Array<{ id: string; title: string; date: string; description: string; type: 'expired' | 'upcoming' | 'completed' }> = []

  appStore.currentPetVaccineRecords.forEach(r => {
    if (r.status !== 'completed' && r.nextDate) {
      items.push({
        id: `vaccine-${r.id}`,
        title: `${r.name} 疫苗`,
        date: r.nextDate,
        description: r.status === 'expired' ? '已过期，请尽快接种' : `距离到期还有 ${Math.max(0, new Date(r.nextDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24) | 0} 天`,
        type: r.status
      })
    }
  })

  appStore.currentPetDewormingRecords.forEach(r => {
    if (r.status !== 'completed' && r.nextDate) {
      items.push({
        id: `deworming-${r.id}`,
        title: `${r.name} 驱虫`,
        date: r.nextDate,
        description: r.status === 'expired' ? '已过期，请尽快驱虫' : `距离到期还有 ${Math.max(0, new Date(r.nextDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24) | 0} 天`,
        type: r.status
      })
    }
  })

  return items.sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5)
})

function navigateTo(path: string) {
  router.push(path)
}

function getTagType(score: number): 'success' | 'warning' | 'danger' {
  if (score >= 80) return 'success'
  if (score >= 60) return 'warning'
  return 'danger'
}

function initWeightChart() {
  if (!weightChartRef.value || !appStore.currentPet) return

  if (weightChart) {
    weightChart.dispose()
  }

  weightChart = echarts.init(weightChartRef.value)

  const records = [...appStore.currentPetWeightRecords]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-30)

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
      data: records.map(r => r.date.slice(5)),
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

async function saveWeight() {
  if (!appStore.currentPet || weightForm.value.weight <= 0) return

  await appStore.addWeightRecord({
    petId: appStore.currentPet.id,
    weight: weightForm.value.weight,
    date: weightForm.value.date || formatDate(new Date()),
    note: weightForm.value.note
  })

  showWeightDialog.value = false
  weightForm.value = {
    weight: 0,
    date: formatDate(new Date()),
    note: ''
  }

  ElMessage.success('体重记录已保存')
}

async function saveTemperature() {
  if (!appStore.currentPet) return

  await appStore.addTemperatureRecord({
    petId: appStore.currentPet.id,
    temperature: temperatureForm.value.temperature,
    date: temperatureForm.value.date || formatDate(new Date()),
    time: temperatureForm.value.time || formatDate(new Date(), 'HH:mm'),
    note: temperatureForm.value.note
  })

  showTemperatureDialog.value = false
  temperatureForm.value = {
    temperature: 38.5,
    date: formatDate(new Date()),
    time: formatDate(new Date(), 'HH:mm'),
    note: ''
  }

  ElMessage.success('体温记录已保存')
}

watch(
  () => [appStore.currentPetId, appStore.currentPetWeightRecords.length],
  () => {
    nextTick(() => {
      initWeightChart()
    })
  },
  { immediate: true }
)

onMounted(() => {
  nextTick(() => {
    initWeightChart()
  })

  window.addEventListener('resize', () => {
    weightChart?.resize()
  })
})
</script>

<style lang="scss" scoped>
.home-page {
  .section-header {
    margin-bottom: 20px;

    h3 {
      margin: 0;
      color: #303133;
      font-size: 16px;
    }
  }

  .stats-card {
    display: flex;
    align-items: center;
    gap: 16px;

    .stats-content {
      flex: 1;
    }
  }

  .monthly-summary {
    .score-details {
      display: flex;
      flex-direction: column;
      gap: 8px;

      .score-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 14px;
      }
    }
  }
}
</style>
