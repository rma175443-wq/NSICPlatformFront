<template>
  <div class="not-found">
    <div class="not-found-container">
      <div class="not-found-content">
        <!-- 404插图 -->
        <div class="illustration">
          <div class="number-404">
            <span class="four">4</span>
            <span class="zero">0</span>
            <span class="four">4</span>
          </div>
          <div class="floating-elements">
            <div class="element element-1"></div>
            <div class="element element-2"></div>
            <div class="element element-3"></div>
          </div>
        </div>
        
        <!-- 错误信息 -->
        <div class="error-info">
          <h1>{{ $t('error.pageNotFound') }}</h1>
          <p>{{ $t('error.pageNotFoundDesc') }}</p>
          
          <div class="suggestions">
            <h3>{{ $t('error.suggestions') }}</h3>
            <ul>
              <li>{{ $t('error.checkUrl') }}</li>
              <li>{{ $t('error.goBack') }}</li>
              <li>{{ $t('error.goHome') }}</li>
              <li>{{ $t('error.contactSupport') }}</li>
            </ul>
          </div>
          
          <!-- 操作按钮 -->
          <div class="actions">
            <a-button type="primary" size="large" @click="goHome">
              <HomeOutlined />
              {{ $t('common.home') }}
            </a-button>
            <a-button size="large" @click="goBack" style="margin-left: 16px">
              <ArrowLeftOutlined />
              {{ $t('common.back') }}
            </a-button>
          </div>
        </div>
      </div>
      
      <!-- 底部信息 -->
      <div class="footer-info">
        <p>{{ $t('error.needHelp') }} 
          <a href="mailto:support@example.com">{{ $t('error.contactUs') }}</a>
        </p>
      </div>
    </div>
  </div>
</template>

<script>
import { defineComponent } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { HomeOutlined, ArrowLeftOutlined } from '@ant-design/icons-vue'

export default defineComponent({
  name: 'NotFound',
  components: {
    HomeOutlined,
    ArrowLeftOutlined
  },
  setup() {
    const router = useRouter()
    const { t } = useI18n()
    
    const goHome = () => {
      router.push('/main')
    }
    
    const goBack = () => {
      if (window.history.length > 1) {
        router.go(-1)
      } else {
        goHome()
      }
    }
    
    return {
      goHome,
      goBack
    }
  }
})
</script>

<style scoped>
.not-found {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.not-found-container {
  max-width: 800px;
  width: 100%;
  text-align: center;
}

.not-found-content {
  background: white;
  border-radius: 20px;
  padding: 60px 40px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

/* 404插图 */
.illustration {
  position: relative;
  margin-bottom: 40px;
}

.number-404 {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
}

.number-404 span {
  font-size: 120px;
  font-weight: 900;
  line-height: 1;
  position: relative;
}

.four {
  color: #1890ff;
  animation: bounce 2s infinite;
}

.zero {
  color: #ff4d4f;
  animation: bounce 2s infinite 0.2s;
  position: relative;
}

.zero::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 60px;
  height: 60px;
  border: 8px solid #ff4d4f;
  border-radius: 50%;
  opacity: 0.3;
}

.floating-elements {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

.element {
  position: absolute;
  border-radius: 50%;
  animation: float 3s ease-in-out infinite;
}

.element-1 {
  width: 20px;
  height: 20px;
  background: #52c41a;
  top: 20%;
  left: 10%;
  animation-delay: 0s;
}

.element-2 {
  width: 30px;
  height: 30px;
  background: #faad14;
  top: 60%;
  right: 15%;
  animation-delay: 1s;
}

.element-3 {
  width: 25px;
  height: 25px;
  background: #722ed1;
  bottom: 30%;
  left: 20%;
  animation-delay: 2s;
}

/* 错误信息 */
.error-info h1 {
  font-size: 32px;
  font-weight: 600;
  color: #262626;
  margin: 0 0 16px 0;
}

.error-info p {
  font-size: 16px;
  color: #8c8c8c;
  margin: 0 0 32px 0;
  line-height: 1.6;
}

.suggestions {
  text-align: left;
  max-width: 400px;
  margin: 0 auto 40px;
  padding: 24px;
  background: #f9f9f9;
  border-radius: 12px;
}

.suggestions h3 {
  font-size: 16px;
  font-weight: 600;
  color: #262626;
  margin: 0 0 16px 0;
}

.suggestions ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.suggestions li {
  position: relative;
  padding: 8px 0 8px 24px;
  color: #595959;
  font-size: 14px;
}

.suggestions li::before {
  content: '•';
  position: absolute;
  left: 8px;
  color: #1890ff;
  font-weight: bold;
}

.actions {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

/* 底部信息 */
.footer-info {
  text-align: center;
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
}

.footer-info a {
  color: white;
  text-decoration: underline;
}

.footer-info a:hover {
  color: #40a9ff;
}

/* 动画 */
@keyframes bounce {
  0%, 20%, 50%, 80%, 100% {
    transform: translateY(0);
  }
  40% {
    transform: translateY(-20px);
  }
  60% {
    transform: translateY(-10px);
  }
}

@keyframes float {
  0%, 100% {
    transform: translateY(0px) rotate(0deg);
  }
  33% {
    transform: translateY(-20px) rotate(120deg);
  }
  66% {
    transform: translateY(-10px) rotate(240deg);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .not-found-content {
    padding: 40px 20px;
  }
  
  .number-404 span {
    font-size: 80px;
  }
  
  .error-info h1 {
    font-size: 24px;
  }
  
  .actions {
    flex-direction: column;
  }
  
  .actions .ant-btn {
    width: 100%;
    max-width: 200px;
  }
}

@media (max-width: 480px) {
  .number-404 {
    gap: 10px;
  }
  
  .number-404 span {
    font-size: 60px;
  }
  
  .suggestions {
    text-align: center;
  }
}
</style>
