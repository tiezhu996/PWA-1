<template>
  <div class="data-management-page">
    <el-row :gutter="24">
      <el-col :xs="24" :lg="12">
        <el-card>
          <template #header>
            <span>数据导出</span>
          </template>
          <div class="action-list">
            <div class="action-item">
              <div class="action-info">
                <el-icon :size="24" color="#409eff"><Download /></el-icon>
                <div>
                  <h4>JSON 完整备份</h4>
                  <p>导出所有数据，包括宠物信息、记录、报告等</p>
                </div>
              </div>
              <el-button type="primary" @click="exportJSON">导出</el-button>
            </div>

            <div class="action-item">
              <div class="action-info">
                <el-icon :size="24" color="#67c23a"><Document /></el-icon>
                <div>
                  <h4>CSV 导出体重数据</h4>
                  <p>导出所有体重记录为 CSV 格式，可在 Excel 中打开</p>
                </div>
              </div>
              <el-button type="success" @click="exportWeightCSV">导出</el-button>
            </div>

            <div class="action-item">
              <div class="action-info">
                <el-icon :size="24" color="#e6a23c"><Calendar /></el-icon>
                <div>
                  <h4>CSV 导出每日记录</h4>
                  <p>导出所有每日健康记录为 CSV 格式</p>
                </div>
              </div>
              <el-button type="warning" @click="exportDailyCSV">导出</el-button>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :lg="12">
        <el-card>
          <template #header>
            <span>数据导入</span>
          </template>
          <div class="action-list">
            <div class="action-item">
              <div class="action-info">
                <el-icon :size="24" color="#f56c6c"><Upload /></el-icon>
                <div>
                  <h4>JSON 备份恢复</h4>
                  <p>从之前导出的 JSON 文件恢复数据</p>
                </div>
              </div>
              <el-upload
                :auto-upload="false"
                :on-change="handleImportFile"
                :show-file-list="false"
                accept=".json"
              >
                <el-button type="danger">选择文件</el-button>
              </el-upload>
            </div>
          </div>

          <el-alert
            title="警告"
            type="warning"
            :closable="false"
            style="margin-top: 16px;"
          >
            导入数据会覆盖现有数据，请谨慎操作！建议先导出备份。
          </el-alert>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="24" style="margin-top: 24px;">
      <el-col :span="24">
        <el-card>
          <template #header>
            <span>数据统计</span>
          </template>
          <el-row :gutter="24">
            <el-col :xs="12" :sm="8" :md="6">
              <div class="stat-card">
                <div class="stat-value">{{ appStore.pets.length }}</div>
                <div class="stat-label">宠物数量</div>
              </div>
            </el-col>
            <el-col :xs="12" :sm="8" :md="6">
              <div class="stat-card">
                <div class="stat-value">{{ appStore.weightRecords.length }}</div>
                <div class="stat-label">体重记录</div>
              </div>
            </el-col>
            <el-col :xs="12" :sm="8" :md="6">
              <div class="stat-card">
                <div class="stat-value">{{ appStore.dailyRecords.length }}</div>
                <div class="stat-label">每日记录</div>
              </div>
            </el-col>
            <el-col :xs="12" :sm="8" :md="6">
              <div class="stat-card">
                <div class="stat-value">{{ appStore.vaccineRecords.length }}</div>
                <div class="stat-label">疫苗记录</div>
              </div>
            </el-col>
            <el-col :xs="12" :sm="8" :md="6">
              <div class="stat-card">
                <div class="stat-value">{{ appStore.dewormingRecords.length }}</div>
                <div class="stat-label">驱虫记录</div>
              </div>
            </el-col>
            <el-col :xs="12" :sm="8" :md="6">
              <div class="stat-card">
                <div class="stat-value">{{ appStore.medicalHistory.length }}</div>
                <div class="stat-label">病史记录</div>
              </div>
            </el-col>
            <el-col :xs="12" :sm="8" :md="6">
              <div class="stat-card">
                <div class="stat-value">{{ appStore.medications.length }}</div>
                <div class="stat-label">用药记录</div>
              </div>
            </el-col>
            <el-col :xs="12" :sm="8" :md="6">
              <div class="stat-card">
                <div class="stat-value">{{ appStore.medicalReports.length }}</div>
                <div class="stat-label">体检报告</div>
              </div>
            </el-col>
          </el-row>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@/stores/app'
import { exportToJSON, exportToCSV, importFromJSON } from '@/utils'
import { ElMessageBox } from 'element-plus'

const appStore = useAppStore()

function exportJSON() {
  exportToJSON(
    appStore.pets,
    appStore.weightRecords,
    appStore.temperatureRecords,
    appStore.vaccineRecords,
    appStore.dewormingRecords,
    appStore.medicalHistory,
    appStore.allergyRecords,
    appStore.dailyRecords,
    appStore.medications,
    appStore.medicalReports
  )
  ElMessage.success('JSON 备份已导出')
}

function exportWeightCSV() {
  if (appStore.weightRecords.length === 0) {
    ElMessage.warning('没有体重记录可导出')
    return
  }

  const data = appStore.weightRecords.map(r => ({
    宠物ID: r.petId,
    日期: r.date,
    体重: r.weight,
    备注: r.note || ''
  }))

  exportToCSV(data, '体重记录')
  ElMessage.success('CSV 文件已导出')
}

function exportDailyCSV() {
  if (appStore.dailyRecords.length === 0) {
    ElMessage.warning('没有每日记录可导出')
    return
  }

  const moodMap: Record<string, string> = {
    excellent: '极好',
    good: '良好',
    normal: '一般',
    bad: '较差',
    terrible: '很差'
  }

  const data = appStore.dailyRecords.map(r => ({
    宠物ID: r.petId,
    日期: r.date,
    饮食量: r.foodAmount,
    食物类型: r.foodType || '',
    饮水量: r.waterAmount,
    排便次数: r.poopCount,
    排便备注: r.poopNote || '',
    排尿次数: r.urineCount,
    排尿备注: r.urineNote || '',
    运动时间: r.exerciseMinutes,
    运动类型: r.exerciseType || '',
    情绪状态: moodMap[r.mood],
    情绪备注: r.moodNote || '',
    其他备注: r.note || ''
  }))

  exportToCSV(data, '每日记录')
  ElMessage.success('CSV 文件已导出')
}

async function handleImportFile(file: any) {
  try {
    await ElMessageBox.confirm(
      '导入数据会覆盖现有数据，确定要继续吗？',
      '确认导入',
      {
        confirmButtonText: '确认导入',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const data = await importFromJSON(file.raw)
    ElMessage.success('数据导入成功（功能待完善）')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('导入失败：' + (error as Error).message)
    }
  }
}
</script>

<style lang="scss" scoped>
.data-management-page {
  .action-list {
    display: flex;
    flex-direction: column;
    gap: 16px;

    .action-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px;
      background: #f5f7fa;
      border-radius: 8px;

      .action-info {
        display: flex;
        gap: 12px;
        align-items: flex-start;

        h4 {
          margin: 0 0 4px 0;
          color: #303133;
        }

        p {
          margin: 0;
          font-size: 13px;
          color: #909399;
        }
      }
    }
  }

  .stat-card {
    text-align: center;
    padding: 20px;
    background: #f5f7fa;
    border-radius: 8px;
    margin-bottom: 16px;

    .stat-value {
      font-size: 32px;
      font-weight: bold;
      color: #409eff;
    }

    .stat-label {
      font-size: 13px;
      color: #909399;
      margin-top: 8px;
    }
  }
}
</style>
