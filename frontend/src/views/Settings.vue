<template>
  <div class="settings-page">
    <el-card>
      <template #header>
        <span>应用设置</span>
      </template>

      <el-form :model="settingsForm" label-width="150px">
        <el-form-item label="主题">
          <el-radio-group v-model="settingsForm.theme">
            <el-radio label="light">浅色主题</el-radio>
            <el-radio label="dark">深色主题</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="语言">
          <el-select v-model="settingsForm.language" style="width: 200px;">
            <el-option label="简体中文" value="zh-CN" />
            <el-option label="English" value="en" />
          </el-select>
        </el-form-item>

        <el-form-item label="启用通知">
          <el-switch v-model="settingsForm.notificationEnabled" />
        </el-form-item>

        <el-form-item label="提前提醒天数">
          <el-input-number
            v-model="settingsForm.notificationDaysBefore"
            :min="1"
            :max="30"
          />
          <span style="margin-left: 12px; color: #909399;">天</span>
        </el-form-item>

        <el-form-item label="体重单位">
          <el-radio-group v-model="settingsForm.weightUnit">
            <el-radio label="kg">千克 (kg)</el-radio>
            <el-radio label="lb">磅 (lb)</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="体温单位">
          <el-radio-group v-model="settingsForm.temperatureUnit">
            <el-radio label="celsius">摄氏度 (°C)</el-radio>
            <el-radio label="fahrenheit">华氏度 (°F)</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="saveSettings">保存设置</el-button>
          <el-button @click="resetSettings">重置默认</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card style="margin-top: 24px;">
      <template #header>
        <span>关于</span>
      </template>
      <el-descriptions :column="1">
        <el-descriptions-item label="应用名称">宠物健康管理系统</el-descriptions-item>
        <el-descriptions-item label="版本">1.0.0</el-descriptions-item>
        <el-descriptions-item label="描述">
          为宠物建立终身健康档案的纯前端 PWA 应用，所有数据本地存储，不上传任何服务器。
        </el-descriptions-item>
        <el-descriptions-item label="技术栈">
          Vue 3 + TypeScript + Vite + Element Plus + ECharts + Pinia + IndexedDB
        </el-descriptions-item>
      </el-descriptions>
    </el-card>

    <el-card style="margin-top: 24px;">
      <template #header>
        <span>数据管理</span>
      </template>
      <el-alert
        title="危险操作"
        type="error"
        :closable="false"
        style="margin-bottom: 16px;"
      >
        以下操作将永久删除数据，请谨慎操作！
      </el-alert>
      <el-button type="danger" @click="clearAllData">清空所有数据</el-button>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useAppStore } from '@/stores/app'
import type { AppSettings } from '@/types'

const appStore = useAppStore()

const defaultSettings: AppSettings = {
  theme: 'light',
  language: 'zh-CN',
  notificationEnabled: true,
  notificationDaysBefore: 7,
  weightUnit: 'kg',
  temperatureUnit: 'celsius'
}

const settingsForm = ref<AppSettings>({ ...appStore.settings })

watch(
  () => appStore.settings,
  (newSettings) => {
    settingsForm.value = { ...newSettings }
  },
  { deep: true }
)

function saveSettings() {
  appStore.updateSettings(settingsForm.value)
  ElMessage.success('设置已保存')
}

function resetSettings() {
  settingsForm.value = { ...defaultSettings }
  appStore.updateSettings(defaultSettings)
  ElMessage.success('已恢复默认设置')
}

async function clearAllData() {
  try {
    await ElMessageBox.confirm(
      '确定要清空所有数据吗？此操作不可恢复！',
      '确认清空',
      {
        confirmButtonText: '确认清空',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    indexedDB.deleteDatabase('pet-health-db')
    localStorage.clear()
    location.reload()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}
</script>

<style lang="scss" scoped>
.settings-page {
  :deep(.el-card__body) {
    padding: 24px;
  }
}
</style>
