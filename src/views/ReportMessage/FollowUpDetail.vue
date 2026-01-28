<template>
  <div class="page-container">
    <div class="page-content">
      <a-card :bordered="false">
        <!-- 搜索栏 -->
        <div class="toolbar">
          <!-- 日期类型选择 -->
          <a-select
            v-model:value="searchForm.dateType"
            placeholder="请选择日期类型"
            style="width: 110px"
          >
            <a-select-option value="arrival">到检日期</a-select-option>
            <a-select-option value="total">总检日期</a-select-option>
          </a-select>

          <!-- 日期范围选择 -->
          <a-range-picker
            v-model:value="searchForm.dateRange"
            style="width: 240px; margin-left: 12px"
            format="YYYY-MM-DD"
          />

          <a-select
            v-model:value="searchForm.mainUnit"
            placeholder="主要单位"
            style="width: 150px; margin-left: 12px"
            allowClear
          >
            <a-select-option value="单位1">单位1</a-select-option>
            <a-select-option value="单位2">单位2</a-select-option>
          </a-select>

          <a-select
            v-model:value="searchForm.subUnit"
            placeholder="所在单位"
            style="width: 150px; margin-left: 12px"
            allowClear
          >
            <a-select-option value="部门1">部门1</a-select-option>
            <a-select-option value="部门2">部门2</a-select-option>
          </a-select>

          <a-select
            v-model:value="searchForm.hospital"
            placeholder="体检医院"
            style="width: 150px; margin-left: 12px"
            allowClear
          >
            <a-select-option value="南山人民医院">南山人民医院</a-select-option>
            <a-select-option value="妇幼保健院">妇幼保健院</a-select-option>
          </a-select>

          <a-button type="primary" @click="handleSearch" style="margin-left: 12px">
            <template #icon><SearchOutlined /></template>
            查询
          </a-button>

          <a-button @click="handleExport" type="primary" style="margin-left: 12px">
            <template #icon><ExportOutlined /></template>
            导出
          </a-button>
        </div>

        <!-- 页面标题 -->
        <div class="page-title">
          南山区干部/人才随访随诊明细表 ({{ dateRangeText }})
        </div>

        <!-- 表格 -->
        <a-table
          :columns="columns"
          :data-source="dataSource"
          :pagination="false"
          :loading="loading"
          row-key="id"
          class="data-table"
          :scroll="{ x: 2500 }"
          bordered
        >
        </a-table>
      </a-card>
    </div>
  </div>
</template>

<script>
import { defineComponent, ref, reactive, computed } from 'vue'
import { message } from 'ant-design-vue'
import { SearchOutlined, ExportOutlined } from '@ant-design/icons-vue'
import dayjs from 'dayjs'

export default defineComponent({
  name: 'FollowUpDetail',
  components: {
    SearchOutlined,
    ExportOutlined
  },
  setup() {
    const loading = ref(false)
    
    // 搜索表单
    const searchForm = reactive({
      dateType: 'arrival',
      dateRange: [dayjs('2025-01-01'), dayjs('2025-12-31')],
      name: '',
      mainUnit: undefined,
      subUnit: undefined,
      gender: undefined,
      idCard: '',
      hospital: undefined,
      disease: undefined,
      followUpStatus: undefined
    })

    // 日期范围文本
    const dateRangeText = computed(() => {
      if (searchForm.dateRange && searchForm.dateRange.length === 2) {
        return `${searchForm.dateRange[0].format('YYYY年M月D日')}至${searchForm.dateRange[1].format('YYYY年M月D日')}`
      }
      return ''
    })

    // 表格列定义
    const columns = [
      {
        title: '序号',
        key: 'index',
        align: 'center',
        width: 60,
        fixed: 'left',
        customRender: ({ index }) => index + 1
      },
      {
        title: '主要单位',
        dataIndex: 'mainUnit',
        key: 'mainUnit',
        align: 'center',
        width: 120
      },
      {
        title: '所在单位',
        dataIndex: 'subUnit',
        key: 'subUnit',
        align: 'center',
        width: 120
      },
      {
        title: '主要岗位',
        dataIndex: 'mainPosition',
        key: 'mainPosition',
        align: 'center',
        width: 120
      },
      {
        title: '姓名',
        dataIndex: 'name',
        key: 'name',
        align: 'center',
        width: 100
      },
      {
        title: '性别',
        dataIndex: 'gender',
        key: 'gender',
        align: 'center',
        width: 60
      },
      {
        title: '身份证号',
        dataIndex: 'idCard',
        key: 'idCard',
        align: 'center',
        width: 180
      },
      {
        title: '人员类别',
        dataIndex: 'personType',
        key: 'personType',
        align: 'center',
        width: 100
      },
      {
        title: '体检医院',
        dataIndex: 'hospital',
        key: 'hospital',
        align: 'center',
        width: 150
      },
      {
        title: '疾病',
        dataIndex: 'disease',
        key: 'disease',
        align: 'center',
        width: 120
      },
      {
        title: '病情',
        dataIndex: 'condition',
        key: 'condition',
        align: 'center',
        width: 200
      },
      {
        title: '医生建议',
        dataIndex: 'doctorAdvice',
        key: 'doctorAdvice',
        align: 'center',
        width: 200
      },
      {
        title: '随访人',
        dataIndex: 'followUpPerson',
        key: 'followUpPerson',
        align: 'center',
        width: 100
      },
      {
        title: '随访日期',
        dataIndex: 'followUpDate',
        key: 'followUpDate',
        align: 'center',
        width: 120
      },
      {
        title: '随访结果',
        dataIndex: 'followUpResult',
        key: 'followUpResult',
        align: 'center',
        width: 200
      },
      {
        title: '备注',
        dataIndex: 'remark',
        key: 'remark',
        align: 'center',
        width: 200
      }
    ]

    // 表格数据
    const dataSource = ref([
      { 
        id: 1, 
        mainUnit: '单位1', 
        subUnit: '部门1', 
        mainPosition: '管理岗',
        name: '张三', 
        gender: '男', 
        idCard: '440300199001011234',
        personType: '干部',
        hospital: '南山人民医院',
        disease: '高血压',
        condition: '血压偏高',
        doctorAdvice: '建议复查',
        followUpPerson: '李四',
        followUpDate: '2025-01-15',
        followUpResult: '已就医',
        remark: ''
      },
      { 
        id: 2, 
        mainUnit: '单位2', 
        subUnit: '部门2', 
        mainPosition: '技术岗',
        name: '李四', 
        gender: '女', 
        idCard: '440300199002021234',
        personType: '人才',
        hospital: '妇幼保健院',
        disease: '糖尿病',
        condition: '血糖偏高',
        doctorAdvice: '注意饮食',
        followUpPerson: '王五',
        followUpDate: '2025-01-20',
        followUpResult: '正在治疗',
        remark: '需持续关注'
      }
    ])

    // 搜索
    const handleSearch = () => {
      console.log('搜索:', searchForm)
      message.info('搜索功能待实现')
    }

    // 导出
    const handleExport = () => {
      message.success('导出成功')
    }

    return {
      loading,
      searchForm,
      dateRangeText,
      columns,
      dataSource,
      handleSearch,
      handleExport,
      SearchOutlined,
      ExportOutlined
    }
  }
})
</script>

<style scoped>
.page-container {
  min-height: calc(100vh - 64px);
}

.page-content {
  background: #fff;
}

/* 页面标题 */
.page-title {
  font-size: 18px;
  font-weight: 600;
  text-align: center;
  margin-bottom: 20px;
  color: #262626;
}

/* 工具栏 */
.toolbar {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
  flex-wrap: wrap;
  gap: 8px 0;
}

:deep(.ant-btn-primary) {
  background: #1890ff;
  border-color: #1890ff;
}

:deep(.ant-btn-primary:hover) {
  background: #40a9ff;
  border-color: #40a9ff;
}

/* 表格样式 */
.data-table {
  margin-top: 16px;
}

:deep(.ant-table) {
  font-size: 14px;
}

:deep(.ant-table-thead > tr > th) {
  background: #1890ff !important;
  font-weight: 600;
  color: #fff !important;
}

:deep(.ant-table-tbody > tr:nth-child(even)) {
  background: #fafafa;
}

:deep(.ant-table-tbody > tr:hover > td) {
  background: #e6f7ff !important;
}
</style>
