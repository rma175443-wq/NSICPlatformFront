<template>
  <div class="page-container">
    <div class="page-header">
      <h2>疾病人员统计分析</h2>
    </div>
    <div class="page-content">
      <a-card>
        <p>疾病人员统计分析页面内容</p>
      </a-card>
    </div>
  </div>
</template>

<script>
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'DiseasePersonnelStats',
  setup() {
    return {}
  }
})
</script>

<style scoped>
.page-container {
  padding: 24px;
}

.page-header {
  margin-bottom: 24px;
}

.page-header h2 {
  font-size: 20px;
  font-weight: 600;
  margin: 0;
}

.page-content {
  background: #fff;
}
</style>
