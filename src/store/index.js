import { createStore } from 'vuex'

const store = createStore({
  state: {
    user: {
      id: null,
      username: '',
      realName: '',
      roles: [],
      permissions: []
    },
    token: sessionStorage.getItem('token') || '',
    collapsed: false,
    selectedCompany: localStorage.getItem('selectedCompany') || '',
    companies: [],
    // 工时编辑状态检查函数（由EmployeeTime组件注册）
    employeeTimeEditChecker: null
  },
  
  mutations: {
    SET_TOKEN(state, token) {
      state.token = token
      sessionStorage.setItem('token', token)
    },
    
    CLEAR_TOKEN(state) {
      state.token = ''
      sessionStorage.removeItem('token')
    },
    
    SET_USER_INFO(state, userInfo) {
      // 确保字段名一致性
      const normalizedUserInfo = {
        userId: userInfo.userId,
        userName: userInfo.userName,
        token: userInfo.token 
      }
      state.user = { ...state.user, ...normalizedUserInfo }
    },
    
    CLEAR_USER_INFO(state) {
      state.user = {
        userId: null,
        userName: '',
        token: ''
      }
    },
    
    SET_COLLAPSED(state, collapsed) {
      state.collapsed = collapsed
    },
    
    SET_SELECTED_COMPANY(state, company) {
      state.selectedCompany = company
      localStorage.setItem('selectedCompany', company)
    },
    
    SET_COMPANIES(state, companies) {
      state.companies = companies
    },
    
    // 设置工时编辑状态检查函数
    SET_EMPLOYEE_TIME_EDIT_CHECKER(state, checker) {
      state.employeeTimeEditChecker = checker
    }
  },
  
  actions: {
    // 登录
    async login({ commit }, { token, userData }) {
      try {
        if (!token) {
          throw new Error('Login failed: token not obtained')
        }
        
        // 保存 token 到本地存储
        commit('SET_TOKEN', token)
        
        // 直接从登录响应中获取用户信息
        if (userData) {
          const userInfo = {
            userId: userData.userId,
            userName: userData.userName,
            token: userData.token 
          }
          
          commit('SET_USER_INFO', userInfo)
          return { success: true }
        } else {
          throw new Error('Login failed: user information not obtained')
        }
      } catch (error) {
        commit('CLEAR_TOKEN')
        commit('CLEAR_USER_INFO')
        return { 
          success: false, 
          message: error.message || 'Login failed, please try again later' 
        }
      }
    },
    
    // 登出
    async logout({ commit }) {
      try {
        // 清理 store 状态
        commit('CLEAR_TOKEN')
        commit('CLEAR_USER_INFO')
        commit('SET_COMPANIES', [])
        
        // 清理 localStorage（token 已改为 sessionStorage，这里保留以兼容旧版本缓存）
        localStorage.removeItem('token')
        localStorage.removeItem('userInfo')
        localStorage.removeItem('selectedCompany')
        // 保留记住的用户信息，以便下次登录时自动填充
        
        // 清理 sessionStorage
        sessionStorage.clear()
        
        return { success: true }
      } catch (error) {
        // 即使出错也继续执行，确保状态被清除
        return { success: false, error: error.message }
      }
    },
    
    // 切换侧边栏
    toggleCollapsed({ commit }) {
      commit('SET_COLLAPSED', !this.state.collapsed)
    },
    
    // 选择企业
    selectCompany({ commit }, company) {
      commit('SET_SELECTED_COMPANY', company)
    },
    
    // 注册工时编辑状态检查函数
    registerEmployeeTimeEditChecker({ commit }, checker) {
      commit('SET_EMPLOYEE_TIME_EDIT_CHECKER', checker)
    },
    
    // 注销工时编辑状态检查函数
    unregisterEmployeeTimeEditChecker({ commit }) {
      commit('SET_EMPLOYEE_TIME_EDIT_CHECKER', null)
    }
  },
  
  getters: {
    isLoggedIn: state => !!state.token,
    userInfo: state => state.user,
    isCollapsed: state => state.collapsed,
    currentCompany: state => state.selectedCompany,
    employeeTimeEditChecker: state => state.employeeTimeEditChecker
  }
})

export default store
