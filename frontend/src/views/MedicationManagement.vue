<template>
  <div class="medication-page">
    <el-row :gutter="24">
      <el-col :span="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>用药管理</span>
              <el-button type="primary" @click="showMedicationDialog = true">
                <el-icon><Plus /></el-icon>
                添加药物
              </el-button>
            </div>
          </template>

          <el-empty v-if="appStore.currentPetMedications.length === 0" description="暂无用药记录" />

          <el-row :gutter="24" v-else>
            <el-col :xs="24" :sm="12" :lg="8" v-for="med in appStore.currentPetMedications" :key="med.id">
              <el-card class="medication-card" :class="{ 'inactive': med.status !== 'active' }">
                <div class="medication-header">
                  <h4>{{ med.name }}</h4>
                  <el-tag :type="med.status === 'active' ? 'success' : med.status === 'paused' ? 'warning' : 'info'">
                    {{ getStatusText(med.status) }}
                  </el-tag>
                </div>

                <div class="medication-info">
                  <div class="info-item">
                    <span class="label">剂量:</span>
                    <span class="value">{{ med.dosage }}</span>
                  </div>
                  <div class="info-item">
                    <span class="label">频次:</span>
                    <span class="value">{{ med.frequency }}</span>
                  </div>
                  <div class="info-item">
                    <span class="label">开始:</span>
                    <span class="value">{{ med.startDate }}</span>
                  </div>
                  <div class="info-item" v-if="med.endDate">
                    <span class="label">结束:</span>
                    <span class="value">{{ med.endDate }}</span>
                  </div>
                  <div class="info-item" v-if="med.timeSlots.length > 0">
                    <span class="label">时间:</span>
                    <div class="time-slots">
                      <el-tag v-for="time in med.timeSlots" :key="time" size="small" type="primary">
                        {{ time }}
                      </el-tag>
                    </div>
                  </div>
                </div>

                <div class="medication-actions">
                  <el-button link type="primary" @click="editMedication(med)">编辑</el-button>
                  <el-button link @click="showCheckinDialog(med)">打卡</el-button>
                  <el-button link type="danger" @click="deleteMedication(med.id)">删除</el-button>
                </div>
              </el-card>
            </el-col>
          </el-row>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="24" style="margin-top: 24px;">
      <el-col :span="24">
        <el-card>
          <template #header>
            <span>今日服药打卡</span>
          </template>
          <el-empty v-if="todayMedications.length === 0" description="今日无需服药" />
          <el-table v-else :data="todayMedications" style="width: 100%">
            <el-table-column label="药物名称">
              <template #default="{ row }">
                {{ row.medication?.name }}
              </template>
            </el-table-column>
            <el-table-column prop="time" label="服药时间" />
            <el-table-column label="状态">
              <template #default="{ row }">
                <el-tag :type="getCheckinTagType(row.status)">
                  {{ getCheckinStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="200">
              <template #default="{ row }">
                <el-button v-if="row.status !== 'taken'" link type="success" @click="checkin(row, 'taken')">
                  已服用
                </el-button>
                <el-button v-if="row.status !== 'skipped'" link type="warning" @click="checkin(row, 'skipped')">
                  跳过
                </el-button>
                <el-button v-if="row.status !== 'missed'" link type="danger" @click="checkin(row, 'missed')">
                  漏服
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <el-dialog
      v-model="showMedicationDialog"
      :title="editingMedication ? '编辑药物' : '添加药物'"
      width="600px"
    >
      <el-form :model="medicationForm" label-width="100px">
        <el-form-item label="药物名称">
          <el-input v-model="medicationForm.name" placeholder="如：阿莫西林" />
        </el-form-item>
        <el-form-item label="剂量">
          <el-input v-model="medicationForm.dosage" placeholder="如：500mg" />
        </el-form-item>
        <el-form-item label="频次">
          <el-select v-model="medicationForm.frequency" style="width: 100%;">
            <el-option label="每日一次" value="每日一次" />
            <el-option label="每日两次" value="每日两次" />
            <el-option label="每日三次" value="每日三次" />
            <el-option label="每12小时" value="每12小时" />
            <el-option label="每8小时" value="每8小时" />
            <el-option label="需要时" value="需要时" />
          </el-select>
        </el-form-item>
        <el-form-item label="开始日期">
          <el-date-picker
            v-model="medicationForm.startDate"
            type="date"
            value-format="YYYY-MM-DD"
            style="width: 100%;"
          />
        </el-form-item>
        <el-form-item label="结束日期">
          <el-date-picker
            v-model="medicationForm.endDate"
            type="date"
            value-format="YYYY-MM-DD"
            style="width: 100%;"
          />
        </el-form-item>
        <el-form-item label="服药时间">
          <el-select
            v-model="medicationForm.timeSlots"
            multiple
            collapse-tags
            filterable
            allow-create
            default-first-option
            placeholder="选择或输入时间，如 08:00"
            style="width: 100%;"
          >
            <el-option label="06:00" value="06:00" />
            <el-option label="07:00" value="07:00" />
            <el-option label="08:00" value="08:00" />
            <el-option label="09:00" value="09:00" />
            <el-option label="12:00" value="12:00" />
            <el-option label="13:00" value="13:00" />
            <el-option label="18:00" value="18:00" />
            <el-option label="20:00" value="20:00" />
            <el-option label="21:00" value="21:00" />
            <el-option label="22:00" value="22:00" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="medicationForm.status">
            <el-radio label="active">进行中</el-radio>
            <el-radio label="paused">暂停</el-radio>
            <el-radio label="completed">已完成</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="medicationForm.note" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="cancelMedicationEdit">取消</el-button>
        <el-button type="primary" @click="saveMedication">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAppStore } from '@/stores/app'
import { formatDate } from '@/utils'
import type { Medication, MedicationLog } from '@/types'

const appStore = useAppStore()

const showMedicationDialog = ref(false)
const editingMedication = ref<Medication | null>(null)

const medicationForm = ref<Partial<Medication>>({
  name: '',
  dosage: '',
  frequency: '每日一次',
  startDate: formatDate(new Date()),
  timeSlots: [],
  status: 'active'
})

const todayMedications = computed(() => {
  const today = formatDate(new Date())
  const logs: Array<{
    id: string
    medicationId: string
    medication?: Medication
    time: string
    status: 'taken' | 'skipped' | 'missed'
  }> = []

  const activeMeds = appStore.currentPetMedications.filter(m => m.status === 'active')

  activeMeds.forEach(med => {
    med.timeSlots.forEach(time => {
      const existingLog = appStore.medicationLogs.find(
        l => l.medicationId === med.id && l.date === today && l.time === time
      )

      logs.push({
        id: existingLog?.id || `${med.id}-${time}`,
        medicationId: med.id,
        medication: med,
        time,
        status: existingLog?.status || 'missed'
      })
    })
  })

  return logs.sort((a, b) => a.time.localeCompare(b.time))
})

function getStatusText(status: string): string {
  const map: Record<string, string> = {
    active: '进行中',
    paused: '暂停',
    completed: '已完成'
  }
  return map[status] || status
}

function getCheckinTagType(status: string): 'success' | 'warning' | 'danger' | 'info' {
  const map: Record<string, 'success' | 'warning' | 'danger' | 'info'> = {
    taken: 'success',
    skipped: 'warning',
    missed: 'danger'
  }
  return map[status] || 'info'
}

function getCheckinStatusText(status: string): string {
  const map: Record<string, string> = {
    taken: '已服用',
    skipped: '跳过',
    missed: '漏服'
  }
  return map[status] || status
}

function editMedication(medication: Medication) {
  editingMedication.value = medication
  medicationForm.value = { ...medication }
  showMedicationDialog.value = true
}

function cancelMedicationEdit() {
  showMedicationDialog.value = false
  editingMedication.value = null
  resetMedicationForm()
}

function resetMedicationForm() {
  medicationForm.value = {
    name: '',
    dosage: '',
    frequency: '每日一次',
    startDate: formatDate(new Date()),
    timeSlots: [],
    status: 'active'
  }
}

function showCheckinDialog(med: Medication) {
  ElMessage.info(`为 ${med.name} 打卡`)
}

async function checkin(item: any, status: 'taken' | 'skipped' | 'missed') {
  const today = formatDate(new Date())
  const existingLog = appStore.medicationLogs.find(
    l => l.medicationId === item.medicationId &&
         l.date === today &&
         l.time === item.time
  )

  if (existingLog) {
    existingLog.status = status
    existingLog.note = ''
    await appStore.updateMedicationLog(existingLog)
  } else {
    await appStore.addMedicationLog({
      medicationId: item.medicationId,
      date: today,
      time: item.time,
      status
    })
  }

  ElMessage.success(status === 'taken' ? '打卡成功' : '已记录')
}

async function saveMedication() {
  if (!appStore.currentPet || !medicationForm.value.name) return

  if (editingMedication.value) {
    await appStore.updateMedication({
      ...editingMedication.value,
      ...medicationForm.value
    } as Medication)
    ElMessage.success('更新成功')
  } else {
    await appStore.addMedication({
      petId: appStore.currentPet.id,
      ...medicationForm.value
    } as Medication)
    ElMessage.success('添加成功')
  }

  showMedicationDialog.value = false
  editingMedication.value = null
  resetMedicationForm()
}

async function deleteMedication(id: string) {
  await ElMessageBox.confirm('确定要删除这个药物吗？', '确认删除', {
    confirmButtonText: '删除',
    cancelButtonText: '取消',
    type: 'warning'
  })
  await appStore.deleteMedication(id)
  ElMessage.success('删除成功')
}
</script>

<style lang="scss" scoped>
.medication-page {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .medication-card {
    margin-bottom: 16px;
    transition: all 0.3s;

    &.inactive {
      opacity: 0.6;
    }

    .medication-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;

      h4 {
        margin: 0;
        color: #303133;
      }
    }

    .medication-info {
      display: flex;
      flex-direction: column;
      gap: 8px;

      .info-item {
        display: flex;
        font-size: 14px;

        .label {
          color: #909399;
          width: 60px;
        }

        .value {
          color: #303133;
        }

        .time-slots {
          display: flex;
          gap: 4px;
          flex-wrap: wrap;
        }
      }
    }

    .medication-actions {
      margin-top: 16px;
      padding-top: 16px;
      border-top: 1px solid #ebeef5;
      display: flex;
      gap: 16px;
    }
  }
}
</style>
