<template>
  <div class="page-container">
    <div class="page-content">
      <a-card :bordered="false">
        <!-- 搜索栏 -->
        <div class="toolbar">
          <a-select
            v-model:value="searchForm.dateType"
            placeholder="请选择日期类型"
            style="width: 110px"
          >
            <a-select-option value="arrival">到检日期</a-select-option>
            <a-select-option value="total">总检日期</a-select-option>
          </a-select>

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

          <a-select
            v-model:value="searchForm.level"
            placeholder="档次"
            style="width: 120px; margin-left: 12px"
            allowClear
          >
            <a-select-option value="一档">一档</a-select-option>
            <a-select-option value="二档">二档</a-select-option>
            <a-select-option value="三档">三档</a-select-option>
          </a-select>

          <a-select
            v-model:value="searchForm.hasExam"
            placeholder="是否体检"
            style="width: 120px; margin-left: 12px"
            allowClear
          >
            <a-select-option value="是">是</a-select-option>
            <a-select-option value="否">否</a-select-option>
          </a-select>

          <a-select
            v-model:value="searchForm.hasQuestionnaire"
            placeholder="是否填写问卷"
            style="width: 150px; margin-left: 12px"
            allowClear
          >
            <a-select-option value="是">已填写</a-select-option>
            <a-select-option value="否">未填写</a-select-option>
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
          南山区企业高管人员体检明细表
        </div>

        <!-- 表格 -->
        <a-table
          :columns="columns"
          :data-source="tableData"
          :pagination="false"
          :loading="loading"
          row-key="key"
          class="data-table"
          :scroll="{ x: 3500 }"
          bordered
        >
          <template #bodyCell="{ column, record, index }">
            <template v-if="column.key === 'index'">
              <span v-if="record.rowSpan > 0">{{ record.displayIndex }}</span>
            </template>
            <template v-else-if="column.key === 'refuseItems'">
              {{ record.refuseItem }}
            </template>
            <template v-else-if="column.key === 'refuseItemCost'">
              {{ record.refuseItemCost }}
            </template>
          </template>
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
import * as XLSX from 'xlsx'

export default defineComponent({
  name: 'ExamCostDetail',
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
      mainUnit: null,
      subUnit: null,
      hospital: null,
      level: null,
      hasExam: null,
      hasQuestionnaire: null
    })

    // 表格列定义
    const columns = [
      {
        title: '序号',
        key: 'index',
        align: 'center',
        width: 60,
        fixed: 'left',
        customCell: (record) => {
          if (record.rowSpan === 0) {
            return { rowSpan: 0 }
          }
          return { rowSpan: record.rowSpan }
        }
      },
      {
        title: '到检日期',
        dataIndex: 'arrivalDate',
        key: 'arrivalDate',
        align: 'center',
        width: 100,
        customCell: (record) => {
          if (record.rowSpan === 0) {
            return { rowSpan: 0 }
          }
          return { rowSpan: record.rowSpan }
        }
      },
      {
        title: '总检日期',
        dataIndex: 'totalDate',
        key: 'totalDate',
        align: 'center',
        width: 100,
        customCell: (record) => {
          if (record.rowSpan === 0) {
            return { rowSpan: 0 }
          }
          return { rowSpan: record.rowSpan }
        }
      },
      {
        title: '主要单位',
        dataIndex: 'mainUnit',
        key: 'mainUnit',
        align: 'center',
        width: 150,
        customCell: (record) => {
          if (record.rowSpan === 0) {
            return { rowSpan: 0 }
          }
          return { rowSpan: record.rowSpan }
        }
      },
      {
        title: '所在单位',
        dataIndex: 'subUnit',
        key: 'subUnit',
        align: 'center',
        width: 150,
        customCell: (record) => {
          if (record.rowSpan === 0) {
            return { rowSpan: 0 }
          }
          return { rowSpan: record.rowSpan }
        }
      },
      {
        title: '主要岗位',
        dataIndex: 'mainPosition',
        key: 'mainPosition',
        align: 'center',
        width: 120,
        customCell: (record) => {
          if (record.rowSpan === 0) {
            return { rowSpan: 0 }
          }
          return { rowSpan: record.rowSpan }
        }
      },
      {
        title: '所在岗位',
        dataIndex: 'subPosition',
        key: 'subPosition',
        align: 'center',
        width: 120,
        customCell: (record) => {
          if (record.rowSpan === 0) {
            return { rowSpan: 0 }
          }
          return { rowSpan: record.rowSpan }
        }
      },
      {
        title: '姓名',
        dataIndex: 'name',
        key: 'name',
        align: 'center',
        width: 100,
        customCell: (record) => {
          if (record.rowSpan === 0) {
            return { rowSpan: 0 }
          }
          return { rowSpan: record.rowSpan }
        }
      },
      {
        title: '性别',
        dataIndex: 'gender',
        key: 'gender',
        align: 'center',
        width: 60,
        customCell: (record) => {
          if (record.rowSpan === 0) {
            return { rowSpan: 0 }
          }
          return { rowSpan: record.rowSpan }
        }
      },
      {
        title: '民族',
        dataIndex: 'nation',
        key: 'nation',
        align: 'center',
        width: 80,
        customCell: (record) => {
          if (record.rowSpan === 0) {
            return { rowSpan: 0 }
          }
          return { rowSpan: record.rowSpan }
        }
      },
      {
        title: '身份',
        dataIndex: 'identity',
        key: 'identity',
        align: 'center',
        width: 100,
        customCell: (record) => {
          if (record.rowSpan === 0) {
            return { rowSpan: 0 }
          }
          return { rowSpan: record.rowSpan }
        }
      },
      {
        title: '身份证号',
        dataIndex: 'idCard',
        key: 'idCard',
        align: 'center',
        width: 180,
        customCell: (record) => {
          if (record.rowSpan === 0) {
            return { rowSpan: 0 }
          }
          return { rowSpan: record.rowSpan }
        }
      },
      {
        title: '手机',
        dataIndex: 'phone',
        key: 'phone',
        align: 'center',
        width: 120,
        customCell: (record) => {
          if (record.rowSpan === 0) {
            return { rowSpan: 0 }
          }
          return { rowSpan: record.rowSpan }
        }
      },
      {
        title: '年龄',
        dataIndex: 'age',
        key: 'age',
        align: 'center',
        width: 60,
        customCell: (record) => {
          if (record.rowSpan === 0) {
            return { rowSpan: 0 }
          }
          return { rowSpan: record.rowSpan }
        }
      },
      {
        title: '婚姻状况',
        dataIndex: 'maritalStatus',
        key: 'maritalStatus',
        align: 'center',
        width: 100,
        customCell: (record) => {
          if (record.rowSpan === 0) {
            return { rowSpan: 0 }
          }
          return { rowSpan: record.rowSpan }
        }
      },
      {
        title: '手机',
        dataIndex: 'phone2',
        key: 'phone2',
        align: 'center',
        width: 120,
        customCell: (record) => {
          if (record.rowSpan === 0) {
            return { rowSpan: 0 }
          }
          return { rowSpan: record.rowSpan }
        }
      },
      {
        title: '套餐',
        dataIndex: 'package',
        key: 'package',
        align: 'center',
        width: 200,
        customCell: (record) => {
          if (record.rowSpan === 0) {
            return { rowSpan: 0 }
          }
          return { rowSpan: record.rowSpan }
        }
      },
      {
        title: '拒检项目',
        key: 'refuseItems',
        align: 'center',
        width: 150
      },
      {
        title: '拒检项目费用',
        key: 'refuseItemCost',
        align: 'center',
        width: 120
      },
      {
        title: '体检费用',
        dataIndex: 'examCost',
        key: 'examCost',
        align: 'center',
        width: 100,
        customCell: (record) => {
          if (record.rowSpan === 0) {
            return { rowSpan: 0 }
          }
          return { rowSpan: record.rowSpan }
        }
      },
      {
        title: '应收费用',
        dataIndex: 'shouldPay',
        key: 'shouldPay',
        align: 'center',
        width: 100,
        customCell: (record) => {
          if (record.rowSpan === 0) {
            return { rowSpan: 0 }
          }
          return { rowSpan: record.rowSpan }
        }
      },
      {
        title: '实收费用',
        dataIndex: 'actualPay',
        key: 'actualPay',
        align: 'center',
        width: 100,
        customCell: (record) => {
          if (record.rowSpan === 0) {
            return { rowSpan: 0 }
          }
          return { rowSpan: record.rowSpan }
        }
      },
      {
        title: '医院',
        dataIndex: 'hospital',
        key: 'hospital',
        align: 'center',
        width: 150,
        customCell: (record) => {
          if (record.rowSpan === 0) {
            return { rowSpan: 0 }
          }
          return { rowSpan: record.rowSpan }
        }
      },
      {
        title: '医生建议',
        dataIndex: 'doctorAdvice',
        key: 'doctorAdvice',
        align: 'center',
        width: 200,
        customCell: (record) => {
          if (record.rowSpan === 0) {
            return { rowSpan: 0 }
          }
          return { rowSpan: record.rowSpan }
        }
      },
      {
        title: '体检结论',
        dataIndex: 'examResult',
        key: 'examResult',
        align: 'center',
        width: 200,
        customCell: (record) => {
          if (record.rowSpan === 0) {
            return { rowSpan: 0 }
          }
          return { rowSpan: record.rowSpan }
        }
      },
      {
        title: '备注',
        dataIndex: 'remark',
        key: 'remark',
        align: 'center',
        width: 200,
        customCell: (record) => {
          if (record.rowSpan === 0) {
            return { rowSpan: 0 }
          }
          return { rowSpan: record.rowSpan }
        }
      }
    ]

    // 原始数据（模拟数据）
    const rawData = ref([
      {
        id: 1,
        arrivalDate: '2025-03-25',
        totalDate: '2025-09-12',
        mainUnit: '教科体局',
        subUnit: '教科体局机关',
        mainPosition: '教科体局',
        subPosition: '小学',
        name: '李四',
        gender: '女',
        nation: '汉族',
        identity: '已婚',
        idCard: '19107409806',
        phone: '43062419650421052B',
        age: 35,
        maritalStatus: '二婚',
        phone2: '',
        package: '2025年干部二档(女性已婚)',
        refuseItems: [
          { item: '大生化全项', cost: 17.00 },
          { item: '大便常规', cost: 2.00 }
        ],
        examCost: 6111.00,
        shouldPay: 19.00,
        actualPay: 6092.00,
        hospital: '南山区妇幼保健院',
        doctorAdvice: '建议复查',
        examResult: '单纯性肥胖',
        remark: '已到检'
      }
    ])

    // 处理表格数据（将拒检项目展开为多行）
    const tableData = computed(() => {
      const result = []
      let displayIndex = 1
      
      rawData.value.forEach((item) => {
        const refuseItems = item.refuseItems || []
        const rowSpan = refuseItems.length || 1
        
        if (refuseItems.length === 0) {
          // 没有拒检项目
          result.push({
            ...item,
            key: `${item.id}-0`,
            displayIndex,
            rowSpan: 1,
            refuseItem: '',
            refuseItemCost: ''
          })
        } else {
          // 有拒检项目，展开为多行
          refuseItems.forEach((refuse, index) => {
            result.push({
              ...item,
              key: `${item.id}-${index}`,
              displayIndex,
              rowSpan: index === 0 ? rowSpan : 0,
              refuseItem: refuse.item,
              refuseItemCost: refuse.cost
            })
          })
        }
        
        displayIndex++
      })
      
      return result
    })

    // 搜索
    const handleSearch = () => {
      console.log('搜索:', searchForm)
      message.info('搜索功能待实现')
    }

    // 导出到Excel
    const handleExport = () => {
      try {
        // 准备导出数据
        const exportData = []
        
        rawData.value.forEach((item, index) => {
          const refuseItems = item.refuseItems || []
          
          if (refuseItems.length === 0) {
            exportData.push({
              '序号': index + 1,
              '到检日期': item.arrivalDate,
              '总检日期': item.totalDate,
              '主要单位': item.mainUnit,
              '所在单位': item.subUnit,
              '主要岗位': item.mainPosition,
              '所在岗位': item.subPosition,
              '姓名': item.name,
              '性别': item.gender,
              '民族': item.nation,
              '身份': item.identity,
              '身份证号': item.idCard,
              '手机': item.phone,
              '年龄': item.age,
              '婚姻状况': item.maritalStatus,
              '套餐': item.package,
              '拒检项目': '',
              '拒检项目费用': '',
              '体检费用': item.examCost,
              '应收费用': item.shouldPay,
              '实收费用': item.actualPay,
              '医院': item.hospital,
              '医生建议': item.doctorAdvice,
              '体检结论': item.examResult,
              '备注': item.remark
            })
          } else {
            refuseItems.forEach((refuse) => {
              exportData.push({
                '序号': index + 1,
                '到检日期': item.arrivalDate,
                '总检日期': item.totalDate,
                '主要单位': item.mainUnit,
                '所在单位': item.subUnit,
                '主要岗位': item.mainPosition,
                '所在岗位': item.subPosition,
                '姓名': item.name,
                '性别': item.gender,
                '民族': item.nation,
                '身份': item.identity,
                '身份证号': item.idCard,
                '手机': item.phone,
                '年龄': item.age,
                '婚姻状况': item.maritalStatus,
                '套餐': item.package,
                '拒检项目': refuse.item,
                '拒检项目费用': refuse.cost,
                '体检费用': item.examCost,
                '应收费用': item.shouldPay,
                '实收费用': item.actualPay,
                '医院': item.hospital,
                '医生建议': item.doctorAdvice,
                '体检结论': item.examResult,
                '备注': item.remark
              })
            })
          }
        })
        
        // 创建工作簿
        const ws = XLSX.utils.json_to_sheet(exportData)
        const wb = XLSX.utils.book_new()
        XLSX.utils.book_append_sheet(wb, ws, '体检费用明细表')
        
        // 导出文件
        XLSX.writeFile(wb, '南山区企业高管人员体检明细表.xlsx')
        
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
      tableData,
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
  margin: 20px 0;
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
