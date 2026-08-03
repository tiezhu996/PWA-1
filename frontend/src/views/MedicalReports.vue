<template>
  <div class="reports-page">
    <el-row :gutter="24">
      <el-col :span="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>体检报告归档</span>
              <el-button type="primary" @click="showReportDialog = true">
                <el-icon><Plus /></el-icon>
                添加报告
              </el-button>
            </div>
          </template>

          <el-empty v-if="appStore.currentPetMedicalReports.length === 0" description="暂无体检报告" />

          <el-table v-else :data="appStore.currentPetMedicalReports" style="width: 100%">
            <el-table-column prop="title" label="报告标题" />
            <el-table-column label="类型">
              <template #default="{ row }">
                {{ getReportTypeText(row.type) }}
              </template>
            </el-table-column>
            <el-table-column prop="date" label="检查日期" />
            <el-table-column prop="veterinarian" label="兽医" />
            <el-table-column prop="clinic" label="诊所" />
            <el-table-column label="指标数量">
              <template #default="{ row }">
                {{ row.indicators?.length || 0 }} 项
              </template>
            </el-table-column>
            <el-table-column label="操作" width="200">
              <template #default="{ row }">
                <el-button link type="primary" @click="viewReport(row)">查看</el-button>
                <el-button link type="warning" @click="downloadFile(row)" v-if="row.file">下载</el-button>
                <el-button link type="danger" @click="deleteReport(row.id)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="24" style="margin-top: 24px;">
      <el-col :span="24">
        <el-card>
          <template #header>
            <span>关键指标趋势</span>
          </template>
          <div class="chart-wrapper" ref="trendChartRef"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-dialog
      v-model="showReportDialog"
      :title="editingReport ? '编辑报告' : '添加报告'"
      width="700px"
    >
      <el-form :model="reportForm" label-width="100px">
        <el-form-item label="报告标题">
          <el-input v-model="reportForm.title" placeholder="如：年度体检报告" />
        </el-form-item>
        <el-form-item label="报告类型">
          <el-select v-model="reportForm.type" style="width: 100%;">
            <el-option label="血常规" value="blood" />
            <el-option label="尿常规" value="urine" />
            <el-option label="X光" value="x-ray" />
            <el-option label="B超" value="ultrasound" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="检查日期">
          <el-date-picker
            v-model="reportForm.date"
            type="date"
            value-format="YYYY-MM-DD"
            style="width: 100%;"
          />
        </el-form-item>
        <el-form-item label="上传文件">
          <el-upload
            :auto-upload="false"
            :on-change="handleFileChange"
            :limit="1"
            accept=".pdf,.jpg,.jpeg,.png"
          >
            <el-button type="primary">选择文件</el-button>
            <template #tip>
              <div class="el-upload__tip">
                支持 PDF、JPG、PNG 格式，文件将保存在本地 IndexedDB 中
              </div>
            </template>
          </el-upload>
          <div v-if="reportForm.fileName" style="margin-top: 8px;">
            <el-tag>{{ reportForm.fileName }}</el-tag>
          </div>
        </el-form-item>
        <el-form-item label="兽医">
          <el-input v-model="reportForm.veterinarian" placeholder="选填" />
        </el-form-item>
        <el-form-item label="诊所">
          <el-input v-model="reportForm.clinic" placeholder="选填" />
        </el-form-item>
        <el-form-item label="费用">
          <el-input-number v-model="reportForm.cost" :min="0" :step="1" prefix="¥" />
        </el-form-item>

        <el-divider>关键指标（可手动录入）</el-divider>

        <el-form-item label="健康指标">
          <div class="indicators-list">
            <div
              v-for="(indicator, index) in reportForm.indicators"
              :key="index"
              class="indicator-item"
            >
              <el-input v-model="indicator.name" placeholder="指标名称" style="width: 120px;" />
              <el-input-number
                v-model="indicator.value"
                :min="0"
                :step="0.1"
                style="width: 100px;"
              />
              <el-input v-model="indicator.unit" placeholder="单位" style="width: 80px;" />
              <el-input v-model="indicator.referenceRange" placeholder="参考范围" style="width: 100px;" />
              <el-select v-model="indicator.status" style="width: 100px;">
                <el-option label="正常" value="normal" />
                <el-option label="偏高" value="high" />
                <el-option label="偏低" value="low" />
              </el-select>
              <el-button link type="danger" @click="removeIndicator(index)">
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
            <el-button type="primary" link @click="addIndicator">
              <el-icon><Plus /></el-icon>
              添加指标
            </el-button>
          </div>
        </el-form-item>

        <el-form-item label="诊断结论">
          <el-input v-model="reportForm.conclusion" type="textarea" :rows="2" />
        </el-form-item>

        <el-form-item label="建议">
          <el-input v-model="reportForm.recommendation" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="cancelReportEdit">取消</el-button>
        <el-button type="primary" @click="saveReport">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="showReportDetail" title="报告详情" width="600px">
      <div v-if="selectedReport">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="标题">{{ selectedReport.title }}</el-descriptions-item>
          <el-descriptions-item label="类型">{{ getReportTypeText(selectedReport.type) }}</el-descriptions-item>
          <el-descriptions-item label="日期">{{ selectedReport.date }}</el-descriptions-item>
          <el-descriptions-item label="兽医">{{ selectedReport.veterinarian || '-' }}</el-descriptions-item>
          <el-descriptions-item label="诊所">{{ selectedReport.clinic || '-' }}</el-descriptions-item>
          <el-descriptions-item label="费用">{{ selectedReport.cost ? `¥${selectedReport.cost}` : '-' }}</el-descriptions-item>
        </el-descriptions>

        <el-divider>关键指标</el-divider>
        <el-empty v-if="!selectedReport.indicators || selectedReport.indicators.length === 0" description="暂无指标数据" />
        <el-table v-else :data="selectedReport.indicators" style="width: 100%;">
          <el-table-column prop="name" label="指标名称" />
          <el-table-column label="数值">
            <template #default="{ row }">
              {{ row.value }} {{ row.unit }}
            </template>
          </el-table-column>
          <el-table-column prop="referenceRange" label="参考范围" />
          <el-table-column label="状态">
            <template #default="{ row }">
              <el-tag :type="row.status === 'normal' ? 'success' : row.status === 'high' ? 'danger' : 'warning'">
                {{ row.status === 'normal' ? '正常' : row.status === 'high' ? '偏高' : '偏低' }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>

        <el-divider v-if="selectedReport.conclusion">诊断结论</el-divider>
        <p v-if="selectedReport.conclusion">{{ selectedReport.conclusion }}</p>

        <el-divider v-if="selectedReport.recommendation">建议</el-divider>
        <p v-if="selectedReport.recommendation">{{ selectedReport.recommendation }}</p>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import * as echarts from 'echarts'
import { useAppStore } from '@/stores/app'
import { formatDate } from '@/utils'
import type { MedicalReport, HealthIndicator } from '@/types'
import { saveAs } from 'file-saver'

const appStore = useAppStore()

const showReportDialog = ref(false)
const showReportDetail = ref(false)
const selectedReport = ref<MedicalReport | null>(null)
const editingReport = ref<MedicalReport | null>(null)
const trendChartRef = ref<HTMLElement>()
let trendChart: echarts.ECharts | null = null

const reportForm = ref<Partial<MedicalReport>>({
  title: '',
  type: 'blood',
  date: formatDate(new Date()),
  indicators: []
})

function getReportTypeText(type: string): string {
  const map: Record<string, string> = {
    blood: '血常规',
    urine: '尿常规',
    'x-ray': 'X光',
    ultrasound: 'B超',
    other: '其他'
  }
  return map[type] || type
}

function handleFileChange(file: any) {
  reportForm.value.file = file.raw
  reportForm.value.fileName = file.name
  reportForm.value.mimeType = file.raw.type
}

function addIndicator() {
  if (!reportForm.value.indicators) {
    reportForm.value.indicators = []
  }
  reportForm.value.indicators.push({
    name: '',
    value: 0,
    unit: '',
    referenceRange: '',
    status: 'normal'
  } as HealthIndicator)
}

function removeIndicator(index: number) {
  reportForm.value.indicators?.splice(index, 1)
}

function viewReport(report: MedicalReport) {
  selectedReport.value = report
  showReportDetail.value = true
}

async function downloadFile(report: MedicalReport) {
  if (!report.file) return

  const blob = report.file
  saveAs(blob, report.fileName || 'report.pdf')
}

function cancelReportEdit() {
  showReportDialog.value = false
  editingReport.value = null
  resetReportForm()
}

function resetReportForm() {
  reportForm.value = {
    title: '',
    type: 'blood',
    date: formatDate(new Date()),
    indicators: []
  }
}

async function saveReport() {
  if (!appStore.currentPet || !reportForm.value.title) return

  if (editingReport.value) {
    ElMessage.info('编辑功能待完善')
  } else {
    await appStore.addMedicalReport({
      petId: appStore.currentPet.id,
      ...reportForm.value
    } as MedicalReport)
    ElMessage.success('报告已保存')
  }

  showReportDialog.value = false
  editingReport.value = null
  resetReportForm()
}

async function deleteReport(id: string) {
  await ElMessageBox.confirm('确定要删除这份报告吗？', '确认删除', {
    confirmButtonText: '删除',
    cancelButtonText: '取消',
    type: 'warning'
  })
  await appStore.deleteMedicalReport(id)
  ElMessage.success('删除成功')
}

function initTrendChart() {
  if (!trendChartRef.value) return

  if (trendChart) {
    trendChart.dispose()
  }

  trendChart = echarts.init(trendChartRef.value)

  const allIndicators = new Set<string>()
  const indicatorData: Record<string, any[]> = {}

  appStore.currentPetMedicalReports.forEach(report => {
    if (report.indicators) {
      report.indicators.forEach(ind => {
        allIndicators.add(ind.name)
        if (!indicatorData[ind.name]) {
          indicatorData[ind.name] = []
        }
        indicatorData[ind.name].push({
          date: report.date,
          value: ind.value
        })
      })
    }
  })

  const sortedReports = [...appStore.currentPetMedicalReports].sort((a, b) => a.date.localeCompare(b.date))
  const dates = sortedReports.map(r => r.date)

  const series = Array.from(allIndicators).map(name => {
    const data = dates.map(date => {
      const point = indicatorData[name]?.find(d => d.date === date)
      return point ? point.value : null
    })
    return {
      name,
      type: 'line' as const,
      smooth: true,
      connectNulls: false,
      data
    }
  })

  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: Array.from(allIndicators)
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: dates,
      boundaryGap: false
    },
    yAxis: {
      type: 'value'
    },
    series: series.length > 0 ? series : []
  }

  trendChart.setOption(option)
}

watch(
  () => appStore.currentPetMedicalReports.length,
  () => {
    nextTick(() => {
      initTrendChart()
    })
  },
  { immediate: true }
)
</script>

<style lang="scss" scoped>
.reports-page {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .indicators-list {
    width: 100%;

    .indicator-item {
      display: flex;
      gap: 8px;
      align-items: center;
      margin-bottom: 8px;
    }
  }

  .chart-wrapper {
    height: 400px;
  }
}
</style>
