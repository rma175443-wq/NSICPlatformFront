/**
 * 工具函数库
 */

// 格式化货币
export const formatCurrency = (amount, currency = 'CAD', locale = 'en-CA') => {
  if (amount === null || amount === undefined) return '-'
  
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount)
}

// 格式化百分比
export const formatPercentage = (value, decimals = 2) => {
  if (value === null || value === undefined) return '-'
  return `${(value * 100).toFixed(decimals)}%`
}

// 格式化日期
export const formatDate = (date, format = 'YYYY-MM-DD') => {
  if (!date) return '-'
  
  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  const seconds = String(d.getSeconds()).padStart(2, '0')
  
  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds)
}

// 格式化文件大小
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// 深拷贝
export const deepClone = (obj) => {
  if (obj === null || typeof obj !== 'object') return obj
  if (obj instanceof Date) return new Date(obj.getTime())
  if (obj instanceof Array) return obj.map(item => deepClone(item))
  if (typeof obj === 'object') {
    const clonedObj = {}
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        clonedObj[key] = deepClone(obj[key])
      }
    }
    return clonedObj
  }
}

// 防抖函数
export const debounce = (func, wait, immediate = false) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      timeout = null
      if (!immediate) func(...args)
    }
    const callNow = immediate && !timeout
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
    if (callNow) func(...args)
  }
}

// 节流函数
export const throttle = (func, limit) => {
  let inThrottle
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

// 生成UUID
export const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

// 验证邮箱
export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}

// 验证手机号（加拿大格式）
export const validatePhone = (phone) => {
  const re = /^(\+1|1)?[-.\s]?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})$/
  return re.test(phone)
}

// 验证社会保险号（SIN）
export const validateSIN = (sin) => {
  // 移除所有非数字字符
  const digits = sin.replace(/\D/g, '')
  
  // 检查长度
  if (digits.length !== 9) return false
  
  // Luhn算法验证
  let sum = 0
  for (let i = 0; i < 9; i++) {
    let digit = parseInt(digits[i])
    if (i % 2 === 1) {
      digit *= 2
      if (digit > 9) {
        digit = Math.floor(digit / 10) + (digit % 10)
      }
    }
    sum += digit
  }
  
  return sum % 10 === 0
}

// 计算年龄
export const calculateAge = (birthDate) => {
  const today = new Date()
  const birth = new Date(birthDate)
  let age = today.getFullYear() - birth.getFullYear()
  const monthDiff = today.getMonth() - birth.getMonth()
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--
  }
  
  return age
}

// 计算工作年限
export const calculateWorkYears = (hireDate) => {
  const today = new Date()
  const hire = new Date(hireDate)
  const diffTime = Math.abs(today - hire)
  const diffYears = Math.floor(diffTime / (1000 * 60 * 60 * 24 * 365.25))
  return diffYears
}

// 加拿大省份列表
export const CANADIAN_PROVINCES = [
  { code: 'AB', name: 'Alberta', nameCN: '阿尔伯塔省' },
  { code: 'BC', name: 'British Columbia', nameCN: '不列颠哥伦比亚省' },
  { code: 'MB', name: 'Manitoba', nameCN: '马尼托巴省' },
  { code: 'NB', name: 'New Brunswick', nameCN: '新不伦瑞克省' },
  { code: 'NL', name: 'Newfoundland and Labrador', nameCN: '纽芬兰和拉布拉多省' },
  { code: 'NS', name: 'Nova Scotia', nameCN: '新斯科舍省' },
  { code: 'ON', name: 'Ontario', nameCN: '安大略省' },
  { code: 'PE', name: 'Prince Edward Island', nameCN: '爱德华王子岛省' },
  { code: 'QC', name: 'Quebec', nameCN: '魁北克省' },
  { code: 'SK', name: 'Saskatchewan', nameCN: '萨斯喀彻温省' },
  { code: 'NT', name: 'Northwest Territories', nameCN: '西北地区' },
  { code: 'NU', name: 'Nunavut', nameCN: '努纳武特地区' },
  { code: 'YT', name: 'Yukon', nameCN: '育空地区' }
]

// 税务计算相关
export const TAX_CALCULATIONS = {
  // 计算联邦税
  calculateFederalTax: (income, taxBrackets) => {
    let tax = 0
    let remainingIncome = income
    
    for (const bracket of taxBrackets) {
      if (remainingIncome <= 0) break
      
      const taxableAmount = Math.min(remainingIncome, bracket.max - bracket.min)
      tax += taxableAmount * bracket.rate
      remainingIncome -= taxableAmount
    }
    
    return tax
  },
  
  // 计算CPP缴费
  calculateCPP: (income, maxPensionableEarnings, basicExemption, rate) => {
    const pensionableIncome = Math.min(income, maxPensionableEarnings) - basicExemption
    return Math.max(0, pensionableIncome * rate)
  },
  
  // 计算EI缴费
  calculateEI: (income, maxInsurableEarnings, rate) => {
    const insurableIncome = Math.min(income, maxInsurableEarnings)
    return insurableIncome * rate
  }
}

// 导出Excel文件
export const exportToExcel = (data, filename = 'export.xlsx') => {
  // 这里可以集成 xlsx 库来实现Excel导出
  console.log('Export to Excel:', filename, data)
}

// 导出PDF文件
export const exportToPDF = (element, filename = 'export.pdf') => {
  // 这里可以集成 jsPDF 库来实现PDF导出
  console.log('Export to PDF:', filename, element)
}

// 本地存储工具
export const storage = {
  set: (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
      console.error('Storage set error:', error)
    }
  },
  
  get: (key, defaultValue = null) => {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : defaultValue
    } catch (error) {
      console.error('Storage get error:', error)
      return defaultValue
    }
  },
   
  remove: (key) => {
    try {
      localStorage.removeItem(key)
    } catch (error) {
      console.error('Storage remove error:', error)
    }
  },
  
  clear: () => {
    try {
      localStorage.clear()
    } catch (error) {
      console.error('Storage clear error:', error)
    }
  }
}
