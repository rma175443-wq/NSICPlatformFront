<template>
  <a-layout class="main-layout">
    <!-- 顶部导航栏 -->
    <a-layout-header class="header">
      <div class="header-left">
        <img src="@/assets/images/LoginLogo.svg" alt="Logo" class="header-logo" />
        <div class="header-system-name">体检数据互通平台</div>
      </div>
      
      <div class="header-right">
        <!-- 用户菜单 -->
        <a-dropdown placement="bottomRight">
          <a-button type="text" class="user-btn">
            <UserOutlined class="user-icon" />
            <span class="user-name">{{ userInfo.userName }}</span>
            <DownOutlined class="arrow-icon" />
          </a-button>
          <template #overlay>
            <a-menu>
              <a-menu-item key="changePassword" @click="handleChangePassword">
                <LockOutlined />
                修改密码
              </a-menu-item>
              <a-menu-divider />
              <a-menu-item key="logout" @click="handleLogout">
                <LogoutOutlined />
                退出系统
              </a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
      </div>
    </a-layout-header>

    <!-- 左侧菜单栏 -->
    <a-layout-sider
      class="sidebar"
      :width="210"
      :style="{ overflow: 'hidden' }"
    >
      <!-- 动态菜单 -->
      <a-menu
        v-if="hasMenuPermissions"
        v-model:selectedKeys="selectedKeys"
        v-model:openKeys="openKeys"
        mode="inline"
        theme="light"
        class="sidebar-menu"
        @click="handleMenuClick"
        @openChange="handleOpenChange"
      >
        <!-- 动态渲染菜单项 -->
        <template v-for="menu in menuPermissions" :key="menu.id">
          <!-- 有子菜单的情况 -->
          <a-sub-menu v-if="menu.children && menu.children.length > 0" :key="menu.label">
            <template #title>
              <component :is="getMenuIconComponent(menu.label)" />
              <span>{{ menu.label }}</span>
            </template>
            <!-- 子菜单项（不显示图标） -->
            <a-menu-item v-for="child in menu.children" :key="getMenuKey(child.url)">
              {{ child.label }}
            </a-menu-item>
          </a-sub-menu>
          
          <!-- 没有子菜单的情况 -->
          <a-menu-item v-else :key="getMenuKey(menu.url)">
            <component :is="getMenuIconComponent(menu.label)" />
            <span>{{ menu.label }}</span>
          </a-menu-item>
        </template>
      </a-menu>
      
      <!-- 无菜单权限时的提示 -->
      <div v-else class="no-menu-permission">
        <div class="no-menu-content">
          <MenuOutlined class="no-menu-icon" />
          <p class="no-menu-text">暂无菜单权限，请联系管理员</p>
        </div>
      </div>
    </a-layout-sider>

    <!-- 主内容区域 -->
    <a-layout class="main-content">
      <!-- 内容区域 -->
      <a-layout-content class="content">
        <!-- 企业数据加载中 -->
        <div v-if="companiesLoading" class="loading-container">
          <div class="loading-content">
            <a-spin size="large" />
            <p class="loading-text">正在加载信息...</p>
          </div>
        </div>
        <!-- 正常内容区域 -->
        <router-view v-else />
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>

<script>
import { defineComponent, ref, computed, watch, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStore } from 'vuex'
import { message, Modal } from 'ant-design-vue'
import { userAPI, basicDataAPI, roleAPI } from '@/api/index'
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  ClockCircleOutlined,
  BarChartOutlined,
  DollarOutlined,
  SettingOutlined,
  ControlOutlined,
  DownOutlined,
  LogoutOutlined,
  HomeOutlined,
  SearchOutlined,
  GlobalOutlined,
  DashboardOutlined,
  FileTextOutlined,
  HistoryOutlined,
  BankOutlined,
  TeamOutlined,
  MenuOutlined,
  LockOutlined
} from '@ant-design/icons-vue'

export default defineComponent({
  name: 'MainLayout',
  components: {
    MenuFoldOutlined,
    MenuUnfoldOutlined,
    UserOutlined,
    ClockCircleOutlined,
    BarChartOutlined,
    DollarOutlined,
    SettingOutlined,
    ControlOutlined,
    DownOutlined,
    LogoutOutlined,
    HomeOutlined,
    SearchOutlined,
    GlobalOutlined,
    DashboardOutlined,
    FileTextOutlined,
    HistoryOutlined,
    BankOutlined,
    TeamOutlined,
    MenuOutlined,
    LockOutlined
  },
  setup() {
    const router = useRouter()
    const route = useRoute()
    const store = useStore()

    // 响应式数据
    const collapsed = ref(false)
    const selectedKeys = ref(['home'])
    const openKeys = ref(['首页']) // 默认展开首页菜单
    const isDashboardHidden = ref(true) // 设置为 true 则隐藏
    const companiesLoading = ref(false) // 企业数据加载状态
    
    // 菜单权限数据
    const userMenus = ref([])
    
    // 计算属性 - 菜单权限数据
    const menuPermissions = computed(() => {
      return userMenus.value || []
    })
    
    // 计算属性 - 是否有菜单权限
    const hasMenuPermissions = computed(() => {
      return menuPermissions.value.length > 0
    })

    // 计算属性 - 从localStorage中获取用户信息
    const userInfo = computed(() => ({
      userId: localStorage.getItem('userId') || '',
      userName: localStorage.getItem('username') || ''
    }))
    
    const breadcrumbItems = computed(() => {
      const items = []
      const menuTitle = route.meta?.title
      
      if (menuTitle) {
        // 根据路由的title生成面包屑
        items.push({ key: route.path, title: menuTitle })
      }
      
      return items
    })

    // 方法
    const toggleCollapsed = () => {
      collapsed.value = !collapsed.value
      store.dispatch('toggleCollapsed')
    }

    const handleMenuClick = ({ key }) => {
      // 执行菜单跳转
      router.push(`/main/${key}`)
    }

    // 根据当前路由设置菜单选中状态和展开状态
    const updateMenuState = () => {
      const currentPath = route.path
      const routeKey = currentPath.replace('/main/', '')
      
      // 设置选中的菜单项
      selectedKeys.value = [routeKey]
      
      // 查找当前路由对应的父菜单，设置展开状态
      const findParentMenu = (menus, targetUrl) => {
        for (const menu of menus) {
          if (menu.children && menu.children.length > 0) {
            // 检查子菜单中是否包含目标URL
            const hasTargetChild = menu.children.some(child => child.url === `/${targetUrl}`)
            if (hasTargetChild) {
              return getMenuKey(menu.url) || menu.id
            }
          }
        }
        return null
      }
      
      const parentMenuKey = findParentMenu(menuPermissions.value, routeKey)
      if (parentMenuKey) {
        // 手风琴效果：只展开当前菜单的父级菜单
        openKeys.value = [parentMenuKey]
      } else {
        // 如果是一级菜单，清空展开状态
        openKeys.value = []
      }
    }

    // 处理子菜单展开/收起的手风琴效果
    const handleOpenChange = (keys) => {
      // 手风琴效果：只允许展开一个父级菜单
      if (keys.length === 0) {
        // 全部收起
        openKeys.value = []
      } else {
        // 只保留最后点击的菜单展开
        const latestOpenKey = keys[keys.length - 1]
        openKeys.value = [latestOpenKey]
      }
    }

    const handleChangePassword = () => {
      // TODO: 实现修改密码功能
      message.info('修改密码功能待实现')
    }

    const handleLogout = async () => {
      // 执行退出登录
      await executeLogout()
    }
    
    // 执行退出登录的实际逻辑
    const executeLogout = async () => {
      // 清除登录信息
      sessionStorage.removeItem('token')
      localStorage.removeItem('username')
      localStorage.removeItem('userId')
      
      message.success('退出成功')
      router.push('/login')
    }
    
    // 定义菜单显示顺序
    const getMenuOrder = () => {
      return {
        // 一级菜单顺序（直接可点击的菜单项）
        topLevel: {
          '/settlement': 4,        // 结算管理
          '/account': 5            // 账号管理
        },
        // 父级菜单顺序（有子菜单的菜单项）
        parent: {
          '首页': 1,              // 首页
          '报告管理': 2,          // 报告管理
          '团检报告': 3           // 团检报告
        },
        // 子菜单顺序
        child: {
          // 首页子菜单
          '/home': 1,                         // 首页
          '/physical-exam-config': 2,         // 体检年度配置
          // 报告管理子菜单
          '/exam-completion-stats': 1,        // 体检完成情况统计表
          '/exam-cost-detail': 2,             // 体检费用明细表
          '/follow-up-detail': 3,             // 随访随诊明细表
          '/exam-package-distribution': 4,    // 体检套餐人数分布
          // 团检报告子菜单
          '/group-report-generation': 1,      // 团检报告生成
          '/disease-personnel-stats': 2,      // 疾病人员统计分析
          '/unit-disease-stats': 3            // 单位疾病统计分析
        }
      }
    }
    
    // 排序菜单函数
    const sortMenus = (menus) => {
      if (!menus || !Array.isArray(menus)) {
        return []
      }
      
      const menuOrder = getMenuOrder()
      
      // 深拷贝菜单数据，避免修改原始数据
      const sortedMenus = JSON.parse(JSON.stringify(menus))
      
      // 排序所有菜单项（包括一级菜单和父级菜单）
      sortedMenus.sort((a, b) => {
        let orderA, orderB
        
        // 如果是一级菜单（有url但没有children或children为空）
        if (a.url && (!a.children || a.children.length === 0)) {
          orderA = menuOrder.topLevel[a.url] || 999
        } else {
          // 如果是父级菜单（有children）
          orderA = menuOrder.parent[a.label] || 999
        }
        
        if (b.url && (!b.children || b.children.length === 0)) {
          orderB = menuOrder.topLevel[b.url] || 999
        } else {
          orderB = menuOrder.parent[b.label] || 999
        }
        
        return orderA - orderB
      })
      
      // 排序子菜单
      sortedMenus.forEach(menu => {
        if (menu.children && Array.isArray(menu.children)) {
          menu.children.sort((a, b) => {
            const orderA = menuOrder.child[a.url] || 999
            const orderB = menuOrder.child[b.url] || 999
            return orderA - orderB
          })
        }
      })
      
      return sortedMenus
    }

    // 加载用户菜单权限（从后端接口获取当前登录用户的菜单树）
    const loadUserMenus = async () => {
      try {
        const response = await roleAPI.getCurrentUserMenus()

        // 后端统一返回结构：{ success, data, message }
        if (response && response.success && response.data) {
          const rawMenus = response.data || []
          // 对菜单进行排序后再赋值
          userMenus.value = sortMenus(rawMenus)

          // 菜单加载完成后，检查当前路由是否仍有权限
          const currentPath = route.path
          if (currentPath && currentPath.startsWith('/main/')) {
            // 将 /main/user-manage 转换为 /user-manage 形式
            const currentMenuUrl = currentPath.replace('/main', '')

            // 如果当前路由在新角色菜单下无权限，则跳转到第一个有权限的菜单
            if (!hasMenuPermission(currentMenuUrl)) {
              const firstAvailableUrl = getFirstAvailableMenuUrl()
              if (firstAvailableUrl) {
                router.push(`/main${firstAvailableUrl}`)
              }
            }
          }
        } else {
          userMenus.value = []
        }
      } catch (error) {
        userMenus.value = []
      }
    }
    
    // 获取第一个可用的菜单URL
    const getFirstAvailableMenuUrl = () => {
      if (!menuPermissions.value || menuPermissions.value.length === 0) {
        return null
      }
      
      // 递归查找第一个有URL的菜单项
      const findFirstUrl = (menuItems) => {
        for (const menu of menuItems) {
          if (menu.url) {
            return menu.url
          }
          if (menu.children && menu.children.length > 0) {
            const childUrl = findFirstUrl(menu.children)
            if (childUrl) {
              return childUrl
            }
          }
        }
        return null
      }
      
      return findFirstUrl(menuPermissions.value)
    }
    
    // 检查是否有某个菜单的权限
    const hasMenuPermission = (url) => {
      if (!menuPermissions.value || menuPermissions.value.length === 0) {
        return false
      }
      
      // 递归检查菜单权限
      const checkPermission = (menuItems, targetUrl) => {
        for (const menu of menuItems) {
          if (menu.url === targetUrl) {
            return true
          }
          if (menu.children && menu.children.length > 0) {
            if (checkPermission(menu.children, targetUrl)) {
              return true
            }
          }
        }
        return false
      }
      
      return checkPermission(menuPermissions.value, url)
    }
    
    // 获取菜单项的图标组件
    const getMenuIconComponent = (menuLabel) => {
      const iconMap = {
        '首页': HomeOutlined,
        '报告管理': FileTextOutlined,
        '团检报告': BarChartOutlined,
        '结算管理': DollarOutlined,
        '账号管理': SettingOutlined,
        // 首页子菜单
        '体检年度配置': SettingOutlined,
        // 报告管理子菜单
        '体检完成情况统计表': BarChartOutlined,
        '体检费用明细表': FileTextOutlined,
        '随访随诊明细表': ClockCircleOutlined,
        '体检套餐人数分布': BarChartOutlined,
        // 团检报告子菜单
        '团检报告生成': FileTextOutlined,
        '疾病人员统计分析': BarChartOutlined,
        '单位疾病统计分析': BankOutlined
      }
      return iconMap[menuLabel] || MenuOutlined
    }
    
    // 获取菜单项的key
    const getMenuKey = (url) => {
      if (!url) return ''
      return url.replace('/', '')
    }

    // 监听路由变化
    watch(
      () => route.path,
      (newPath) => {
        const pathSegments = newPath.split('/').filter(Boolean)
        if (pathSegments.length >= 2) {
          const menuKey = pathSegments[1]
          selectedKeys.value = [menuKey]
          
          // 设置展开的子菜单
          if (['salary-detail', 'salary-history'].includes(menuKey)) {
            openKeys.value = ['salary-management']
          } 
          else if (['federal-tax', 'provincial-tax', 'cpp-setting', 'ei-setting'].includes(menuKey)) {
            openKeys.value = ['parameter-settings']
          } 
          else if (['role-manage', 'user-manage', 'company-info'].includes(menuKey)) {
            openKeys.value = ['system-settings']
          }
        }
      },
      { immediate: true }
    )
    
    // 监听路由变化，更新菜单状态
    watch(
      () => route.path,
      () => {
        // 获取当前路由的key
        const currentPath = route.path
        const routeKey = currentPath.replace('/main/', '')
        // 检查是否是从PayRecordList页面跳转过来的
        const fromPayRecordList = sessionStorage.getItem('fromPayRecordList')
        // 如果是访问工时或明细菜单、薪资报表，清空整体记录ID
        if ((routeKey === 'employee-time' || routeKey === 'salary-detail' || routeKey === 'salary-report') && !fromPayRecordList) {
          localStorage.removeItem('currentPayRecordId')
        }
        
        // 清除跳转标记
        sessionStorage.removeItem('fromPayRecordList')
        
        updateMenuState()
      },
      { immediate: true }
    )

    // 监听菜单权限变化，更新菜单状态
    watch(
      () => menuPermissions.value,
      () => {
        updateMenuState()
      }
    )

    // 组件挂载
    onMounted(async () => {
      try {
        // 1. 加载用户菜单权限
        //loadUserMenus()
        
        // 测试数据：显示所有菜单
        userMenus.value = [
          {
            id: 1,
            label: '首页',
            url: '/home',
            children: [
              { id: 11, label: '首页', url: '/home' },
              { id: 12, label: '体检年度配置', url: '/physical-exam-config' }
            ]
          },
          {
            id: 2,
            label: '报告管理',
            url: null,
            children: [
              { id: 21, label: '体检完成情况统计表', url: '/exam-completion-stats' },
              { id: 22, label: '体检费用明细表', url: '/exam-cost-detail' },
              { id: 23, label: '随访随诊明细表', url: '/follow-up-detail' },
              { id: 24, label: '体检套餐人数分布', url: '/exam-package-distribution' }
            ]
          },
          {
            id: 3,
            label: '团检报告',
            url: null,
            children: [
              { id: 31, label: '团检报告生成', url: '/group-report-generation' },
              { id: 32, label: '疾病人员统计分析', url: '/disease-personnel-stats' },
              { id: 33, label: '单位疾病统计分析', url: '/unit-disease-stats' }
            ]
          },
          {
            id: 4,
            label: '结算管理',
            url: '/settlement',
            children: []
          },
          {
            id: 5,
            label: '账号管理',
            url: '/account',
            children: []
          }
        ]
        
        // 设置测试用户信息
        if (!localStorage.getItem('username')) {
          localStorage.setItem('username', '测试用户')
          localStorage.setItem('userId', 'test-user-001')
        }
        
        // 6. 初始化菜单状态
        updateMenuState()
      } catch (error) {
        console.log('Error initializing MainLayout:', error)
      }
    })

    return {
      collapsed,
      selectedKeys,
      openKeys,
      userInfo,
      breadcrumbItems,
      isDashboardHidden,
      companiesLoading,
      userMenus,
      menuPermissions,
      hasMenuPermissions,
      toggleCollapsed,
      handleMenuClick,
      handleLogout,
      loadUserMenus,
      sortMenus,
      getFirstAvailableMenuUrl,
      hasMenuPermission,
      getMenuIconComponent,
      getMenuKey,
      updateMenuState,
      handleOpenChange,
      handleChangePassword
    }
  }
})
</script>

<style scoped>
.main-layout {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

/* 头部样式 */
.header {
  background: #1890ff;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08);
  z-index: 10;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.header-logo {
  width: 40px;
  height: 40px;
  filter: brightness(0) invert(1);
}

.header-system-name {
  font-size: 20px;
  font-weight: 600;
  color: white;
  letter-spacing: 0.5px;
}

.header-right {
  display: flex;
  align-items: center;
}

.user-btn {
  height: 36px;
  display: flex;
  align-items: center;
  padding: 0 12px;
  border-radius: 4px;
  color: white;
  gap: 6px;
  transition: all 0.3s;
}

.user-btn:hover {
  background: rgba(255, 255, 255, 0.15);
  color: white;
}

.user-icon {
  font-size: 16px;
}

.user-name {
  font-size: 14px;
  font-weight: 400;
}

.arrow-icon {
  font-size: 10px;
  margin-left: 2px;
}

.sidebar {
  position: fixed;
  top: 60px;
  left: 0;
  bottom: 0;
  z-index: 9;
  background: #ffffff;
  border-right: 1px solid #e8e8e8;
}

.sidebar-menu {
  height: calc(100vh - 60px);
  border-right: 0;
  overflow: hidden;
  overflow-y: auto;
  scrollbar-width: none!important;
  background: #ffffff;
}

.sidebar-menu::-webkit-scrollbar {
  display: none;
}

/* 菜单项样式 */
:deep(.ant-menu-item) {
  height: 40px;
  line-height: 40px;
  margin: 4px 8px;
  border-radius: 4px;
  color: #262626;
}

:deep(.ant-menu-item:hover) {
  background: #f5f5f5;
  color: #1890ff;
}

:deep(.ant-menu-submenu-title) {
  height: 40px;
  line-height: 40px;
  margin: 4px 8px;
  border-radius: 4px;
  color: #262626;
}

:deep(.ant-menu-submenu-title:hover) {
  background: #f5f5f5;
  color: #1890ff;
}

.main-content {
  flex: 1;
  width: auto!important;
  margin-left: 210px;
  margin-top: 60px;
  display: flex;
  flex-direction: column;
  background: #ffffff;
}

:deep(.ant-menu-item-selected) {
  background-color: #e6f7ff !important;
  color: #1890ff !important;
  font-weight: 500;
}

:deep(.ant-menu-item-selected .anticon) {
  color: #1890ff !important;
}

:deep(.ant-menu-submenu-selected > .ant-menu-submenu-title) {
  color: #1890ff !important;
}

.content {
  flex: 1;
  padding: 20px;
  overflow: auto;
  background: #ffffff;
}

/* 卡片头部样式 */
:deep(.ant-card-head) {
  background: #fafafa;
  border-bottom: 1px solid #f0f0f0;
}

/* 加载页面样式 */
.loading-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - 200px);
  padding: 40px;
}

.loading-content {
  text-align: center;
}

.loading-text {
  margin-top: 16px;
  font-size: 16px;
  color: #666;
}

/* 无企业提示页面样式 */
.no-company-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - 200px);
  padding: 40px;
}

.no-company-content {
  text-align: center;
  max-width: 500px;
  padding: 60px 40px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.no-company-icon {
  font-size: 80px;
  color: #d9d9d9;
  margin-bottom: 24px;
}

.no-company-title {
  font-size: 24px;
  font-weight: 600;
  color: #262626;
  margin-bottom: 16px;
}

.no-company-message {
  font-size: 16px;
  color: #8c8c8c;
  line-height: 1.6;
  margin-bottom: 32px;
}

.refresh-btn {
  height: 40px;
  padding: 0 24px;
  font-size: 16px;
  border-radius: 6px;
}

/* 无菜单权限提示样式 */
.no-menu-permission {
  display: flex;
  align-items: center;
  justify-content: center;
  height: calc(100vh - 200px);
  padding: 20px;
}

.no-menu-content {
  text-align: center;
  background: #fafafa;
  border-radius: 12px;
  padding: 40px 30px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  max-width: 300px;
  width: 100%;
}

.no-menu-icon {
  font-size: 48px;
  color: #d9d9d9;
  margin-bottom: 16px;
}

.no-menu-text {
  font-size: 14px;
  color: #8c8c8c;
  margin: 0;
  line-height: 1.5;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .main-content {
    margin-left: 0;
  }
  
  .sidebar {
    transform: translateX(-100%);
    transition: transform 0.3s;
  }
  
  .sidebar.mobile-open {
    transform: translateX(0);
  }
  
  .no-company-content {
    padding: 40px 24px;
    margin: 0 16px;
  }
  
  .no-company-icon {
    font-size: 60px;
  }
  
  .no-company-title {
    font-size: 20px;
  }
  
  .no-company-message {
    font-size: 14px;
  }
}
</style>
