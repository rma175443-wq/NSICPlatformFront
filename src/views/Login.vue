<template>
  <div class="login-container">
    <!-- 登录框 -->
    <div class="login-box">
      <!-- 左侧蓝色区域 -->
      <div class="login-left">
        <div class="left-content">
          <!-- 顶部logo和标题 -->
          <div class="logo-section">
            <img :src="logoImg" alt="Logo" class="main-logo" />
            <div class="system-title-wrapper">
              <div class="system-subtitle">南山区医疗集团</div>
              <div class="system-title">体检数据互通平台</div>
            </div>
          </div>
        </div>
      </div>
      <!-- 右侧表单区域 -->
      <div class="login-right">
        <div class="form-container">
          <!-- 表单头部 -->
          <div class="form-header">
            <div class="form-title">用户登录 <span class="title-divider">USER LOGIN</span></div>
          </div>
          
          <!-- 登录表单 -->
          <a-form
            ref="formRef"
            :model="loginForm"
            :rules="rules"
            @finish="handleLogin"
            class="login-form"
            :label-col="{ span: 0 }"
            :wrapper-col="{ span: 24 }"
          >
            <a-form-item name="username">
              <a-input
                ref="usernameRef"
                v-model:value="loginForm.username"
                placeholder="请输入账号"
                size="large"
                autocomplete="new-username"
                name="login-username"
                @keydown.enter="handleEnterKey('username')"
              >
                <template #prefix>
                  <UserOutlined class="input-icon" />
                </template>
              </a-input>
            </a-form-item>
            
            <a-form-item name="password">
              <a-input-password
                ref="passwordRef"
                v-model:value="loginForm.password"
                placeholder="请输入密码"
                size="large"
                autocomplete="new-password"
                name="login-password"
                @keydown.enter="handleLogin"
              >
                <template #prefix>
                  <LockOutlined class="input-icon" />
                </template>
              </a-input-password>
            </a-form-item>
            
            <!-- 记住我和忘记密码 -->
            <div class="form-options">
              <a-checkbox 
                v-model:checked="loginForm.remember"
                @change="handleRememberChange"
              >
                记住我
              </a-checkbox>
              <a class="forgot-password" @click="handleForgotPassword">忘记密码？</a>
            </div>
            
            <!-- 登录按钮 -->
            <a-form-item>
              <a-button
                type="primary"
                html-type="submit"
                size="large"
                :loading="loading"
                class="login-button"
              >
                登录
              </a-button>
            </a-form-item>
          </a-form>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { defineComponent, ref, reactive, onMounted, nextTick } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { UserOutlined, LockOutlined } from '@ant-design/icons-vue'
import { userAPI } from '@/api'

// 导入图片资源
import logoImg from '@/assets/images/LoginLogo.svg'
import illustrationImg from '@/assets/images/LoginLeft.png'

export default defineComponent({
  name: 'Login',
  components: {
    UserOutlined,
    LockOutlined
  },
  setup() {
    const store = useStore()
    const router = useRouter()
    
    const formRef = ref()
    const usernameRef = ref()
    const passwordRef = ref()
    const loading = ref(false)
    
    // 从localStorage读取记住的用户信息
    const loadRememberedUser = () => {
      try {
        const saved = localStorage.getItem('rememberedUser')
        if (saved) {
          const { username, password } = JSON.parse(saved)
          return { username, password, remember: true }
        }
      } catch (e) {
        console.log('读取保存的登录信息失败:', e)
      }
      return { username: '', password: '', remember: false }
    }
    
    const loginForm = reactive({
      ...loadRememberedUser()
    })
    
    // 验证规则
    const rules = {
      username: [
        { required: true, message: '请输入账号', trigger: 'blur' }
      ],
      password: [
        { required: true, message: '请输入密码', trigger: 'blur' }
      ]
    }
    
    // 处理回车键
    const handleEnterKey = async (currentField) => {
      try {
        if (currentField === 'username' && loginForm.username.trim()) {
          await formRef.value.validateFields(['username'])
          passwordRef.value.focus()
        }
      } catch (error) {
        // 验证失败
      }
    }
    
    // 处理记住我变化
    const handleRememberChange = (e) => {
      loginForm.remember = e.target.checked
      if (!e.target.checked) {
        localStorage.removeItem('rememberedUser')
      }
    }
    
    // 处理忘记密码
    const handleForgotPassword = () => {
      message.info('请联系管理员重置密码')
    }
    
    // 获取第一个可用的路由
    const getFirstAvailableRoute = (menus) => {
      if (!menus || !Array.isArray(menus) || menus.length === 0) {
        return '/main/employee-info'
      }
      
      const findFirstUrl = (menuItems) => {
        for (const menu of menuItems) {
          if (menu.url) {
            return `/main${menu.url}`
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
      
      const firstUrl = findFirstUrl(menus)
      return firstUrl || '/main/employee-info'
    }

    // Base64 编码函数
    const encodeBase64 = (str) => {
      try {
        return btoa(unescape(encodeURIComponent(str)))
      } catch (e) {
        return ''
      }
    }
    
    // 登录处理
    // const handleLogin = async () => {
    //   try {
    //     await formRef.value.validate()
    //     loading.value = true
        
    //     const loginData = {
    //       Account: loginForm.username,
    //       EncryptedPassword: loginForm.username.toLowerCase() === 'admin' 
    //         ? loginForm.password 
    //         : encodeBase64(loginForm.password)
    //     }
        
    //     const response = await userAPI.login(loginData)
        
    //     if (response && response.success && response.data) {
    //       const token = response.data.token
    //       const userData = response.data
          
    //       localStorage.setItem('userId', userData.userId)
    //       localStorage.setItem('username', userData.userName)
          
    //       if (userData.menus && Array.isArray(userData.menus)) {
    //         localStorage.setItem('userMenus', JSON.stringify(userData.menus))
    //       }
          
    //       if (loginForm.remember) {
    //         localStorage.setItem('rememberedUser', JSON.stringify({
    //           username: loginForm.username,
    //           password: loginForm.password
    //         }))
    //       } else {
    //         localStorage.removeItem('rememberedUser')
    //       }
          
    //       const loginResult = await store.dispatch('login', { token, userData })
          
    //       if (loginResult && loginResult.success) {
    //         message.success('登录成功')
    //         const firstAvailableRoute = getFirstAvailableRoute(userData.menus)
    //         router.push(firstAvailableRoute)
    //       } else {
    //         throw new Error(loginResult?.message || '登录失败')
    //       }
    //     } else {
    //       const errorMessage = response?.message || '账号或密码错误'
    //       throw new Error(errorMessage)
    //     }
    //   } catch (error) {
    //     if (error.response) {
    //       const { status, data } = error.response
    //       if (status === 401) {
    //         message.error(data?.message || '未授权')
    //       } else if (status === 400) {
    //         message.error(data?.message || '输入信息有误')
    //       } else {
    //         message.error(data?.message || '登录异常，请稍后重试')
    //       }
    //     } else if (error.request) {
    //       message.error('网络连接异常，请检查网络设置')
    //     } else {
    //       message.error(error.message || '登录异常，请稍后重试')
    //     }
    //   } finally {
    //     loading.value = false
    //   }
    // }

    //登录测试
    const handleLogin = async () => {
      try {
        await formRef.value.validate()
        loading.value = true
        
        // 模拟登录成功，设置token
        sessionStorage.setItem('token', 'mock-token-' + Date.now())
        
        message.success('登录成功')
        
        // 跳转到首页
        setTimeout(() => {
          loading.value = false
          router.push('/main/home')
        }, 500)
        
      } catch (error) {
        console.log('登录验证失败:', error)
        loading.value = false
      }
    }
    
    // 组件挂载时初始化
    onMounted(() => {
      const savedUser = loadRememberedUser()
      if (savedUser.username) {
        loginForm.username = savedUser.username
        loginForm.password = savedUser.password
        loginForm.remember = true
        nextTick(() => {
          passwordRef.value?.focus()
        })
      } else {
        nextTick(() => {
          usernameRef.value?.focus()
        })
      }
    })
    
    return {
      formRef,
      usernameRef,
      passwordRef,
      loading,
      loginForm,
      rules,
      logoImg,
      illustrationImg,
      handleLogin,
      handleEnterKey,
      handleRememberChange,
      handleForgotPassword
    }
  }
})
</script>

<style scoped>
/* 登录容器 */
.login-container {
  height: 100vh;
  width: 100vw;
  background-image: url('@/assets/images/login_bgc.svg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  padding: 20px;
}

/* 登录框容器 - 使用vw单位实现等比例缩放 */
.login-box {
  width: 45vw;
  min-width: 550px;
  max-width: 650px;
  aspect-ratio: 16 / 11;
  display: flex;
  background: white;
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  overflow: hidden;
  transform-origin: center;
}

/* 左侧蓝色区域 */
.login-left {
  width: 40%;
  height: 100%;
  /* background: linear-gradient(180deg, #4A9EFF 0%, #1E7FE8 100%); */
  background-image: url('@/assets/images/LoginLeft.png');
  background-size: contain;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.left-content {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding: 10% 6%;
  position: relative;
}

.logo-section {
  text-align: center;
  width: 100%;
}

.main-logo {
  width: 20%;
  max-width: 90px;
  min-width: 65px;
  height: auto;
  margin-bottom: 10%;
}

.system-title-wrapper {
  color: white;
  text-align: center;
}

.system-subtitle {
  font-size: clamp(12px, 1.2vw, 18px);
  font-weight: 400;
  margin-bottom: 10px;
  opacity: 0.95;
}

.system-title {
  font-size: clamp(18px, 2vw, 24px);
  font-weight: 600;
  margin: 0;
  letter-spacing: 1px;
}

/* 右侧表单区域 */
.login-right {
  flex: 1;
  height: 100%;
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 5%;
  box-sizing: border-box;
}

.form-container {
  width: 100%;
  max-width: 380px;
}

.form-header {
  margin-bottom: 16%;
  text-align: left;
}

.form-title {
  font-size: clamp(16px, 1.5vw, 20px);
  font-weight: 600;
  color: #666;
  margin: 0;
}

.title-divider {
  font-size: clamp(12px, 1vw, 14px);
  font-weight: 400;
  color: #999;
  margin-left: 8px;
}

/* 表单样式 */
.login-form {
  width: 100%;
}

.login-form :deep(.ant-form-item) {
  margin-bottom: clamp(16px, 2.5vh, 24px);
}

.login-form :deep(.ant-input-affix-wrapper),
.login-form :deep(.ant-input-password) {
  height: clamp(40px, 5vh, 48px);
  border-radius: 4px;
  border: 1px solid #e0e0e0;
  transition: all 0.3s;
  font-size: clamp(13px, 1vw, 14px);
}

.login-form :deep(.ant-input-affix-wrapper:hover),
.login-form :deep(.ant-input-password:hover) {
  border-color: #4A9EFF;
}

.login-form :deep(.ant-input-affix-wrapper:focus),
.login-form :deep(.ant-input-affix-wrapper-focused),
.login-form :deep(.ant-input-password:focus) {
  border-color: #4A9EFF;
  box-shadow: 0 0 0 2px rgba(74, 158, 255, 0.1);
}

.input-icon {
  color: #bbb;
  font-size: clamp(14px, 1.2vw, 16px);
}

/* 表单选项 */
.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: clamp(20px, 3vh, 28px);
}

.form-options :deep(.ant-checkbox-wrapper) {
  color: #666;
  font-size: clamp(12px, 1vw, 14px);
}

.form-options :deep(.ant-checkbox-inner) {
  border-radius: 2px;
}

.forgot-password {
  color: #4A9EFF;
  font-size: clamp(12px, 1vw, 14px);
  text-decoration: none;
  transition: color 0.3s;
  cursor: pointer;
}

.forgot-password:hover {
  color: #1E7FE8;
}

/* 登录按钮 */
.login-button {
  width: 100%;
  height: clamp(42px, 5.5vh, 50px);
  background: linear-gradient(90deg, #4A9EFF 0%, #1E7FE8 100%);
  border: none;
  border-radius: 4px;
  font-size: clamp(14px, 1.2vw, 16px);
  font-weight: 500;
  transition: all 0.3s;
  box-shadow: 0 2px 8px rgba(74, 158, 255, 0.3);
}

.login-button:hover {
  background: linear-gradient(90deg, #5AADFF 0%, #2E8FF8 100%);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(74, 158, 255, 0.4);
}

.login-button:active {
  transform: translateY(0);
  box-shadow: 0 2px 6px rgba(74, 158, 255, 0.3);
}

/* 表单验证错误样式 */
.login-form :deep(.ant-form-item-has-error .ant-input-affix-wrapper),
.login-form :deep(.ant-form-item-has-error .ant-input-password) {
  border-color: #ff4d4f;
}

.login-form :deep(.ant-form-item-has-error .ant-input-affix-wrapper:focus),
.login-form :deep(.ant-form-item-has-error .ant-input-password:focus) {
  border-color: #ff4d4f;
  box-shadow: 0 0 0 2px rgba(255, 77, 79, 0.1);
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .login-box {
    width: 70vw;
    min-width: 600px;
  }
}

@media (max-width: 768px) {
  .login-container {
    padding: 10px;
  }
  
  .login-box {
    width: 90vw;
    min-width: 320px;
    max-width: 500px;
    aspect-ratio: auto;
    flex-direction: column;
  }
  
  .login-left {
    width: 100%;
    height: 180px;
    min-height: 180px;
  }
  
  .left-content {
    flex-direction: row;
    padding: 20px;
  }
  
  .logo-section {
    flex: 1;
  }
  
  .illustration {
    display: none;
  }
  
  .login-right {
    padding: 30px 20px;
  }
  
  .form-container {
    max-width: 100%;
  }
}

/* 动画效果 */
.login-box {
  animation: fadeInScale 0.5s ease-out;
}

@keyframes fadeInScale {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
</style>
