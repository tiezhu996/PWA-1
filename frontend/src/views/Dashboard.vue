<template>
  <div class="dashboard-page">
    <el-row :gutter="24">
      <el-col :span="24">
        <div class="chart-container">
          <div class="chart-title">体重趋势（含品种标准带）</div>
          <div class="chart-wrapper" ref="weightChartRef"></div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="24" style="margin-top: 24px;">
      <el-col :xs="24" :lg="12">
        <div class="chart-container">
          <div class="chart-title">饮食/饮水量双轴折线</div>
          <div class="chart-wrapper" ref="foodWaterChartRef"></div>
        </div>
      </el-col>
      <el-col :xs="24" :lg="12">
        <div class="chart-container">
          <div class="chart-title">30 天活动量热力图</div>
          <div class="chart-wrapper" ref="heatmapChartRef"></div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="24" style="margin-top: 24px;">
      <el-col :xs="24" :lg="8">
        <div class="chart-container">
          <div class="chart-title">健康综合评分雷达图</div>
          <div class="chart-wrapper" ref="radarChartRef"></div>
        </div>
      </el-col>
      <el-col :xs="24" :lg="16">
        <div class="chart-container">
          <div class="chart-title">疫苗/驱虫到期甘特图</div>
          <div class="chart-wrapper" ref="ganttChartRef"></div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="24" style="margin-top: 24px;">
      <el-col :span="24">
        <el-card>
          <template #header>
            <span>月度健康卡片摘要</span>
          </template>
          <el-row :gutter="24">
            <el-col :xs="12" :sm="8" v-for="summary in monthlySummaries" :key="`${summary.year}-${summary.month}`">
              <div class="monthly-card">
                <div class="month-title">{{ summary.year }}年{{ summary.month }}月</div>
                <div class="month-stats">
                  <div class="stat-item">
                    <span class="label">平均体重</span>
                    <span class="value">{{ summary.averageWeight.toFixed(1) }}kg</span>
                  </div>
                  <div class="stat-item">
                    <span class="label">总运动时间</span>
                    <span class="value">{{ summary.totalExerciseMinutes }}分钟</span>
                  </div>
                  <div class="stat-item">
                    <span class="label">平均情绪</span>
                    <span class="value">{{ getMoodEmoji(summary.averageMood) }}</span>
                  </div>
                  <div class="stat-item">
                    <span class="label">医疗记录</span>
                    <span class="value">{{ summary.medicalRecords }}</span>
                  </div>
                </div>
              </div>
            </el-col>
          </el-row>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import * as echarts from 'echarts'
import { useAppStore } from '@/stores/app'
import { calculateHealthScore, calculateMonthlySummary } from '@/utils'
import dayjs from 'dayjs'

const appStore = useAppStore()

const weightChartRef = ref<HTMLElement>()
const foodWaterChartRef = ref<HTMLElement>()
const heatmapChartRef = ref<HTMLElement>()
const radarChartRef = ref<HTMLElement>()
const ganttChartRef = ref<HTMLElement>()

let weightChart: echarts.ECharts | null = null
let foodWaterChart: echarts.ECharts | null = null
let heatmapChart: echarts.ECharts | null = null
let radarChart: echarts.ECharts | null = null
let ganttChart: echarts.ECharts | null = null

const monthlySummaries = computed(() => {
  const summaries = []
  const now = new Date()

  for (let i = 5; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const summary = calculateMonthlySummary(
      appStore.currentPet?.id || '',
      date.getFullYear(),
      date.getMonth() + 1,
      appStore.currentPetDailyRecords,
      appStore.currentPetWeightRecords,
      appStore.currentPetMedicalHistory,
      appStore.currentPetVaccineRecords
    )
    summaries.push(summary)
  }

  return summaries
})

function getMoodEmoji(score: number): string {
  if (score >= 4.5) return '😄'
  if (score >= 3.5) return '🙂'
  if (score >= 2.5) return '😐'
  if (score >= 1.5) return '😟'
  return '😢'
}

function initWeightChart() {
  if (!weightChartRef.value) return

  if (weightChart) {
    weightChart.dispose()
  }

  weightChart = echarts.init(weightChartRef.value)

  const records = [...appStore.currentPetWeightRecords]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-90)

  const avgWeight = records.length > 0
    ? records.reduce((sum, r) => sum + r.weight, 0) / records.length
    : 0

  const standardMin = avgWeight * 0.9
  const standardMax = avgWeight * 1.1

  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['体重', '标准范围']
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
        lineStyle: {
          color: '#409eff',
          width: 3
        },
        itemStyle: {
          color: '#409eff'
        }
      },
      {
        name: '标准范围',
        type: 'line',
        data: records.map(() => standardMax),
        lineStyle: {
          type: 'dashed',
          color: '#67c23a'
        },
        itemStyle: {
          opacity: 0
        },
        areaStyle: {
          color: 'rgba(103, 194, 58, 0.1)'
        }
      },
      {
        name: '',
        type: 'line',
        data: records.map(() => standardMin),
        lineStyle: {
          type: 'dashed',
          color: '#67c23a'
        },
        itemStyle: {
          opacity: 0
        },
        showSymbol: false,
        legendHoverLink: false,
        tooltip: {
          show: false
        }
      }
    ]
  }

  weightChart.setOption(option)
}

function initFoodWaterChart() {
  if (!foodWaterChartRef.value) return

  if (foodWaterChart) {
    foodWaterChart.dispose()
  }

  foodWaterChart = echarts.init(foodWaterChartRef.value)

  const last30Days = [...appStore.currentPetDailyRecords]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-30)

  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['饮食量', '饮水量']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: last30Days.map(r => r.date.slice(5)),
      axisLabel: {
        rotate: 45
      }
    },
    yAxis: [
      {
        type: 'value',
        name: '饮食量(g)',
        position: 'left',
        axisLine: {
          lineStyle: {
            color: '#e6a23c'
          }
        }
      },
      {
        type: 'value',
        name: '饮水量(ml)',
        position: 'right',
        axisLine: {
          lineStyle: {
            color: '#409eff'
          }
        }
      }
    ],
    series: [
      {
        name: '饮食量',
        type: 'line',
        smooth: true,
        data: last30Days.map(r => r.foodAmount),
        yAxisIndex: 0,
        lineStyle: {
          color: '#e6a23c',
          width: 2
        },
        itemStyle: {
          color: '#e6a23c'
        },
        areaStyle: {
          color: 'rgba(230, 162, 60, 0.1)'
        }
      },
      {
        name: '饮水量',
        type: 'line',
        smooth: true,
        data: last30Days.map(r => r.waterAmount),
        yAxisIndex: 1,
        lineStyle: {
          color: '#409eff',
          width: 2
        },
        itemStyle: {
          color: '#409eff'
        },
        areaStyle: {
          color: 'rgba(64, 158, 255, 0.1)'
        }
      }
    ]
  }

  foodWaterChart.setOption(option)
}

function initHeatmapChart() {
  if (!heatmapChartRef.value) return

  if (heatmapChart) {
    heatmapChart.dispose()
  }

  heatmapChart = echarts.init(heatmapChartRef.value)

  const today = dayjs()
  const data = []

  for (let i = 29; i >= 0; i--) {
    const date = today.subtract(i, 'day')
    const record = appStore.currentPetDailyRecords.find(r => r.date === date.format('YYYY-MM-DD'))
    const exerciseMinutes = record?.exerciseMinutes || 0
    data.push([date.format('MM-DD'), Math.min(exerciseMinutes, 120)])
  }

  const option: echarts.EChartsOption = {
    tooltip: {
      formatter: '{b}: {c} 分钟'
    },
    grid: {
      left: '10%',
      right: '10%',
      top: '10%',
      bottom: '20%'
    },
    xAxis: {
      type: 'category',
      data: data.map(d => d[0]),
      axisLabel: {
        rotate: 45,
        fontSize: 10
      }
    },
    yAxis: {
      type: 'category',
      data: ['运动'],
      axisLabel: {
        show: false
      }
    },
    visualMap: {
      min: 0,
      max: 120,
      calculable: true,
      orient: 'horizontal',
      left: 'center',
      bottom: '5%',
      inRange: {
        color: ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39']
      }
    },
    series: [
      {
        type: 'heatmap',
        data: data.map(d => [d[0], '运动', d[1]]),
        label: {
          show: false
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }

  heatmapChart.setOption(option)
}

function initRadarChart() {
  if (!radarChartRef.value) return

  if (radarChart) {
    radarChart.dispose()
  }

  radarChart = echarts.init(radarChartRef.value)

  const healthScore = calculateHealthScore(
    appStore.currentPetDailyRecords,
    appStore.currentPetWeightRecords
  )

  const option: echarts.EChartsOption = {
    tooltip: {},
    radar: {
      indicator: [
        { name: '饮食', max: 100 },
        { name: '运动', max: 100 },
        { name: '精神', max: 100 },
        { name: '消化', max: 100 },
        { name: '体重', max: 100 }
      ],
      shape: 'polygon',
      splitNumber: 4,
      axisName: {
        color: '#333'
      },
      splitLine: {
        lineStyle: {
          color: 'rgba(0, 0, 0, 0.1)'
        }
      },
      splitArea: {
        show: true,
        areaStyle: {
          color: ['rgba(64, 158, 255, 0.05)', 'rgba(64, 158, 255, 0.1)']
        }
      }
    },
    series: [
      {
        type: 'radar',
        data: [
          {
            value: [
              healthScore.diet,
              healthScore.exercise,
              healthScore.mood,
              healthScore.digestion,
              healthScore.weight
            ],
            name: '健康评分',
            areaStyle: {
              color: 'rgba(64, 158, 255, 0.3)'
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
    ]
  }

  radarChart.setOption(option)
}

function initGanttChart() {
  if (!ganttChartRef.value) return

  if (ganttChart) {
    ganttChart.dispose()
  }

  ganttChart = echarts.init(ganttChartRef.value)

  const categories: string[] = []
  const seriesData: any[] = []

  appStore.currentPetVaccineRecords.forEach(r => {
    if (r.nextDate) {
      const name = `疫苗: ${r.name}`
      categories.push(name)
      seriesData.push({
        name,
        value: [
          categories.length - 1,
          r.date,
          r.nextDate
        ],
        itemStyle: {
          color: r.status === 'expired' ? '#f56c6c' : r.status === 'upcoming' ? '#e6a23c' : '#67c23a'
        }
      })
    }
  })

  appStore.currentPetDewormingRecords.forEach(r => {
    if (r.nextDate) {
      const name = `驱虫: ${r.name}`
      categories.push(name)
      seriesData.push({
        name,
        value: [
          categories.length - 1,
          r.date,
          r.nextDate
        ],
        itemStyle: {
          color: r.status === 'expired' ? '#f56c6c' : r.status === 'upcoming' ? '#e6a23c' : '#67c23a'
        }
      })
    }
  })

  const option: echarts.EChartsOption = {
    tooltip: {
      formatter: (params: any) => {
        return `${params.name}<br/>开始: ${params.value[1]}<br/>到期: ${params.value[2]}`
      }
    },
    grid: {
      left: '20%',
      right: '10%',
      top: '10%',
      bottom: '10%'
    },
    xAxis: {
      type: 'time',
      axisLabel: {
        formatter: '{MM}-{dd}'
      }
    },
    yAxis: {
      type: 'category',
      data: categories,
      axisLabel: {
        fontSize: 12
      }
    },
    series: [
      {
        type: 'custom',
        renderItem: (params, api) => {
          const categoryIndex = api.value(0)
          const start = api.coord([api.value(1), categoryIndex])
          const end = api.coord([api.value(2), categoryIndex])
          const height = api.size([0, 1])[1] * 0.6

          return {
            type: 'rect',
            shape: {
              x: start[0],
              y: start[1] - height / 2,
              width: end[0] - start[0],
              height: height
            },
            style: api.style()
          }
        },
        encode: {
          x: [1, 2],
          y: 0
        },
        data: seriesData
      }
    ]
  }

  ganttChart.setOption(option)
}

function initAllCharts() {
  nextTick(() => {
    initWeightChart()
    initFoodWaterChart()
    initHeatmapChart()
    initRadarChart()
    initGanttChart()
  })
}

watch(
  () => [
    appStore.currentPetId,
    appStore.currentPetWeightRecords.length,
    appStore.currentPetDailyRecords.length,
    appStore.currentPetVaccineRecords.length,
    appStore.currentPetDewormingRecords.length
  ],
  () => {
    initAllCharts()
  },
  { immediate: true }
)

onMounted(() => {
  initAllCharts()

  window.addEventListener('resize', () => {
    weightChart?.resize()
    foodWaterChart?.resize()
    heatmapChart?.resize()
    radarChart?.resize()
    ganttChart?.resize()
  })
})
</script>

<style lang="scss" scoped>
.dashboard-page {
  .monthly-card {
    background: linear-gradient(135deg, #f5f7fa 0%, #e4e8eb 100%);
    border-radius: 12px;
    padding: 20px;
    margin-bottom: 16px;

    .month-title {
      font-size: 16px;
      font-weight: bold;
      color: #303133;
      margin-bottom: 12px;
    }

    .month-stats {
      display: flex;
      flex-direction: column;
      gap: 8px;

      .stat-item {
        display: flex;
        justify-content: space-between;
        font-size: 13px;

        .label {
          color: #909399;
        }

        .value {
          color: #303133;
          font-weight: 500;
        }
      }
    }
  }
}
</style>
