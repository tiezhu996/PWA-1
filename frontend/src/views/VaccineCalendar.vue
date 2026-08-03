<template>
  <div class="vaccine-page">
    <el-tabs v-model="activeTab">
      <el-tab-pane label="疫苗管理" name="vaccine">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>疫苗记录</span>
              <el-button type="primary" @click="showVaccineDialog = true">
                <el-icon><Plus /></el-icon>
                添加疫苗
              </el-button>
            </div>
          </template>
          <el-table :data="appStore.currentPetVaccineRecords" style="width: 100%">
            <el-table-column prop="name" label="疫苗名称" />
            <el-table-column prop="date" label="接种日期" />
            <el-table-column prop="nextDate" label="下次接种" />
            <el-table-column label="状态">
              <template #default="{ row }">
                <el-tag :type="getStatusTagType(row.status)">
                  {{ getStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="manufacturer" label="厂家" />
            <el-table-column prop="veterinarian" label="兽医" />
            <el-table-column label="操作" width="200">
              <template #default="{ row }">
                <el-button link type="primary" @click="editVaccine(row)">编辑</el-button>
                <el-button link type="danger" @click="deleteVaccine(row.id)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="驱虫管理" name="deworming">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>驱虫记录</span>
              <el-button type="primary" @click="showDewormingDialog = true">
                <el-icon><Plus /></el-icon>
                添加驱虫
              </el-button>
            </div>
          </template>
          <el-table :data="appStore.currentPetDewormingRecords" style="width: 100%">
            <el-table-column prop="name" label="驱虫药" />
            <el-table-column label="类型">
              <template #default="{ row }">
                {{ getDewormingTypeText(row.type) }}
              </template>
            </el-table-column>
            <el-table-column prop="date" label="驱虫日期" />
            <el-table-column prop="nextDate" label="下次驱虫" />
            <el-table-column label="状态">
              <template #default="{ row }">
                <el-tag :type="getStatusTagType(row.status)">
                  {{ getStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="200">
              <template #default="{ row }">
                <el-button link type="primary" @click="editDeworming(row)">编辑</el-button>
                <el-button link type="danger" @click="deleteDeworming(row.id)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="日历视图" name="calendar">
        <el-card>
          <template #header>
            <span>到期提醒日历</span>
          </template>
          <div class="calendar-container">
            <el-calendar v-model="calendarDate">
              <template #date-cell="{ data }">
                <div class="calendar-cell">
                  <span :class="data.isSelected ? 'selected' : ''">{{ data.day }}</span>
                  <div class="events">
                    <div
                      v-for="event in getDayEvents(data.day)"
                      :key="event.id"
                      class="event-item"
                      :class="event.type"
                      @click.stop="showEventDetail(event)"
                    >
                      {{ event.title }}
                    </div>
                  </div>
                </div>
              </template>
            </el-calendar>
          </div>
        </el-card>
      </el-tab-pane>
    </el-tabs>

    <el-dialog
      v-model="showVaccineDialog"
      :title="editingVaccine ? '编辑疫苗' : '添加疫苗'"
      width="500px"
    >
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
        <el-form-item label="状态">
          <el-select v-model="vaccineForm.status" style="width: 100%;">
            <el-option label="已完成" value="completed" />
            <el-option label="即将到期" value="upcoming" />
            <el-option label="已过期" value="expired" />
          </el-select>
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
        <el-button @click="cancelVaccineEdit">取消</el-button>
        <el-button type="primary" @click="saveVaccine">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="showDewormingDialog"
      :title="editingDeworming ? '编辑驱虫' : '添加驱虫'"
      width="500px"
    >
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
        <el-form-item label="状态">
          <el-select v-model="dewormingForm.status" style="width: 100%;">
            <el-option label="已完成" value="completed" />
            <el-option label="即将到期" value="upcoming" />
            <el-option label="已过期" value="expired" />
          </el-select>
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
        <el-button @click="cancelDewormingEdit">取消</el-button>
        <el-button type="primary" @click="saveDeworming">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAppStore } from '@/stores/app'
import { formatDate } from '@/utils'
import type { VaccineRecord, DewormingRecord } from '@/types'

const appStore = useAppStore()

const activeTab = ref('vaccine')
const showVaccineDialog = ref(false)
const showDewormingDialog = ref(false)
const calendarDate = ref(new Date())
const editingVaccine = ref<VaccineRecord | null>(null)
const editingDeworming = ref<DewormingRecord | null>(null)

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

const calendarEvents = computed(() => {
  const events = []

  appStore.currentPetVaccineRecords.forEach(r => {
    if (r.nextDate) {
      events.push({
        id: `vaccine-${r.id}`,
        type: 'vaccine',
        date: r.nextDate,
        title: `疫苗: ${r.name}`,
        status: r.status,
        detail: r
      })
    }
    if (r.date) {
      events.push({
        id: `vaccine-completed-${r.id}`,
        type: 'vaccine-completed',
        date: r.date,
        title: `接种: ${r.name}`,
        status: 'completed'
      })
    }
  })

  appStore.currentPetDewormingRecords.forEach(r => {
    if (r.nextDate) {
      events.push({
        id: `deworming-${r.id}`,
        type: 'deworming',
        date: r.nextDate,
        title: `驱虫: ${r.name}`,
        status: r.status,
        detail: r
      })
    }
    if (r.date) {
      events.push({
        id: `deworming-completed-${r.id}`,
        type: 'deworming-completed',
        date: r.date,
        title: `驱虫: ${r.name}`,
        status: 'completed'
      })
    }
  })

  return events
})

function getDayEvents(day: number) {
  const year = calendarDate.value.getFullYear()
  const month = calendarDate.value.getMonth() + 1
  const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  return calendarEvents.value.filter(e => e.date === dateStr)
}

function showEventDetail(event: any) {
  ElMessage.info(`${event.title} - ${event.date}`)
}

function getStatusTagType(status: string): 'success' | 'warning' | 'danger' {
  const map: Record<string, 'success' | 'warning' | 'danger'> = {
    completed: 'success',
    upcoming: 'warning',
    expired: 'danger'
  }
  return map[status] || 'info'
}

function getStatusText(status: string): string {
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

function editVaccine(vaccine: VaccineRecord) {
  editingVaccine.value = vaccine
  vaccineForm.value = { ...vaccine }
  showVaccineDialog.value = true
}

function editDeworming(deworming: DewormingRecord) {
  editingDeworming.value = deworming
  dewormingForm.value = { ...deworming }
  showDewormingDialog.value = true
}

function cancelVaccineEdit() {
  showVaccineDialog.value = false
  editingVaccine.value = null
  resetVaccineForm()
}

function cancelDewormingEdit() {
  showDewormingDialog.value = false
  editingDeworming.value = null
  resetDewormingForm()
}

function resetVaccineForm() {
  vaccineForm.value = {
    name: '',
    date: formatDate(new Date()),
    status: 'completed'
  }
}

function resetDewormingForm() {
  dewormingForm.value = {
    name: '',
    type: 'both',
    date: formatDate(new Date()),
    status: 'completed'
  }
}

async function saveVaccine() {
  if (!appStore.currentPet || !vaccineForm.value.name) return

  if (editingVaccine.value) {
    await appStore.updateVaccineRecord({
      ...editingVaccine.value,
      ...vaccineForm.value
    } as VaccineRecord)
    ElMessage.success('更新成功')
  } else {
    await appStore.addVaccineRecord({
      petId: appStore.currentPet.id,
      ...vaccineForm.value
    } as VaccineRecord)
    ElMessage.success('添加成功')
  }

  showVaccineDialog.value = false
  editingVaccine.value = null
  resetVaccineForm()
}

async function saveDeworming() {
  if (!appStore.currentPet || !dewormingForm.value.name) return

  if (editingDeworming.value) {
    await appStore.updateDewormingRecord({
      ...editingDeworming.value,
      ...dewormingForm.value
    } as DewormingRecord)
    ElMessage.success('更新成功')
  } else {
    await appStore.addDewormingRecord({
      petId: appStore.currentPet.id,
      ...dewormingForm.value
    } as DewormingRecord)
    ElMessage.success('添加成功')
  }

  showDewormingDialog.value = false
  editingDeworming.value = null
  resetDewormingForm()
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
</script>

<style lang="scss" scoped>
.vaccine-page {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .calendar-container {
    :deep(.el-calendar) {
      border: none;
    }

    .calendar-cell {
      height: 100px;
      padding: 8px;
      cursor: pointer;

      .selected {
        background: #409eff;
        color: white;
        padding: 4px 8px;
        border-radius: 50%;
      }

      .events {
        margin-top: 4px;
        display: flex;
        flex-direction: column;
        gap: 2px;

        .event-item {
          font-size: 11px;
          padding: 2px 4px;
          border-radius: 4px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;

          &.vaccine {
            background: #e6f7ff;
            color: #1890ff;
          }

          &.deworming {
            background: #f6ffed;
            color: #52c41a;
          }

          &.vaccine-completed,
          &.deworming-completed {
            background: #f5f7fa;
            color: #909399;
          }
        }
      }
    }
  }
}
</style>
