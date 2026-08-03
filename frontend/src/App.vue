<template>
  <div id="app" :class="{ 'dark': settings.theme === 'dark' }">
    <el-container v-if="appStore.dbReady" class="app-container">
      <el-aside width="240px" class="sidebar">
        <div class="sidebar-header">
          <div class="logo">
            <el-icon :size="32" color="#409eff">
              <Promotion />
            </el-icon>
            <span class="app-name">宠物健康管理</span>
          </div>
        </div>

        <div v-if="appStore.pets.length > 0" class="pet-selector">
          <el-dropdown @command="handlePetChange" trigger="click">
            <div class="current-pet">
              <el-avatar :size="36">
                {{ appStore.currentPet?.name?.charAt(0) || 'P' }}
              </el-avatar>
              <div class="pet-info">
                <span class="pet-name">{{ appStore.currentPet?.name || '请选择宠物' }}</span>
                <span class="pet-age" v-if="appStore.currentPet">{{ petAge }}</span>
              </div>
              <el-icon>
                <ArrowDown />
              </el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item
                  v-for="pet in appStore.pets"
                  :key="pet.id"
                  :command="pet.id"
                  :class="{ 'is-active': pet.id === appStore.currentPetId }"
                >
                  {{ pet.name }} ({{ pet.breed }})
                </el-dropdown-item>
                <el-dropdown-item divided @click="showAddPetDialog = true">
                  <el-icon><Plus /></el-icon> 添加新宠物
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>

        <el-menu
          :default-active="activeMenu"
          router
          background-color="#001529"
          text-color="#bfcbd9"
          active-text-color="#409eff"
          class="nav-menu"
        >
          <el-menu-item index="/">
            <el-icon><HomeFilled /></el-icon>
            <span>首页</span>
          </el-menu-item>
          <el-menu-item index="/pet">
            <el-icon><User /></el-icon>
            <span>宠物档案</span>
          </el-menu-item>
          <el-menu-item index="/daily">
            <el-icon><Edit /></el-icon>
            <span>每日记录</span>
          </el-menu-item>
          <el-menu-item index="/dashboard">
            <el-icon><DataAnalysis /></el-icon>
            <span>数据分析</span>
          </el-menu-item>
          <el-menu-item index="/vaccine">
            <el-icon><Calendar /></el-icon>
            <span>疫苗驱虫</span>
          </el-menu-item>
          <el-menu-item index="/medication">
            <el-icon><MedicineBox /></el-icon>
            <span>用药管理</span>
          </el-menu-item>
          <el-menu-item index="/reports">
            <el-icon><Document /></el-icon>
            <span>体检报告</span>
          </el-menu-item>
          <el-menu-item index="/data">
            <el-icon><Download /></el-icon>
            <span>数据管理</span>
          </el-menu-item>
          <el-menu-item index="/settings">
            <el-icon><Setting /></el-icon>
            <span>设置</span>
          </el-menu-item>
        </el-menu>
      </el-aside>

      <el-container class="main-container">
        <el-header class="app-header">
          <div class="header-left">
            <h2>{{ currentPageTitle }}</h2>
          </div>
          <div class="header-right">
            <el-badge :value="appStore.unreadNotifications.length" :max="99" class="notification-badge">
              <el-button type="text" @click="showNotifications = true">
                <el-icon :size="22"><Bell /></el-icon>
              </el-button>
            </el-badge>
          </div>
        </el-header>

        <el-main class="app-main">
          <router-view v-slot="{ Component }">
            <transition name="fade" mode="out-in">
              <component :is="Component" />
            </transition>
          </router-view>
        </el-main>
      </el-container>
    </el-container>

    <div v-else class="loading-screen">
      <div class="loading-text">正在加载数据...</div>
    </div>

    <el-dialog v-model="showAddPetDialog" title="添加新宠物" width="500px">
      <el-form :model="newPetForm" label-width="80px">
        <el-form-item label="名称">
          <el-input v-model="newPetForm.name" placeholder="请输入宠物名称" />
        </el-form-item>
        <el-form-item label="物种">
          <el-select v-model="newPetForm.species" placeholder="请选择物种">
            <el-option label="狗" value="dog" />
            <el-option label="猫" value="cat" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="品种">
          <el-input v-model="newPetForm.breed" placeholder="请输入品种" />
        </el-form-item>
        <el-form-item label="性别">
          <el-radio-group v-model="newPetForm.gender">
            <el-radio label="male">公</el-radio>
            <el-radio label="female">母</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="出生日期">
          <el-date-picker
            v-model="newPetForm.birthDate"
            type="date"
            placeholder="选择出生日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="当前体重">
          <el-input-number v-model="newPetForm.weight" :min="0" :step="0.1" suffix="kg" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddPetDialog = false">取消</el-button>
        <el-button type="primary" @click="addNewPet">保存</el-button>
      </template>
    </el-dialog>

    <el-drawer
      v-model="showNotifications"
      title="通知"
      size="400px"
    >
      <el-empty v-if="appStore.notifications.length === 0" description="暂无通知" />
      <el-timeline v-else>
        <el-timeline-item
          v-for="notification in appStore.notifications"
          :key="notification.id"
          :timestamp="formatDateTime(notification.date)"
          placement="top"
        >
          <el-card :class="{ 'unread': !notification.isRead }">
            <h4>{{ notification.title }}</h4>
            <p>{{ notification.message }}</p>
          </el-card>
        </el-timeline-item>
      </el-timeline>
      <template #footer>
        <el-button @click="markAllRead" v-if="appStore.unreadNotifications.length > 0">
          全部标记已读
        </el-button>
      </template>
    </el-drawer>

    <el-dialog v-model="showWelcome" title="欢迎使用宠物健康管理系统" width="600px" :close-on-click-modal="false" :close-on-press-escape="false">
      <div class="welcome-content">
        <el-empty description="还没有宠物档案，先添加一个吧！" :image-size="120">
          <el-button type="primary" @click="showWelcome = false; showAddPetDialog = true">
            添加我的第一只宠物
          </el-button>
        </el-empty>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { getAge, formatDateTime } from '@/utils'
import type { Pet } from '@/types'

const route = useRoute()
const appStore = useAppStore()
const settings = appStore.settings

const showAddPetDialog = ref(false)
const showNotifications = ref(false)
const showWelcome = ref(false)

const newPetForm = ref<Partial<Pet>>({
  name: '',
  species: 'dog',
  breed: '',
  gender: 'male',
  birthDate: '',
  weight: 0
})

const activeMenu = computed(() => route.path)

const currentPageTitle = computed(() => {
  const titles: Record<string, string> = {
    '/': '首页',
    '/pet': '宠物档案',
    '/daily': '每日记录',
    '/dashboard': '数据分析',
    '/vaccine': '疫苗驱虫',
    '/medication': '用药管理',
    '/reports': '体检报告',
    '/data': '数据管理',
    '/settings': '设置'
  }
  return titles[route.path] || '首页'
})

const petAge = computed(() => {
  if (!appStore.currentPet?.birthDate) return ''
  const { years, months } = getAge(appStore.currentPet.birthDate)
  return `${years}岁${months}个月`
})

function handlePetChange(petId: string) {
  appStore.setCurrentPet(petId)
}

async function addNewPet() {
  if (!newPetForm.value.name || !newPetForm.value.species || !newPetForm.value.breed) {
    return
  }

  await appStore.addPet(newPetForm.value as any)
  showAddPetDialog.value = false
  newPetForm.value = {
    name: '',
    species: 'dog',
    breed: '',
    gender: 'male',
    birthDate: '',
    weight: 0
  }
}

function markAllRead() {
  appStore.markAllNotificationsAsRead()
}

onMounted(async () => {
  await appStore.initialize()
})

watch(
  () => [appStore.dbReady, appStore.pets.length],
  ([ready, petCount]) => {
    if (ready && petCount === 0) {
      showWelcome.value = true
    } else {
      showWelcome.value = false
    }
  },
  { immediate: true }
)
</script>

<style lang="scss" scoped>
#app {
  height: 100vh;
  width: 100%;
}

.app-container {
  height: 100vh;
}

.sidebar {
  background-color: #001529;
  display: flex;
  flex-direction: column;
  height: 100vh;
}

.sidebar-header {
  padding: 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);

  .logo {
    display: flex;
    align-items: center;
    gap: 10px;

    .app-name {
      color: white;
      font-size: 18px;
      font-weight: bold;
    }
  }
}

.pet-selector {
  padding: 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);

  .current-pet {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px;
    border-radius: 8px;
    cursor: pointer;
    transition: background-color 0.2s;

    &:hover {
      background-color: rgba(255, 255, 255, 0.1);
    }

    .pet-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4px;

      .pet-name {
        color: white;
        font-weight: 500;
      }

      .pet-age {
        color: #bfcbd9;
        font-size: 12px;
      }
    }
  }
}

.nav-menu {
  flex: 1;
  border-right: none;
}

.main-container {
  display: flex;
  flex-direction: column;
  background-color: #f0f2f5;
}

.app-header {
  background: white;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  height: 60px;
  line-height: 60px;

  h2 {
    margin: 0;
    font-size: 18px;
    color: #303133;
  }
}

.app-main {
  padding: 24px;
  overflow-y: auto;
  flex: 1;
}

.loading-screen {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100vh;
  background-color: #f0f2f5;
}

.welcome-content {
  text-align: center;
  padding: 20px;
}

.unread {
  border-left: 3px solid #409eff;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
