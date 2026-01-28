import axios from 'axios'
import { message } from 'ant-design-vue'

// 动态检测API地址
const getDynamicBaseURL = () => {
  // 1. 开发环境 (npm run dev, 走 Vite 代理)
  if (import.meta.env.MODE === 'development') {
    return '/api'  // Vite代理会转发到后端
  }

  // 生产环境 - 根据当前域名判断
  const currentHost = window.location.hostname

  // 域名访问 - 使用域名+端口访问后端API
  if (currentHost === 'gzt.kkbmtj.com') {
    return 'http://gzt.kkbmtj.com:39620/api'
  }

  // AWS服务器IP访问 - 后端API端口39620
  if (currentHost === '35.183.21.216' || 
      currentHost === 'localhost' || 
      currentHost === '127.0.0.1') {
    return 'http://35.183.21.216:39620/api'
  }

  // 默认使用相对路径
  return '/api'
}

// 创建axios实例
const api = axios.create({
  baseURL: 'http://localhost:5249/api', // 统一使用相对路径，通过Vite代理转发
  //baseURL: 'http://172.18.10.93:5250/api', 
  //baseURL: 'http://35.183.21.216:39620/api',
  //baseURL: getDynamicBaseURL(),
  timeout: 30000, // 增加超时时间到30秒
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器
api.interceptors.request.use(
  config => {
    // 添加token
    const token = sessionStorage.getItem('token')
    if (token && token.trim() !== '' && token !== 'null' && token !== 'undefined') {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// 响应拦截器
api.interceptors.response.use(
  response => {
    return response.data
  },
  error => {
    if (error.response) {
      const { status, data } = error.response
      
      if (status === 401) {
        // 避免重复处理
        if (!error.config || !error.config._retry) {
          const originalRequest = error.config || { _retry: false }
          
          // 标记此请求已经重试过
          originalRequest._retry = true
          
          // 清理 token
          sessionStorage.removeItem('token')
          
          // 只有在非登录页面时才显示错误信息和跳转
          if (!window.location.pathname.includes('/login')) {
            // 避免重复显示错误消息
            if (!error.config?._errorShown) {
              message.error('Login expired, please re-login')
              if (error.config) error.config._errorShown = true
            }
            
            // 延迟跳转，让用户看到错误提示
            setTimeout(() => {
              // 使用 window.location 而不是 router 来确保完全刷新
              window.location.href = '/login'
            }, 1500)
          }
        }
      }
    } 
    
    return Promise.reject(error)
  }
)

// 用户相关API
export const userAPI = {
  // 登录
  login: (data) => api.post('/Auth/login', data),
  
  // 登出
  logout: () => api.post('/Auth/logout'),
  
  // 获取用户列表（分页）
  getUsers: (params) => api.get('/User/GetUsers', { params }),
  
  // 创建新用户
  createUser: (data) => api.post('/User/CreateUser', data),
  
  // 更新用户信息
  updateUser: (id, data) => api.post('/User/UpdateUser', data, { params: { id } }),
  
  // 删除用户
  deleteUser: (userId) => api.post('/User/DeleteUser', null, { params: { userId } }),
  
  // 获取用户详情
  getUserDetail: (id) => api.get('/User/GetUserDetail', { params: { id } }),
  
  // 重置密码
  resetPassword: (userId) => api.post('/User/ResetPassword', null, { params: { userId } }),
  
  // 修改密码
  changePassword: (userId, data) => api.post('/User/ChangePassword', data, { params: { userId } }),
  
  // 获取用户所属企业列表
  getUserEnterprises: (userId) => api.get('/User/GetUserEnterprises', { params: { userId } }),
  
  // 分配企业给用户
  assignEnterprisesToUser: (userId, enterpriseIds) => api.post('/User/AssignEnterprisesToUser', enterpriseIds, { params: { userId } }),
  
  // 获取用户的角色列表
  getUserRoles: (userId) => api.get('/User/GetUserRoles', { params: { userId } }),
  
  // 分配角色给用户
  assignRolesToUser: (userId, roleIds) => api.post('/User/AssignRolesToUser', roleIds, { params: { userId } }),
  
  // 移除用户的角色
  removeRoleFromUser: (userId, roleId) => api.post('/User/RemoveRoleFromUser', null, { params: { userId, roleId } })
}

// 员工相关API
export const employeeAPI = {
  // 获取员工列表（分页查询）
  getEmployees: (params) => api.get('/Employee/GetEmployees', { params }),
  
  // 创建新员工
  createEmployee: (data) => api.post('/Employee/CreateEmployee', data),
  
  // 更新员工信息
  updateEmployee: (id, data) => api.post('/Employee/UpdateEmployee', data, { params: { id } }),
  
  // 删除员工
  deleteEmployee: (id) => api.post('/Employee/DeleteEmployee', null, { params: { id } }),
  
  // 获取员工详情
  getEmployeeDetail: (id) => api.get('/Employee/GetEmployeeDetail', { params: { id } }),
  
  // 根据社会保险号码获取人员信息
  getPeopleInfoBySocialSecurityNumber: (socialSecurityNumber) => api.get('/Employee/GetPeopleInfoBySocialSecurityNumber', { params: { socialSecurityNumber } }),
  
  // 批量导入员工信息
  batchImportEmployees: (formData) => api.post('/Employee/BatchImportEmployees', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  }),

  // 导出员工列表
  exportEmployees: (params) => api.post('/Employee/ExportEmployees', params, { responseType: 'blob' }),
  
  // 获取企业主人员列表
  getEnterpriseOwners: (enterpriseId) => api.get('/Employee/GetEnterpriseOwners', { params: { enterpriseId } }),
  
  // 确认导入员工（处理重复人员）
  confirmImportEmployees: (data) => api.post('/Employee/ConfirmImportEmployees', data),
}

// 薪资相关API
export const salaryAPI = {
  // 根据工资整体记录ID获取工资录入信息列表
  getPayInfoList: (params) => api.get('/PayInfo/GetPayInfoList', { params }),
  
  // 根据ID获取工资录入信息详情
  getPayInfo: (id) => api.get('/PayInfo/GetPayInfo', { params: { id } }),
  
  // 更新工资录入信息
  updatePayInfo: (data) => api.post('/PayInfo/UpdatePayInfo', data),
  
  // 更新工资录入审核状态
  updatePayInfoAuditStatus: (data) => api.post('/PayInfo/UpdatePayInfoAuditStatus', data),
  
  // 批量更新工资录入审核状态（同时计算工资明细）
  batchUpdatePayInfoAuditStatus: (allPayRecordId, auditStatus) => api.post('/PayInfo/BatchUpdatePayInfoAuditStatus', null, { 
    params: { allPayRecordId, auditStatus } 
  }),
  
  // 根据工资录入信息计算并创建工资明细
  calculatePayDetail: (payInfoId) => api.post('/PayInfo/CalculatePayDetail', null, { params: { payInfoId } }),
  
  // 批量计算并创建工资明细
  batchCalculatePayDetail: (allPayRecordId) => api.post('/PayInfo/BatchCalculatePayDetail', null, { params: { allPayRecordId } }),
  
  // 更新工资明细确认状态
  updatePayDetailConfirmStatus: (data) => api.post('/PayInfo/UpdatePayDetailConfirmStatus', data),
  
  // 更新工资明细分发状态
  updatePayDetailDistributionStatus: (data) => api.post('/PayInfo/UpdatePayDetailDistributionStatus', data),
  
  // 获取历史工资记录列表
  getSumRecordList: (params) => api.get('/PayInfo/GetSumRecordList', { params }),
  
  // 创建历史工资记录
  createSumRecord: (data) => api.post('/PayInfo/CreateSumRecord', data),
  
  // 导入历史工资记录Excel数据
  importSumRecordFromExcel: (formData) => api.post('/PayInfo/ImportSumRecordFromExcel', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  }),
  
  // 批量导入工资录入信息Excel数据
  importPayInfoFromExcel: (formData) => api.post('/PayInfo/ImportPayInfoFromExcel', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 报表相关API
export const reportAPI = {
  // 生成Register报告
  generateRegisterReport: (params) => api.get('/Report/GenerateRegisterReport', { params, responseType: 'blob' }),
  
  // 生成Journal Entry报告
  generateJournalEntryReport: (params) => api.get('/Report/GenerateJournalEntryReport', { params, responseType: 'blob' }),
  
  // 生成Payroll Register报告
  generatePayrollRegisterReport: (params) => api.get('/Report/GeneratePayrollRegisterReport', { params, responseType: 'blob' }),
  
  // 生成报告（通用方法）
  generateReport: (data) => api.post('/Report/GenerateReport', data, { responseType: 'blob' }),
  
  // 获取支持的报告类型列表
  getSupportedReportTypes: () => api.get('/Report/GetSupportedReportTypes')
}

// 参数设置相关API
export const parameterAPI = {
  // 上传税率PDF文件
  uploadTaxPdf: (formData) => api.post('/TaxPdfUpload/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  }),
  
  // 将PDF转换为Excel
  convertPdfToExcel: (formData) => api.post('/TaxPdfUpload/convert-to-excel', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  }),
  
  // 分页查询新CPP税表
  queryNewCppTax: (params) => api.get('/TaxPdfUpload/QueryNewCppTax', { params }),
  
  // 分页查询新EI税表
  queryNewEiTax: (params) => api.get('/TaxPdfUpload/QueryNewEiTax', { params }),
  
  // 分页查询新联邦税表
  queryNewFederalTax: (params) => api.get('/TaxPdfUpload/QueryNewFederalTax', { params }),
  
  // 分页查询新省级税表
  queryNewProvincialTax: (params) => api.get('/TaxPdfUpload/QueryNewProvincialTax', { params }),
  
  // 分页查询CPP税表
  queryCppTax: (params) => api.get('/TaxPdfUpload/QueryCppTax', { params }),
  
  // 分页查询CPP2税表
  queryCpp2Tax: (params) => api.get('/TaxPdfUpload/QueryCpp2Tax', { params }),
  
  // 分页查询EI税表
  queryEiTax: (params) => api.get('/TaxPdfUpload/QueryEiTax', { params }),
  
  // 分页查询联邦税表
  queryFederalTax: (params) => api.get('/TaxPdfUpload/QueryFederalTax', { params }),
  
  // 分页查询省级税表
  queryProvincialTax: (params) => api.get('/TaxPdfUpload/QueryProvincialTax', { params })
}

// 角色管理API
export const roleAPI = {
  getRoles: (params) => api.get('/Role/GetRoles', { params }),
  createRole: (data) => api.post('/Role/CreateRole', data),
  updateRole: (id, data) => {
    return api.post('/Role/UpdateRole', data,{params:{id}})
  },
  deleteRole: (roleId) => api.post('/Role/DeleteRole', null, { params: { roleId } }),
  getRoleDetail: (id) => api.get('/Role/GetRoleDetail', { params: { id } }),
  getRoleMenus: (roleId) => api.get('/Role/GetRoleMenus', { params: { roleId } }),
  assignMenusToRole: (roleId, menuIds) => api.post('/Role/AssignMenusToRole', menuIds, { params: { roleId } }),
  getRoleUsers: (roleId) => api.get('/Role/GetRoleUsers', { params: { roleId } }),
  assignUsersToRole: (data) => api.post('/Role/AssignUsersToRole', data),
  // 获取所有菜单列表
  getAllMenus: () => api.get('/Role/GetAllMenus'),
  // 获取当前登录用户的菜单列表
  getCurrentUserMenus: () => api.get('/Role/GetCurrentUserMenus')
}

// 基础数据API
export const basicDataAPI = {
  // 获取所有支付周期
  getPaymentCycles: () => api.get('/BasicData/GetAllPaymentCycles'),
  
  // 获取所有人员类型
  getPersonTypes: () => api.get('/BasicData/GetAllPersonTypes'),
  
  // 获取所有省份
  getProvinces: () => api.get('/BasicData/GetAllProvinces'),
  
  // 获取所有基础数据
  getAllBasicData: () => api.get('/BasicData/GetAllBasicData'),
  
  // 切换系统语言
  switchLanguage: (languageCode) => api.post('/BasicData/SwitchLanguage', { LanguageCode: languageCode }),
  
  // 获取支持的语言列表
  getSupportedLanguages: () => api.get('/BasicData/GetSupportedLanguages'),
  
  // 获取当前语言
  getCurrentLanguage: () => api.get('/BasicData/GetCurrentLanguage')
}

// 企业管理API
export const enterpriseAPI = {
  // 获取企业列表
  getEnterprises: (params) => api.get('/Enterprise/GetEnterprises', { params }),
  
  // 创建企业
  createEnterprise: (data) => api.post('/Enterprise/CreateEnterprise', data),
  
  // 更新企业
  updateEnterprise: (id, data) => api.post('/Enterprise/UpdateEnterprise', data, { params: { id } }),
  
  // 删除企业
  deleteEnterprise: (id) => api.post('/Enterprise/DeleteEnterprise', null, { params: { id } }),
  
  // 获取企业详情
  getEnterpriseDetail: (id) => api.get('/Enterprise/GetEnterpriseDetail', { params: { id } }),
  
  // 分配企业给用户
  assignEnterprisesToUser: (data) => api.post('/Enterprise/AssignEnterprisesToUser', data)
}

// 工资整体记录相关API
export const allPayRecordAPI = {
  // 获取企业支付周期信息
  getEnterprisePaymentCycleInfo: (enterpriseId) => api.get('/AllPayRecord/GetEnterprisePaymentCycleInfo', { 
    params: { enterpriseId } 
  }),
  
  // 创建工资整体记录
  createAllPayRecord: (data) => api.post('/AllPayRecord/CreateAllPayRecord', data),
  
  // 获取工资整体记录详情
  getAllPayRecord: (id) => api.get('/AllPayRecord/GetAllPayRecord', { params: { id } }),
  
  // 获取企业的工资整体记录列表
  getAllPayRecordsByEnterprise: (params) => api.get('/AllPayRecord/GetAllPayRecordsByEnterprise', { params }),
  
  // 检查工资整体记录是否可以修改
  checkCanUpdate: (id) => api.get('/AllPayRecord/CheckCanUpdate', { params: { id } }),
  
  // 更新工资整体记录
  updateAllPayRecord: (data, forceUpdate = false) => api.post('/AllPayRecord/UpdateAllPayRecord', data, { 
    params: { forceUpdate } 
  }),
  
  // 检查工资整体记录是否可以删除
  checkCanDelete: (id) => api.get('/AllPayRecord/CheckCanDelete', { params: { id } }),
  
  // 删除工资整体记录
  deleteAllPayRecord: (id) => api.post('/AllPayRecord/DeleteAllPayRecord', null, { params: { id } }),
  
  // 获取企业最近一次工资整体记录
  getLatestAllPayRecord: (enterpriseId) => api.get('/AllPayRecord/GetLatestAllPayRecord', { 
    params: { enterpriseId } 
  }),

  // 更新工资整体记录分发状态
  updateDistributionStatus:(data) => api.post('/AllPayRecord/UpdateDistributionStatus', data)
}

// 税表CRUD相关API
export const taxAPI = {
  // ===== 新CPP税表CRUD =====
  // 创建新CPP税表记录
  createNewCppTax: (data) => api.post('/TaxCrud/CreateNewCppTax', data),
  
  // 更新新CPP税表记录
  updateNewCppTax: (data) => api.post('/TaxCrud/UpdateNewCppTax', data),
  
  // 删除新CPP税表记录（支持批量）
  deleteNewCppTax: (ids) => api.post('/TaxCrud/DeleteNewCppTax', { ids }),

  // ===== 新EI税表CRUD =====
  // 创建新EI税表记录
  createNewEiTax: (data) => api.post('/TaxCrud/CreateNewEiTax', data),
  
  // 更新新EI税表记录
  updateNewEiTax: (data) => api.post('/TaxCrud/UpdateNewEiTax', data),
  
  // 删除新EI税表记录（支持批量）
  deleteNewEiTax: (ids) => api.post('/TaxCrud/DeleteNewEiTax', { ids }),
  
  // ===== 新联邦税表CRUD =====
  // 创建新联邦税表记录
  createNewFederalTax: (data) => api.post('/TaxCrud/CreateNewFederalTax', data),
  
  // 更新新联邦税表记录
  updateNewFederalTax: (data) => api.post('/TaxCrud/UpdateNewFederalTax', data),
  
  // 删除新联邦税表记录（支持批量）
  deleteNewFederalTax: (ids) => api.post('/TaxCrud/DeleteNewFederalTax', { ids }),
  
  // ===== 新省级税表CRUD =====
  // 创建新省级税表记录
  createNewProvincialTax: (data) => api.post('/TaxCrud/CreateNewProvincialTax', data),
  
  // 更新新省级税表记录
  updateNewProvincialTax: (data) => api.post('/TaxCrud/UpdateNewProvincialTax', data),
  
  // 删除新省级税表记录（支持批量）
  deleteNewProvincialTax: (ids) => api.post('/TaxCrud/DeleteNewProvincialTax', { ids }),

  // ===== CPP税表CRUD =====
  // 创建CPP税表记录
  createCppTax: (data) => api.post('/TaxCrud/CreateCppTax', data),
  
  // 更新CPP税表记录
  updateCppTax: (data) => api.post('/TaxCrud/UpdateCppTax', data),
  
  // 删除CPP税表记录（支持批量）
  deleteCppTax: (ids) => api.post('/TaxCrud/DeleteCppTax', { ids }),

  // ===== CPP2税表CRUD =====
  // 创建CPP2税表记录
  createCpp2Tax: (data) => api.post('/TaxCrud/CreateCpp2Tax', data),
  
  // 更新CPP2税表记录
  updateCpp2Tax: (data) => api.post('/TaxCrud/UpdateCpp2Tax', data),
  
  // 删除CPP2税表记录（支持批量）
  deleteCpp2Tax: (ids) => api.post('/TaxCrud/DeleteCpp2Tax', { ids }),
  
  // ===== EI税表CRUD =====
  // 创建EI税表记录
  createEiTax: (data) => api.post('/TaxCrud/CreateEiTax', data),
  
  // 更新EI税表记录
  updateEiTax: (data) => api.post('/TaxCrud/UpdateEiTax', data),
  
  // 删除EI税表记录（支持批量）
  deleteEiTax: (ids) => api.post('/TaxCrud/DeleteEiTax', { ids }),
  
  // ===== 联邦税表CRUD =====
  // 创建联邦税表记录
  createFederalTax: (data) => api.post('/TaxCrud/CreateFederalTax', data),
  
  // 更新联邦税表记录
  updateFederalTax: (data) => api.post('/TaxCrud/UpdateFederalTax', data),
  
  // 删除联邦税表记录（支持批量）
  deleteFederalTax: (ids) => api.post('/TaxCrud/DeleteFederalTax', { ids }),
  
  // ===== 省级税表CRUD =====
  // 创建省级税表记录
  createProvincialTax: (data) => api.post('/TaxCrud/CreateProvincialTax', data),
  
  // 更新省级税表记录
  updateProvincialTax: (data) => api.post('/TaxCrud/UpdateProvincialTax', data),
  
  // 删除省级税表记录（支持批量）
  deleteProvincialTax: (ids) => api.post('/TaxCrud/DeleteProvincialTax', { ids })
}

export default api
