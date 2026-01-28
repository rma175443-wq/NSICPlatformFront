<template>
  <div class="page-container">
    <div class="page-content">
      <a-card :bordered="false">
        <!-- 搜索和操作区 -->
        <div class="toolbar">
          <div class="toolbar-left">
            <a-input
              v-model:value="searchText"
              placeholder="请输入体检年度"
              style="width: 200px"
            />
            <a-button type="primary" @click="handleSearch" class="primaryBtn" style="margin-left: 8px">
              <template #icon><SearchOutlined /></template>
              查询
            </a-button>
            <a-button @click="handleRefresh" style="margin-left: 8px">
              <template #icon><ReloadOutlined /></template>
              重置
            </a-button>
            <a-button type="primary" @click="handleAdd" class="primaryBtn" style="margin-left: 8px">
              <template #icon><PlusOutlined /></template>
              新增体检年度
            </a-button>
          </div>
        </div>

        <!-- 表格 -->
        <a-table
          :columns="columns"
          :data-source="dataSource"
          :row-selection="rowSelection"
          :pagination="pagination"
          :loading="loading"
          row-key="id"
          class="data-table"
          bordered
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'action'">
              <a-space>
                <a-button type="link" size="small" @click="handleEdit(record)">
                  编辑
                </a-button>
                <a-button type="link" danger size="small" @click="handleDelete(record)">
                  删除
                </a-button>
              </a-space>
            </template>
          </template>
        </a-table>
      </a-card>
    </div>

    <!-- 新增/编辑弹窗 -->
    <a-modal
      v-model:open="modalVisible"
      :title="modalTitle"
      width="600px"
      :maskClosable="false"
      ok-text="确定"
      cancel-text="取消"
      @ok="handleModalOk"
      @cancel="handleModalCancel"
    >
      <a-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        :label-col="{ span: 6 }"
        :wrapper-col="{ span: 16 }"
        style="margin-top: 24px"
      >
        <a-form-item label="体检年度" name="examYear" required>
          <a-input 
            v-model:value="formData.examYear" 
            placeholder="请输入"
            maxlength="4"
            @keypress="handleYearKeyPress"
          />
        </a-form-item>
        <a-form-item label="开始日期" name="startDate" required>
          <a-date-picker 
            v-model:value="formData.startDate" 
            placeholder="请选择"
            style="width: 100%"
            format="YYYY-MM-DD"
          />
        </a-form-item>
        <a-form-item label="结束日期" name="endDate">
          <a-date-picker 
            v-model:value="formData.endDate" 
            placeholder="请选择"
            style="width: 100%"
            format="YYYY-MM-DD"
            :disabled-date="disabledEndDate"
          />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script>
import { defineComponent, ref, reactive, onMounted } from 'vue'
import { message, Modal } from 'ant-design-vue'
import { SearchOutlined, ReloadOutlined, PlusOutlined } from '@ant-design/icons-vue'
import dayjs from 'dayjs'

export default defineComponent({
  name: 'Account',
  components: {
    SearchOutlined,
    ReloadOutlined,
    PlusOutlined
  },
  setup() {
    const loading = ref(false)
    const searchText = ref('')
    const modalVisible = ref(false)
    const modalTitle = ref('新增体检年度')
    const formRef = ref(null)
    const isEdit = ref(false)
    const editingId = ref(null)

    // 表格列定义
    const columns = [
      {
        title: '体检年度',
        dataIndex: 'examYear',
        key: 'examYear',
        align: 'center',
        width: 200
      },
      {
        title: '开始日期',
        dataIndex: 'startDate',
        key: 'startDate',
        align: 'center',
        width: 200
      },
      {
        title: '结束日期',
        dataIndex: 'endDate',
        key: 'endDate',
        align: 'center',
        width: 200
      },
      {
        title: '操作',
        key: 'action',
        align: 'center',
        width: 150
      }
    ]

    // 表格数据
    const dataSource = ref([
      { id: 1, examYear: '2026', startDate: '2026-3-1', endDate: '2027-2-28' },
      { id: 2, examYear: '2025', startDate: '2025-3-1', endDate: '2026-2-28' },
      { id: 3, examYear: '2024', startDate: '2024-3-1', endDate: '2025-2-28' },
      { id: 4, examYear: '2023', startDate: '2023-3-1', endDate: '2024-2-28' }
    ])

    // 分页配置
    const pagination = reactive({
      current: 1,
      pageSize: 10,
      total: 4,
      showSizeChanger: true,
      showQuickJumper: true,
      showTotal: (total) => `共 ${total} 条`
    })

    // 表单数据
    const formData = reactive({
      examYear: '',
      startDate: null,
      endDate: null
    })

    // 表单验证规则
    const rules = {
      examYear: [
        { required: true, message: '请输入体检年度', trigger: 'blur' },
        { 
          pattern: /^\d{4}$/, 
          message: '请输入4位年份', 
          trigger: 'blur' 
        },
        {
          validator: (rule, value) => {
            if (value) {
              const year = parseInt(value)
              if (year < 1900 || year > 2100) {
                return Promise.reject('年份范围应在1900-2100之间')
              }
            }
            return Promise.resolve()
          },
          trigger: 'blur'
        }
      ],
      startDate: [
        { required: true, message: '请选择开始日期', trigger: 'change' }
      ],
      endDate: [
        {
          validator: (rule, value) => {
            if (value && formData.startDate) {
              if (dayjs(value).isBefore(dayjs(formData.startDate))) {
                return Promise.reject('结束日期不能早于开始日期')
              }
            }
            return Promise.resolve()
          },
          trigger: 'change'
        }
      ]
    }

    // 限制只能输入数字
    const handleYearKeyPress = (e) => {
      const charCode = e.which ? e.which : e.keyCode
      if (charCode < 48 || charCode > 57) {
        e.preventDefault()
      }
    }
    
    // 禁用结束日期（不能早于开始日期）
    const disabledEndDate = (current) => {
      if (!formData.startDate) {
        return false
      }
      return current && current < dayjs(formData.startDate).startOf('day')
    }

    // 搜索
    const handleSearch = () => {
      console.log('搜索:', searchText.value)
      message.info('搜索功能待实现')
    }

    // 刷新
    const handleRefresh = () => {
      loading.value = true
      setTimeout(() => {
        loading.value = false
      }, 500)
    }

    // 新增
    const handleAdd = () => {
      isEdit.value = false
      modalTitle.value = '新增体检年度'
      formData.examYear = ''
      formData.startDate = null
      formData.endDate = null
      modalVisible.value = true
    }

    // 编辑
    const handleEdit = (record) => {
      isEdit.value = true
      editingId.value = record.id
      modalTitle.value = '编辑体检年度'
      formData.examYear = record.examYear
      formData.startDate = dayjs(record.startDate)
      formData.endDate = dayjs(record.endDate)
      modalVisible.value = true
    }

    // 删除单条
    const handleDelete = (record) => {
      Modal.confirm({
        title: '删除确认',
        content: `确定要删除体检年度"${record.examYear}"吗？删除后不可恢复！`,
        okText: '确定',
        okType: 'danger',
        cancelText: '取消',
        onOk() {
          const index = dataSource.value.findIndex(item => item.id === record.id)
          if (index > -1) {
            dataSource.value.splice(index, 1)
            pagination.total--
            message.success('删除成功')
          }
        }
      })
    }

    // 弹窗确定
    const handleModalOk = async () => {
      try {
        await formRef.value.validate()
        
        if (isEdit.value) {
          // 编辑
          const index = dataSource.value.findIndex(item => item.id === editingId.value)
          if (index > -1) {
            dataSource.value[index] = {
              ...dataSource.value[index],
              examYear: formData.examYear,
              startDate: dayjs(formData.startDate).format('YYYY-M-D'),
              endDate: dayjs(formData.endDate).format('YYYY-M-D')
            }
            message.success('编辑成功')
          }
        } else {
          // 新增
          const newId = Math.max(...dataSource.value.map(item => item.id)) + 1
          dataSource.value.unshift({
            id: newId,
            examYear: formData.examYear,
            startDate: dayjs(formData.startDate).format('YYYY-M-D'),
            endDate: dayjs(formData.endDate).format('YYYY-M-D')
          })
          pagination.total++
          message.success('新增成功')
        }
        
        modalVisible.value = false
      } catch (error) {
        console.log('表单验证失败:', error)
      }
    }

    // 弹窗取消
    const handleModalCancel = () => {
      modalVisible.value = false
    }

    onMounted(() => {
      // 初始化数据
    })

    return {
      loading,
      searchText,
      columns,
      dataSource,
      pagination,
      modalVisible,
      modalTitle,
      formRef,
      formData,
      rules,
      handleYearKeyPress,
      disabledEndDate,
      handleSearch,
      handleRefresh,
      handleAdd,
      handleEdit,
      handleDelete,
      handleModalOk,
      handleModalCancel,
      SearchOutlined,
      ReloadOutlined,
      PlusOutlined
    }
  }
})
</script>

<style scoped>
.page-container {
  /* padding: 24px; */
  /* background: #f0f2f5; */
  min-height: calc(100vh - 64px);
}

.page-content {
  background: #fff;
}

/* 工具栏 */
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.toolbar-left {
  display: flex;
  align-items: center;
}

.toolbar-left button.primaryBtn {
  background: #1890ff;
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

/* 弹窗样式 */
:deep(.ant-modal-header) {
  border-bottom: 1px solid #f0f0f0;
}

:deep(.ant-modal-footer) {
  border-top: 1px solid #f0f0f0;
  padding: 10px 16px;
}

:deep(.ant-form-item-label > label) {
  font-weight: 500;
}

:deep(.ant-form-item-label > label.ant-form-item-required:not(.ant-form-item-required-mark-optional)::before) {
  color: #ff4d4f;
}
</style>
