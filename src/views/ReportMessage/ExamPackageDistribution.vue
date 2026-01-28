<template>
  <div class="page-container">
    <div class="page-content">
      <a-card :bordered="false">
        <!-- 搜索栏 -->
        <div class="toolbar">
          <a-range-picker
            v-model:value="searchForm.dateRange"
            placeholder="到检日期"
            style="width: 280px"
            format="YYYY-MM-DD"
          />

          <a-select
            v-model:value="searchForm.hospital"
            placeholder="体检医院"
            style="width: 200px; margin-left: 12px"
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
            导出报表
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
          :scroll="{ x: 2000 }"
          bordered
        >
        </a-table>
      </a-card>
    </div>
  </div>
</template>

<script>
import { defineComponent, ref, reactive } from 'vue'
import { message } from 'ant-design-vue'
import { SearchOutlined, ExportOutlined } from '@ant-design/icons-vue'
import dayjs from 'dayjs'
import * as XLSX from 'xlsx'

export default defineComponent({
  name: 'ExamPackageDistribution',
  components: {
    SearchOutlined,
    ExportOutlined
  },
  setup() {
    const loading = ref(false)
    
    // 搜索表单
    const searchForm = reactive({
      dateRange: undefined,
      hospital: undefined
    })

    // 表格列定义
    const columns = [
      {
        title: '序号',
        key: 'index',
        align: 'center',
        width: 60,
        customRender: ({ index }) => index + 1
      },
      {
        title: '所在单位',
        dataIndex: 'unit',
        key: 'unit',
        align: 'center',
        width: 150
      },
      {
        title: '总人数',
        dataIndex: 'total',
        key: 'total',
        align: 'center',
        width: 100
      },
      {
        title: '女性',
        dataIndex: 'female',
        key: 'female',
        align: 'center',
        width: 80
      },
      {
        title: '女姚',
        dataIndex: 'married',
        key: 'married',
        align: 'center',
        width: 80
      },
      {
        title: '一档',
        dataIndex: 'level1',
        key: 'level1',
        align: 'center',
        width: 80
      },
      {
        title: '二档',
        dataIndex: 'level2',
        key: 'level2',
        align: 'center',
        width: 80
      },
      {
        title: '三档A',
        dataIndex: 'level3A',
        key: 'level3A',
        align: 'center',
        width: 80
      },
      {
        title: '三档B',
        dataIndex: 'level3B',
        key: 'level3B',
        align: 'center',
        width: 80
      },
      {
        title: '三档C',
        dataIndex: 'level3C',
        key: 'level3C',
        align: 'center',
        width: 80
      },
      {
        title: '三档D',
        dataIndex: 'level3D',
        key: 'level3D',
        align: 'center',
        width: 80
      },
      {
        title: '三档E',
        dataIndex: 'level3E',
        key: 'level3E',
        align: 'center',
        width: 80
      },
      {
        title: '三档F',
        dataIndex: 'level3F',
        key: 'level3F',
        align: 'center',
        width: 80
      },
      {
        title: '三档G',
        dataIndex: 'level3G',
        key: 'level3G',
        align: 'center',
        width: 80
      },
      {
        title: '三档H',
        dataIndex: 'level3H',
        key: 'level3H',
        align: 'center',
        width: 80
      },
      {
        title: '三档I',
        dataIndex: 'level3I',
        key: 'level3I',
        align: 'center',
        width: 80
      },
      {
        title: '三档自选',
        dataIndex: 'level3Custom',
        key: 'level3Custom',
        align: 'center',
        width: 100
      },
      {
        title: '联系人',
        dataIndex: 'contact',
        key: 'contact',
        align: 'center',
        width: 100
      },
      {
        title: '联系电话',
        dataIndex: 'phone',
        key: 'phone',
        align: 'center',
        width: 120
      },
      {
        title: '体检医院',
        dataIndex: 'hospital',
        key: 'hospital',
        align: 'center',
        width: 150
      }
    ]

    // 表格数据（模拟数据）
    const dataSource = ref([
      {
        id: 1,
        unit: '单位1',
        total: 100,
        female: 45,
        married: 30,
        level1: 20,
        level2: 25,
        level3A: 10,
        level3B: 8,
        level3C: 7,
        level3D: 6,
        level3E: 5,
        level3F: 4,
        level3G: 3,
        level3H: 2,
        level3I: 1,
        level3Custom: 9,
        contact: '张三',
        phone: '13800138000',
        hospital: '南山人民医院'
      },
      {
        id: 2,
        unit: '单位2',
        total: 85,
        female: 40,
        married: 28,
        level1: 18,
        level2: 22,
        level3A: 9,
        level3B: 7,
        level3C: 6,
        level3D: 5,
        level3E: 4,
        level3F: 3,
        level3G: 2,
        level3H: 1,
        level3I: 0,
        level3Custom: 8,
        contact: '李四',
        phone: '13900139000',
        hospital: '妇幼保健院'
      }
    ])

    // 搜索
    const handleSearch = () => {
      console.log('搜索:', searchForm)
      message.info('搜索功能待实现')
    }

    // 导出报表
    const handleExport = () => {
      try {
        // 准备导出数据
        const exportData = dataSource.value.map((item, index) => ({
          '序号': index + 1,
          '所在单位': item.unit,
          '总人数': item.total,
          '女性': item.female,
          '女姚': item.married,
          '一档': item.level1,
          '二档': item.level2,
          '三档A': item.level3A,
          '三档B': item.level3B,
          '三档C': item.level3C,
          '三档D': item.level3D,
          '三档E': item.level3E,
          '三档F': item.level3F,
          '三档G': item.level3G,
          '三档H': item.level3H,
          '三档I': item.level3I,
          '三档自选': item.level3Custom,
          '联系人': item.contact,
          '联系电话': item.phone,
          '体检医院': item.hospital
        }))
        
        // 创建工作簿
        const ws = XLSX.utils.json_to_sheet(exportData)
        const wb = XLSX.utils.book_new()
        XLSX.utils.book_append_sheet(wb, ws, '体检套餐人数分布')
        
        // 导出文件
        XLSX.writeFile(wb, '体检套餐人数分布.xlsx')
        
        message.success('导出成功')
      } catch (error) {
        console.error('导出失败:', error)
        message.error('导出失败')
      }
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

:deep(.ant-table-tbody > tr > td) {
  padding: 8px;
}

:deep(.ant-table-tbody > tr:hover > td) {
  background: #e6f7ff !important;
}

/* 表格边框 */
:deep(.ant-table-bordered > .ant-table-container > .ant-table-content > table > thead > tr > th),
:deep(.ant-table-bordered > .ant-table-container > .ant-table-content > table > tbody > tr > td) {
  border-right: 1px solid #f0f0f0;
}
</style>
