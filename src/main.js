import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'
import Antd, { message, notification, Modal } from 'ant-design-vue'
import 'ant-design-vue/dist/reset.css'
import './assets/css/common.css'

const app = createApp(App)

// 配置全局属性
app.config.globalProperties.$message = message
app.config.globalProperties.$notification = notification
app.config.globalProperties.$confirm = Modal.confirm

// 全局错误处理
app.config.errorHandler = (err, vm, info) => {
  console.error('Vue Error:', err)
  console.error('Error info:', info)
}

app.use(store)
app.use(router)
app.use(Antd)

app.mount('#app')

// 移除loading层
setTimeout(() => {
  const loadingElement = document.getElementById('loading')
  if (loadingElement) {
    loadingElement.style.transition = 'opacity 0.3s ease-out'
    loadingElement.style.opacity = '0'
    setTimeout(() => {
      loadingElement.remove()
    }, 300)
  }
}, 100)
