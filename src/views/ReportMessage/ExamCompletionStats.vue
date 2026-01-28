<template>
  <div class="page-container">
    <div class="page-content">
      <a-card :bordered="false">
        <!-- 搜索栏 -->
        <div class="toolbar">
          <a-input
            v-model:value="searchForm.name"
            placeholder="请输入人员姓名"
            style="width: 200px"
          />
          <a-select
            v-model:value="searchForm.mainUnit"
            placeholder="主要单位"
            style="width: 200px; margin-left: 12px"
            allowClear
          >
            <a-select-option value="单位1">单位1</a-select-option>
            <a-select-option value="单位2">单位2</a-select-option>
          </a-select>
          <a-select
            v-model:value="searchForm.subUnit"
            placeholder="所在单位"
            style="width: 200px; margin-left: 12px"
            allowClear
          >
            <a-select-option value="单位1">单位1</a-select-option>
            <a-select-option value="单位2">单位2</a-select-option>
          </a-select>
          <a-select
            v-model:value="searchForm.examStatus"
            placeholder="体检状态"
            style="width: 200px; margin-left: 12px"
            allowClear
          >
            <a-select-option value="已完成">已完成</a-select-option>
            <a-select-option value="未完成">未完成</a-select-option>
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

        <!-- 表格 -->
        <a-table
          :columns="columns"
          :data-source="dataSource"
          :pagination="false"
          :loading="loading"
          row-key="id"
          class="data-table"
          :scroll="{ x: 1200 }"
          bordered
        >
          <template #bodyCell="{ column, record, index }">
            <template v-if="column.key === 'index'">
              <span v-if="record.isTotal" style="font-weight: 600">合计</span>
              <span v-else>{{ index + 1 }}</span>
            </template>
          </template>
        </a-table>
      </a-card>
    </div>
  </div>
</template>

<script>
import { defineComponent, ref, reactive } from 'vue'
import { message } from 'ant-design-vue'
import { SearchOutlined, ExportOutlined } from '@ant-design/icons-vue'

export default defineComponent({
  name: 'ExamCompletionStats',
  components: {
    SearchOutlined,
    ExportOutlined
  },
  setup() {
    const loading = ref(false)
    
    // 搜索表单
    const searchForm = reactive({
      name: '',
      mainUnit: undefined,
      subUnit: undefined,
      examStatus: undefined
    })

    // 表格列定义
    const columns = [
      {
        title: '序号',
        key: 'index',
        align: 'center',
        width: 80,
        fixed: 'left'
      },
      {
        title: '主要单位',
        dataIndex: 'mainUnit',
        key: 'mainUnit',
        align: 'center',
        width: 150
      },
      {
        title: '所在单位',
        dataIndex: 'subUnit',
        key: 'subUnit',
        align: 'center',
        width: 150
      },
      {
        title: '应检人数',
        dataIndex: 'shouldExam',
        key: 'shouldExam',
        align: 'center',
        width: 120
      },
      {
        title: '已体检人数',
        dataIndex: 'examined',
        key: 'examined',
        align: 'center',
        width: 120
      },
      {
        title: '未体检人数',
        dataIndex: 'notExamined',
        key: 'notExamined',
        align: 'center',
        width: 120
      },
      {
        title: '体检完成率',
        dataIndex: 'completionRate',
        key: 'completionRate',
        align: 'center',
        width: 120
      }
    ]

    // 表格数据
    const dataSource = ref([
      { id: 1, mainUnit: '单位1', subUnit: '部门1', shouldExam: 100, examined: 80, notExamined: 20, completionRate: '80%' },
      { id: 2, mainUnit: '单位1', subUnit: '部门2', shouldExam: 120, examined: 100, notExamined: 20, completionRate: '83.3%' },
      { id: 3, mainUnit: '单位2', subUnit: '部门1', shouldExam: 90, examined: 85, notExamined: 5, completionRate: '94.4%' },
      { id: 4, mainUnit: '单位2', subUnit: '部门2', shouldExam: 110, examined: 95, notExamined: 15, completionRate: '86.4%' },
      { id: 5, mainUnit: '单位3', subUnit: '部门1', shouldExam: 80, examined: 70, notExamined: 10, completionRate: '87.5%' },
      { id: 6, mainUnit: '单位3', subUnit: '部门2', shouldExam: 95, examined: 90, notExamined: 5, completionRate: '94.7%' },
      { id: 7, mainUnit: '单位4', subUnit: '部门1', shouldExam: 105, examined: 88, notExamined: 17, completionRate: '83.8%' },
      // 合计行
      { 
        id: 'total', 
        isTotal: true,
        mainUnit: '', 
        subUnit: '', 
        shouldExam: 700, 
        examined: 608, 
        notExamined: 92, 
        completionRate: '86.9%' 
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

:deep(.ant-table-tbody > tr:nth-child(even):not(:last-child)) {
  background: #fafafa;
}

/* 合计行样式 */
:deep(.ant-table-tbody > tr:last-child) {
  background: #e6f7ff;
  font-weight: 600;
}

:deep(.ant-table-tbody > tr:last-child td) {
  border-top: 2px solid #1890ff;
}

:deep(.ant-table-tbody > tr:hover > td) {
  background: #e6f7ff !important;
}
</style>
