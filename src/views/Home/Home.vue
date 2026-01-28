<template>
  <div class="home-container">
    <!-- 第一行：三个圆环进度图 -->
    <a-card class="people-card">
      <div class="card-header">
        <h3 class="people-title">全区干部人员构成</h3>
        <a-select v-model:value="peopleYear" style="width: 120px">
          <a-select-option :value="2026">2026年</a-select-option>
          <a-select-option :value="2025">2025年</a-select-option>
        </a-select>
      </div>
      
      <a-row :gutter="[24, 24]" class="progress-row">
        <a-col :xs="24" :md="8">
          <div class="progress-item">
            <div class="progress-header">
              <span class="progress-label">套餐选择目标</span>
              <span class="progress-target">20000 <span class="unit">人</span></span>
            </div>
            <div class="progress-chart" ref="targetChart"></div>
            <div class="progress-footer">
              <span class="completed">已选择：<span class="number">17000</span> 人</span>
            </div>
          </div>
        </a-col>
        
        <a-col :xs="24" :md="8">
          <div class="progress-item">
            <div class="progress-header">
              <span class="progress-label">体检预约目标</span>
              <span class="progress-target">20000 <span class="unit">人</span></span>
            </div>
            <div class="progress-chart" ref="examChart"></div>
            <div class="progress-footer">
              <span class="completed">已预约：<span class="number">13000</span> 人</span>
            </div>
          </div>
        </a-col>
        
        <a-col :xs="24" :md="8">
          <div class="progress-item">
            <div class="progress-header">
              <span class="progress-label">体检完成目标</span>
              <span class="progress-target">20000 <span class="unit">人</span></span>
            </div>
            <div class="progress-chart" ref="completeChart"></div>
            <div class="progress-footer">
              <span class="completed">已体检：<span class="number">6000</span> 人</span>
            </div>
          </div>
        </a-col>
      </a-row>
    </a-card>

    <!-- 第二行：饼图和柱状图 -->
    <a-row :gutter="[24, 24]" class="chart-row">
      <a-col :xs="24" :lg="12">
        <a-card class="chart-card">
          <div class="card-header">
            <h3>各医院已预约人数占比分布</h3>
            <a-select v-model:value="mealYear" style="width: 120px">
              <a-select-option :value="2026">2026年</a-select-option>
              <a-select-option :value="2025">2025年</a-select-option>
            </a-select>
          </div>
          <div class="chart-content" ref="mealPieChart"></div>
        </a-card>
      </a-col>
      
      <a-col :xs="24" :lg="12">
        <a-card class="chart-card">
          <div class="card-header">
            <h3>各医院体检人数分布</h3>
            <a-select v-model:value="examDistYear" style="width: 120px">
              <a-select-option :value="2026">2026年</a-select-option>
              <a-select-option :value="2025">2025年</a-select-option>
            </a-select>
          </div>
          <div class="chart-content" ref="examBarChart"></div>
        </a-card>
      </a-col>
    </a-row>

    <!-- 第三行：疾病分布和重点疾病排出率 -->
    <a-row :gutter="[24, 24]" class="chart-row">
      <a-col :xs="24" :lg="12">
        <a-card class="chart-card disease-card">
          <div class="card-header">
            <h3>各档次到检/预约人数分布</h3>
            <a-select v-model:value="diseaseYear" style="width: 120px">
              <a-select-option :value="2026">2026年</a-select-option>
              <a-select-option :value="2025">2025年</a-select-option>
            </a-select>
          </div>
          <div class="disease-progress-content">
            <div class="disease-progress-item" v-for="item in diseaseDistData" :key="item.name">
              <div class="progress-info">
                <span class="progress-name">
                  <span class="progress-dot" :style="{ background: item.color }"></span>
                  {{ item.name }}
                </span>
                <span class="progress-value">{{ item.value }}/{{ item.total }}人</span>
              </div>
              <a-progress 
                :percent="item.percent" 
                :stroke-color="item.color"
                :show-info="true"
                :format="percent => `${percent}%`"
              />
            </div>
          </div>
        </a-card>
      </a-col>
      
      <a-col :xs="24" :lg="12">
        <a-card class="chart-card">
          <div class="card-header">
            <h3>重点慢病检出率（总人数：{{ 20000 }}人）</h3>
            <div class="header-actions">
              <a-select v-model:value="diseaseRankYear" style="width: 120px; margin-right: 12px">
                <a-select-option :value="2026">2026年</a-select-option>
                <a-select-option :value="2025">2025年</a-select-option>
              </a-select>
              <a-button type="primary">导出名单</a-button>
            </div>
          </div>
          <div class="table-content">
            <a-table 
              :columns="diseaseColumns" 
              :data-source="diseaseData" 
              :pagination="false"
              size="small"
            >
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'rate'">
                  <div class="rate-cell">
                    <div class="rate-bar" :style="{ '--rate-width': record.rate }"></div>
                    <span class="rate-text">{{ record.rate }}</span>
                  </div>
                </template>
              </template>
            </a-table>
          </div>
        </a-card>
      </a-col>
    </a-row>
    
    <!-- 第四行：本年度每月体检人数 -->
    <a-row :gutter="[24, 24]" class="chart-row">
      <a-col :span="24">
        <a-card class="chart-card">
          <div class="card-header">
            <h3>本年度每月体检人数</h3>
            <a-select v-model:value="monthlyYear" style="width: 120px">
              <a-select-option :value="2026">2026年</a-select-option>
              <a-select-option :value="2025">2025年</a-select-option>
            </a-select>
          </div>
          <div class="chart-content" ref="monthlyBarChart"></div>
        </a-card>
      </a-col>
    </a-row>
  </div>
</template>

<script>
import { defineComponent, ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'

export default defineComponent({
  name: 'Home',
  setup() {
    const router = useRouter()
    
    // 年份选择
    const peopleYear = ref(2026)
    const mealYear = ref(2026)
    const examDistYear = ref(2026)
    const diseaseYear = ref(2026)
    const diseaseRankYear = ref(2026)
    const monthlyYear = ref(2026)
    
    // 图表引用
    const targetChart = ref(null)
    const examChart = ref(null)
    const completeChart = ref(null)
    const mealPieChart = ref(null)
    const examBarChart = ref(null)
    const diseaseBarChart = ref(null)
    const monthlyBarChart = ref(null)
    
    // 图表实例
    let chartInstances = {}
    let mealPieChartInstance = null
    let examBarChartInstance = null
    let monthlyBarChartInstance = null
    
    // 疾病排名表格列
    const diseaseColumns = [
      { title: '排名', dataIndex: 'rank', key: 'rank', width: 80, align: 'center' },
      { title: '慢病', dataIndex: 'disease', key: 'disease' },
      { title: '检出人数', dataIndex: 'count', key: 'count', width: 120, align: 'center' },
      { title: '检出率', dataIndex: 'rate', key: 'rate', width: 200 }
    ]
    
    // 疾病排名测试数据
    const diseaseData = ref([
      { rank: '01', disease: '高血压', count: 900, rate: '60%' },
      { rank: '02', disease: '血糖偏高', count: 850, rate: '56%' },
      { rank: '03', disease: '血尿酸偏高', count: 800, rate: '52%' },
      { rank: '04', disease: '高脂血症', count: 750, rate: '49%' },
      { rank: '05', disease: '超重', count: 700, rate: '46%' },
      { rank: '06', disease: '肥胖', count: 600, rate: '40%' },
      { rank: '07', disease: '动脉粥样硬化', count: 500, rate: '32%' }
    ])
    
    // 疾病分布进度条数据
    const diseaseDistData = ref([
      { name: '一档', value: 5000, total: 10000, percent: 50, color: '#ff7a8c' },
      { name: '二档', value: 2000, total: 5000, percent: 40, color: '#ffa94c' },
      { name: '三档', value: 2000, total: 5000, percent: 40, color: '#73a0fa' }
    ])

    // 创建圆环进度图
    const createProgressChart = (element, percent, color) => {
      if (!element) return null
      
      const chart = echarts.init(element)
      const option = {
        series: [{
          type: 'pie',
          radius: ['70%', '90%'],
          avoidLabelOverlap: false,
          silent: true,
          label: {
            show: true,
            position: 'center',
            formatter: `${percent}%`,
            fontSize: 32,
            fontWeight: 'bold',
            color: color
          },
          labelLine: {
            show: false
          },
          data: [
            { 
              value: percent, 
              itemStyle: { 
                color: color,
                borderRadius: 10
              }
            },
            { 
              value: 100 - percent, 
              itemStyle: { 
                color: '#f0f0f0'
              },
              label: {
                show: false
              }
            }
          ]
        }]
      }
      chart.setOption(option)
      return chart
    }

    // 初始化图表
    const initCharts = () => {
      // 创建三个圆环进度图
      if (targetChart.value) {
        chartInstances.target = createProgressChart(targetChart.value, 85, '#8080ff')
      }
      if (examChart.value) {
        chartInstances.exam = createProgressChart(examChart.value, 65, '#279df5')
      }
      if (completeChart.value) {
        chartInstances.complete = createProgressChart(completeChart.value, 30, '#009999')
      }
      
      // 初始化其他图表
      initMealPieChart()
      initExamBarChart()
      initMonthlyBarChart()
    }
    
    // 初始化饼图
    const initMealPieChart = () => {
      
      if (mealPieChart.value) {
        if (!mealPieChartInstance) {
          mealPieChartInstance = echarts.init(mealPieChart.value)
        }
        const chart = mealPieChartInstance
        
        // 根据年份获取数据
        const pieData = mealYear.value === 2026 ? [
          { value: 3900, name: '前海自贸', itemStyle: { color: '#ffc542' } },
          { value: 3250, name: '南方科技', itemStyle: { color: '#ff7474' } },
          { value: 2340, name: '慢病院', itemStyle: { color: '#009999' } },
          { value: 1950, name: '人民医院', itemStyle: { color: '#50b5ff' } },
          { value: 1560, name: '妇幼保健', itemStyle: { color: '#8167f5' } }
        ] : [
          { value: 3500, name: '前海自贸', itemStyle: { color: '#ffc542' } },
          { value: 3000, name: '南方科技', itemStyle: { color: '#ff7474' } },
          { value: 2100, name: '慢病院', itemStyle: { color: '#009999' } },
          { value: 1800, name: '人民医院', itemStyle: { color: '#50b5ff' } },
          { value: 1400, name: '妇幼保健', itemStyle: { color: '#8167f5' } }
        ]
        
        // 计算总数
        const total = pieData.reduce((sum, item) => sum + item.value, 0)
        
        const option = {
          tooltip: {
            trigger: 'item',
            formatter: '{b}: {c}人 ({d}%)'
          },
          legend: {
            orient: 'vertical',
            right: 20,
            top: 'center',
            itemWidth: 12,
            itemHeight: 12,
            formatter: (name) => {
              const item = pieData.find(d => d.name === name)
              return `${name}  ${item ? item.value : 0}人`
            }
          },
          series: [{
            type: 'pie',
            radius: ['40%', '70%'],
            center: ['35%', '50%'],
            avoidLabelOverlap: false,
            itemStyle: {
              borderRadius: 8,
              borderColor: '#fff',
              borderWidth: 2
            },
            label: {
              show: true,
              position: 'outside',
              formatter: '{d}%',
              fontSize: 12,
              color: '#262626'
            },
            labelLine: {
              show: true,
              length: 10,
              length2: 10
            },
            emphasis: {
              label: {
                show: true,
                fontSize: 14,
                fontWeight: 'bold'
              }
            },
            data: pieData
          },
          {
            type: 'pie',
            radius: ['0%', '35%'],
            center: ['35%', '50%'],
            silent: true,
            label: {
              show: true,
              position: 'center',
              formatter: () => {
                return `已预约总数\n{value|${total}人}`
              },
              rich: {
                value: {
                  fontSize: 24,
                  fontWeight: 'bold',
                  color: '#262626',
                  lineHeight: 40
                }
              },
              fontSize: 14,
              color: '#8c8c8c'
            },
            labelLine: {
              show: false
            },
            data: [{ value: 1, itemStyle: { color: 'transparent' } }]
          }]
        }
        chart.setOption(option)
      }
    }
    
    // 初始化体检人数柱状图
    const initExamBarChart = () => {
      if (examBarChart.value) {
        if (!examBarChartInstance) {
          examBarChartInstance = echarts.init(examBarChart.value)
        }
        const chart = examBarChartInstance
        
        // 根据年份获取数据
        const barData = examDistYear.value === 2026 ? {
          categories: ['人民医院', '前海自贸', '南方科技', '慢病院', '妇幼保健'],
          reserved: [4800, 3300, 3890, 3090, 3890],
          checked: [3300, 3890, 4090, 3690, 3690]
        } : {
          categories: ['人民医院', '前海自贸', '南方科技', '慢病院', '妇幼保健'],
          reserved: [4500, 3100, 3600, 2900, 3600],
          checked: [3100, 3600, 3800, 3400, 3400]
        }
        
        const option = {
          tooltip: {
            trigger: 'axis',
            axisPointer: {
              type: 'shadow'
            }
          },
          legend: {
            data: ['已预约', '已到检'],
            top: 10,
            itemWidth: 14,
            itemHeight: 14
          },
          grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            top: '15%',
            containLabel: true
          },
          xAxis: {
            type: 'category',
            data: barData.categories,
            axisLine: {
              lineStyle: {
                color: '#e8e8e8'
              }
            },
            axisLabel: {
              color: '#595959'
            }
          },
          yAxis: {
            type: 'value',
            axisLine: {
              show: false
            },
            axisTick: {
              show: false
            },
            splitLine: {
              lineStyle: {
                color: '#f0f0f0'
              }
            },
            axisLabel: {
              color: '#595959'
            }
          },
          series: [
            {
              name: '已预约',
              type: 'bar',
              barWidth: '20%',
              data: barData.reserved,
              itemStyle: { 
                color: '#5B8FF9',
                borderRadius: [4, 4, 0, 0]
              },
              label: {
                show: true,
                position: 'top',
                fontSize: 12,
                color: '#262626',
                formatter: '{c}'
              }
            },
            {
              name: '已到检',
              type: 'bar',
              barWidth: '20%',
              data: barData.checked,
              itemStyle: { 
                color: '#5AD8A6',
                borderRadius: [4, 4, 0, 0]
              },
              label: {
                show: true,
                position: 'top',
                fontSize: 12,
                color: '#262626',
                formatter: '{c}'
              }
            }
          ]
        }
        chart.setOption(option)
      }
    }
    
    // 初始化月度柱状图
    const initMonthlyBarChart = () => {
      // 本年度每月体检人数（柱状图）
      if (monthlyBarChart.value) {
        if (!monthlyBarChartInstance) {
          monthlyBarChartInstance = echarts.init(monthlyBarChart.value)
        }
        const chart = monthlyBarChartInstance
        const option = {
          tooltip: {
            trigger: 'axis',
            axisPointer: {
              type: 'shadow'
            }
          },
          legend: {
            data: ['已预约', '已到检'],
            top: 10
          },
          grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true
          },
          xAxis: {
            type: 'category',
            data: ['2025-3', '2025-4', '2025-5', '2025-6', '2025-7', '2025-8', '2025-9', '2025-10', '2025-11', '2025-12', '2026-1', '2026-2']
          },
          yAxis: {
            type: 'value'
          },
          series: [
            {
              name: '已预约',
              type: 'bar',
              data: [4790, 3730, 3790, 4690, 3890, 3690, 3890, 3190, 3190, 3790, 3290, 3290],
              itemStyle: { color: '#5B8FF9' },
              label: {
                show: true,
                position: 'top',
                fontSize: 11,
                color: '#262626',
                formatter: '{c}'
              }
            },
            {
              name: '已到检',
              type: 'bar',
              data: [3490, 3190, 3190, 3490, 3490, 2890, 3490, 1690, 2390, 2690, 2390, 2490],
              itemStyle: { color: '#5AD8A6' },
              label: {
                show: true,
                position: 'top',
                fontSize: 11,
                color: '#262626',
                formatter: '{c}'
              }
            }
          ]
        }
        chart.setOption(option)
      }
    }
    
    // 初始化其他图表（不受年份影响）
    const initOtherCharts = () => {
      // 各档次病种/疾病人数分布（横向柱状图）
      if (diseaseBarChart.value) {
        const chart = echarts.init(diseaseBarChart.value)
        const option = {
          tooltip: {
            trigger: 'axis',
            axisPointer: {
              type: 'shadow'
            },
            formatter: '{b}: {c}人 / {c0}人'
          },
          grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true
          },
          xAxis: {
            type: 'value'
          },
          yAxis: {
            type: 'category',
            data: ['一档', '二档', '三档']
          },
          series: [{
            type: 'bar',
            data: [
              { value: 5000, itemStyle: { color: '#F4664A' } },
              { value: 2000, itemStyle: { color: '#FAAD14' } },
              { value: 2000, itemStyle: { color: '#30BF78' } }
            ],
            barWidth: '40%',
            label: {
              show: true,
              position: 'right',
              formatter: '{c}/10000人'
            }
          }]
        }
        chart.setOption(option)
        chartInstances.disease = chart
      }
    }
    
    // 处理窗口大小变化
    const handleResize = () => {
      Object.values(chartInstances).forEach(chart => chart && chart.resize())
      mealPieChartInstance && mealPieChartInstance.resize()
      examBarChartInstance && examBarChartInstance.resize()
      monthlyBarChartInstance && monthlyBarChartInstance.resize()
    }

    // 监听年份变化，只更新对应的图表
    watch(mealYear, () => {
      initMealPieChart()
    })
    
    watch(examDistYear, () => {
      initExamBarChart()
    })
    
    watch(monthlyYear, () => {
      initMonthlyBarChart()
    })

    onMounted(() => {
      // 延迟初始化图表，确保 DOM已渲染
      setTimeout(() => {
        initCharts()
        initOtherCharts()
      }, 100)
      window.addEventListener('resize', handleResize)
    })
    
    onBeforeUnmount(() => {
      window.removeEventListener('resize', handleResize)
      Object.values(chartInstances).forEach(chart => chart && chart.dispose())
      mealPieChartInstance && mealPieChartInstance.dispose()
      examBarChartInstance && examBarChartInstance.dispose()
      monthlyBarChartInstance && monthlyBarChartInstance.dispose()
    })

    return {
      peopleYear,
      mealYear,
      examDistYear,
      diseaseYear,
      diseaseRankYear,
      monthlyYear,
      targetChart,
      examChart,
      completeChart,
      mealPieChart,
      examBarChart,
      diseaseBarChart,
      monthlyBarChart,
      diseaseColumns,
      diseaseData,
      diseaseDistData
    }
  }
})
</script>

<style scoped>
.home-container {
  padding: 0;
  /* background: #f0f2f5; */
}

/* 页面头部 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding: 16px 0;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #262626;
  margin: 0;
}

/* 人员构成卡片 */
.people-card {
  margin-bottom: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.people-title {
  font-size: 16px;
  font-weight: 600;
  color: #262626;
  margin: 0;
}

/* 进度卡片 */
.progress-row {
  margin: 0;
}

.progress-item {
  text-align: center;
  padding: 0;
}

.progress-header {
  display: flex;
  justify-content: space-evenly;
  align-items: center;
  margin-bottom: 16px;
  padding: 0 20px;
}

.progress-label {
  font-size: 16px;
  color: #262626;
  font-weight: 500;
}

.progress-target {
  font-size: 22px;
  font-weight: 600;
  color: #1890ff;
}

.progress-target .unit {
  font-size: 14px;
  font-weight: 400;
  color: #8c8c8c;
  margin-left: 2px;
}

.progress-chart {
  height: 180px;
  margin: 0 auto 16px;
}

.progress-footer {
  text-align: center;
  font-size: 14px;
  color: #262626;
}

.progress-footer .completed {
  color: #262626;
}

.progress-footer .number {
  color: #ff7a45;
  font-weight: 700;
  font-size: 22px;
}

/* 图表行 */
.chart-row {
  margin-bottom: 24px;
}

.chart-card {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: -24px -24px 16px -24px;
  padding: 8px 24px;
  background: #fafafa;
  border-bottom: 1px solid #f0f0f0;
}

.card-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #262626;
  margin: 0;
}

.header-actions {
  display: flex;
  align-items: center;
}

.chart-content {
  height: 350px;
}

/* 表格内容 */
.table-content {
  max-height: 350px;
  overflow-y: auto;
}

.rate-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.rate-bar {
  flex: 1;
  height: 10px;
  background: #f0f0f0;
  border-radius: 5px;
  position: relative;
  overflow: hidden;
}

.rate-bar::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  width: var(--rate-width, 0);
  background: #1890ff;
  border-radius: 5px;
  transition: width 0.3s;
}

.rate-text {
  min-width: 40px;
  text-align: right;
  color: #262626;
  font-size: 14px;
  font-weight: 500;
}

/* 疾病分布进度条 */
.disease-progress-content {
  padding: 15px 24px;
}

.disease-progress-item {
  margin-bottom: 40px;
}

.disease-progress-item:last-child {
  margin-bottom: 0;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.progress-name {
  display: flex;
  align-items: center;
  font-size: 14px;
  color: #262626;
  font-weight: 500;
}

.progress-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  margin-right: 8px;
  display: inline-block;
}

.progress-value {
  font-size: 14px;
  color: #595959;
}

.progress-value .number {
  font-weight: 600;
  color: #262626;
}

:deep(.ant-progress-text) {
  font-size: 14px;
  font-weight: 500;
}

:deep(.ant-progress-bg) {
  height: 16px !important;
  border-radius: 8px;
}

:deep(.ant-progress-inner) {
  background: #f0f0f0;
  border-radius: 8px;
  height: 16px !important;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .chart-content {
    height: 300px;
  }
}
</style>
