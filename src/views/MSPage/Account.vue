<template>
  <div class="page-container">
    <div class="page-content">
      <a-card :bordered="false">
        <!-- 搜索栏 -->
        <div class="toolbar">
          <a-input
            v-model:value="searchForm.name"
            placeholder="姓名"
            style="width: 150px"
          />
          <a-input
            v-model:value="searchForm.account"
            placeholder="账号"
            style="width: 150px; margin-left: 12px"
          />
          <a-select
            v-model:value="searchForm.role"
            placeholder="角色"
            style="width: 150px; margin-left: 12px"
            allowClear
          >
            <a-select-option value="财务专员">财务专员</a-select-option>
            <a-select-option value="主任">主任</a-select-option>
          </a-select>

          <a-button type="primary" @click="handleSearch" style="margin-left: 12px">
            <template #icon><SearchOutlined /></template>
            查询
          </a-button>

          <a-button @click="handleReset" style="margin-left: 12px">
            <template #icon><ReloadOutlined /></template>
            重置
          </a-button>

          <a-button type="primary" @click="handleAdd" style="margin-left: 12px">
            <template #icon><PlusOutlined /></template>
            新增账号
          </a-button>
        </div>

        <!-- 表格 -->
        <a-table
          :columns="columns"
          :data-source="dataSource"
          :pagination="pagination"
          :loading="loading"
          row-key="id"
          class="data-table"
          bordered
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'status'">
              <span>{{ record.status }}</span>
            </template>
            <template v-else-if="column.key === 'action'">
              <a-space>
                <a @click="handleConfigPermission(record)" style="color: #1890ff">配置权限</a>
                <a @click="handleEdit(record)" style="color: #1890ff">停用</a>
                <a @click="handleEdit(record)" style="color: #1890ff">编辑</a>
                <a @click="handleDelete(record)" style="color: #1890ff">删除</a>
                <a @click="handleResetPassword(record)" style="color: #1890ff">密码重置</a>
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
      >
        <a-form-item label="账号所属医院" name="hospital">
          <a-radio-group v-model:value="formData.hospital">
            <a-radio value="南山人民医院">南山人民医院</a-radio>
            <a-radio value="妇幼保健院">妇幼保健院</a-radio>
          </a-radio-group>
        </a-form-item>

        <a-form-item label="账号" name="account">
          <a-input v-model:value="formData.account" placeholder="账号" />
        </a-form-item>

        <a-form-item label="姓名" name="name">
          <a-input v-model:value="formData.name" placeholder="请输入姓名" />
        </a-form-item>

        <a-form-item label="手机号" name="phone">
          <a-input v-model:value="formData.phone" placeholder="请输入手机号" />
        </a-form-item>

        <a-form-item label="密码" name="password">
          <a-input-password v-model:value="formData.password" placeholder="请输入密码，支持6位" />
        </a-form-item>

        <a-form-item label="重复密码" name="confirmPassword">
          <a-input-password v-model:value="formData.confirmPassword" placeholder="请输入密码，支持6位" />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 配置权限弹窗 -->
    <a-modal
      v-model:open="permissionModalVisible"
      title="权限设置"
      width="1000px"
      ok-text="确定"
      cancel-text="取消"
      @ok="handlePermissionOk"
      @cancel="handlePermissionCancel"
    >
      <div class="permission-container">
        <div class="permission-header">
          <div class="header-item">角色</div>
          <div class="header-item">操作</div>
        </div>
        <div class="permission-content">
          <!-- 对接专员 -->
          <div class="permission-row">
            <div class="first-level">
              <a-checkbox v-model:checked="permissions.coordinator.checked">
                对接专员
              </a-checkbox>
            </div>
            <div class="second-level">
              <a-checkbox v-model:checked="permissions.coordinator.children.dataExport">数据导存</a-checkbox>
              <a-checkbox v-model:checked="permissions.coordinator.children.reportExport">报表导出</a-checkbox>
              <a-checkbox v-model:checked="permissions.coordinator.children.examConfig">体检配置</a-checkbox>
              <a-checkbox v-model:checked="permissions.coordinator.children.reportExport2">报表导出</a-checkbox>
              <a-checkbox v-model:checked="permissions.coordinator.children.examManage">生成体检</a-checkbox>
              <a-checkbox v-model:checked="permissions.coordinator.children.downloadList">下载名单</a-checkbox>
              <a-checkbox v-model:checked="permissions.coordinator.children.examList">体检名单</a-checkbox>
              <a-checkbox v-model:checked="permissions.coordinator.children.reportExport3">报表导出</a-checkbox>
              <a-checkbox v-model:checked="permissions.coordinator.children.dataManage">数据维护</a-checkbox>
              <a-checkbox v-model:checked="permissions.coordinator.children.reportExport4">报表导出</a-checkbox>
            </div>
          </div>

          <!-- 主任 -->
          <div class="permission-row">
            <div class="first-level">
              <a-checkbox v-model:checked="permissions.director.checked">
                主任
              </a-checkbox>
            </div>
            <div class="second-level">
              <a-checkbox v-model:checked="permissions.director.children.downloadList">下载名单</a-checkbox>
              <a-checkbox v-model:checked="permissions.director.children.examList">生成体检</a-checkbox>
              <a-checkbox v-model:checked="permissions.director.children.reportExport">报表导出</a-checkbox>
              <a-checkbox v-model:checked="permissions.director.children.dataManage">数据</a-checkbox>
              <a-checkbox v-model:checked="permissions.director.children.reportExport2">报表导出</a-checkbox>
            </div>
          </div>

          <!-- 财务 -->
          <div class="permission-row">
            <div class="first-level">
              <a-checkbox v-model:checked="permissions.finance.checked">
                财务
              </a-checkbox>
            </div>
            <div class="second-level">
              <a-checkbox v-model:checked="permissions.finance.children.downloadList">下载名单</a-checkbox>
              <a-checkbox v-model:checked="permissions.finance.children.uploadFile">上传附件</a-checkbox>
              <a-checkbox v-model:checked="permissions.finance.children.deleteFile">删除附件</a-checkbox>
              <a-checkbox v-model:checked="permissions.finance.children.viewDetail">健全明细</a-checkbox>
              <a-checkbox v-model:checked="permissions.finance.children.reportExport">报表导出</a-checkbox>
              <a-checkbox v-model:checked="permissions.finance.children.dataManage">数据</a-checkbox>
              <a-checkbox v-model:checked="permissions.finance.children.reportExport2">报表导出</a-checkbox>
            </div>
          </div>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script>
import { defineComponent, ref, reactive } from 'vue'
import { message, Modal } from 'ant-design-vue'
import { SearchOutlined, ReloadOutlined, PlusOutlined } from '@ant-design/icons-vue'

export default defineComponent({
  name: 'MSPage',
  components: {
    SearchOutlined,
    ReloadOutlined,
    PlusOutlined
  },
  setup() {
    const loading = ref(false)
    const modalVisible = ref(false)
    const permissionModalVisible = ref(false)
    const modalTitle = ref('新增账号')
    const formRef = ref(null)
    const isEdit = ref(false)

    // 搜索表单
    const searchForm = reactive({
      name: '',
      account: '',
      role: undefined
    })

    // 表格列定义
    const columns = [
      {
        title: '所属医院',
        dataIndex: 'hospital',
        key: 'hospital',
        align: 'center',
        width: 150
      },
      {
        title: '角色',
        dataIndex: 'role',
        key: 'role',
        align: 'center',
        width: 120
      },
      {
        title: '账号',
        dataIndex: 'account',
        key: 'account',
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
        title: '手机号',
        dataIndex: 'phone',
        key: 'phone',
        align: 'center',
        width: 130
      },
      {
        title: '创建时间',
        dataIndex: 'createTime',
        key: 'createTime',
        align: 'center',
        width: 180
      },
      {
        title: '状态',
        key: 'status',
        dataIndex: 'status',
        align: 'center',
        width: 100
      },
      {
        title: '操作',
        key: 'action',
        align: 'center',
        width: 350
      }
    ]

    // 表格数据
    const dataSource = ref([
      {
        id: 1,
        hospital: '南山人民医院',
        role: '主任',
        account: 'jarry',
        name: '赵小刚',
        phone: '18681503244',
        createTime: '2025-4-12 9:01:02',
        status: '已启用'
      },
      {
        id: 2,
        hospital: '南山人民医院',
        role: '财务',
        account: 'mike',
        name: '李雪津',
        phone: '18681503244',
        createTime: '2025-4-10 9:01:02',
        status: '已启用'
      },
      {
        id: 3,
        hospital: '南山人民医院',
        role: '对接专员',
        account: 'dengkeke',
        name: '王丽丽',
        phone: '18681503244',
        createTime: '2025-4-08 9:01:02',
        status: '已启用'
      },
      {
        id: 4,
        hospital: '南山人民医院',
        role: '对接专员',
        account: 'tina',
        name: '何可可',
        phone: '18681503244',
        createTime: '2025-4-01 9:01:02',
        status: '已启用'
      },
      {
        id: 5,
        hospital: '南山人民医院',
        role: '对接专员',
        account: 'qixi',
        name: '李亚琪',
        phone: '18681503244',
        createTime: '2025-4-12 9:01:02',
        status: '已启用'
      },
      {
        id: 6,
        hospital: '南山人民医院',
        role: '对接专员',
        account: 'xiaomei',
        name: '马小美',
        phone: '18681503244',
        createTime: '2025-4-10 9:01:02',
        status: '已停用'
      }
    ])

    // 分页配置
    const pagination = reactive({
      current: 1,
      pageSize: 10,
      total: 6,
      showSizeChanger: true,
      showQuickJumper: true,
      showTotal: (total) => `共 ${total} 条`
    })

    // 表单数据
    const formData = reactive({
      hospital: '南山人民医院',
      account: '',
      name: '',
      phone: '',
      password: '',
      confirmPassword: ''
    })

    // 表单验证规则
    const rules = {
      hospital: [
        { required: true, message: '请选择所属医院', trigger: 'change' }
      ],
      account: [
        { required: true, message: '请输入账号', trigger: 'blur' }
      ],
      name: [
        { required: true, message: '请输入姓名', trigger: 'blur' }
      ],
      phone: [
        { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
      ],
      password: [
        { min: 6, message: '密码至少6位', trigger: 'blur' }
      ],
      confirmPassword: [
        {
          validator: (rule, value) => {
            if (value && value !== formData.password) {
              return Promise.reject('两次输入的密码不一致')
            }
            return Promise.resolve()
          },
          trigger: 'blur'
        }
      ]
    }

    // 权限配置
    const permissions = reactive({
      coordinator: {
        checked: false,
        children: {
          dataExport: false,
          reportExport: false,
          examConfig: false,
          reportExport2: false,
          examManage: false,
          downloadList: false,
          examList: false,
          reportExport3: false,
          dataManage: false,
          reportExport4: false
        }
      },
      director: {
        checked: false,
        children: {
          downloadList: false,
          examList: false,
          reportExport: false,
          dataManage: false,
          reportExport2: false
        }
      },
      finance: {
        checked: false,
        children: {
          downloadList: false,
          uploadFile: false,
          deleteFile: false,
          viewDetail: false,
          reportExport: false,
          dataManage: false,
          reportExport2: false
        }
      }
    })

    // 搜索
    const handleSearch = () => {
      console.log('搜索:', searchForm)
      message.info('搜索功能待实现')
    }

    // 重置
    const handleReset = () => {
      searchForm.name = ''
      searchForm.account = ''
      searchForm.role = undefined
    }

    // 新增
    const handleAdd = () => {
      isEdit.value = false
      modalTitle.value = '新增账号'
      formData.hospital = '南山人民医院'
      formData.account = ''
      formData.name = ''
      formData.phone = ''
      formData.password = ''
      formData.confirmPassword = ''
      modalVisible.value = true
    }

    // 编辑
    const handleEdit = (record) => {
      isEdit.value = true
      modalTitle.value = '编辑账号'
      formData.hospital = record.hospital
      formData.account = record.account
      formData.name = record.name
      formData.phone = record.phone
      formData.password = ''
      formData.confirmPassword = ''
      modalVisible.value = true
    }

    // 配置权限
    const handleConfigPermission = (record) => {
      permissionModalVisible.value = true
    }

    // 删除
    const handleDelete = (record) => {
      Modal.confirm({
        title: '删除确认',
        content: `确定要删除账号"${record.account}"吗？`,
        okText: '确定',
        okType: 'primary',
        cancelText: '取消',
        onOk() {
          message.success('删除成功')
        }
      })
    }

    // 重置密码
    const handleResetPassword = (record) => {
      Modal.confirm({
        title: '重置密码',
        content: `确定要重置账号"${record.account}"的密码吗？`,
        okText: '确定',
        okType: 'primary',
        cancelText: '取消',
        onOk() {
          message.success('密码重置成功')
        }
      })
    }

    // 弹窗确定
    const handleModalOk = async () => {
      try {
        await formRef.value.validate()
        message.success(isEdit.value ? '编辑成功' : '新增成功')
        modalVisible.value = false
      } catch (error) {
        console.log('表单验证失败:', error)
      }
    }

    // 弹窗取消
    const handleModalCancel = () => {
      modalVisible.value = false
    }

    // 权限弹窗确定
    const handlePermissionOk = () => {
      message.success('权限配置成功')
      permissionModalVisible.value = false
    }

    // 权限弹窗取消
    const handlePermissionCancel = () => {
      permissionModalVisible.value = false
    }

    return {
      loading,
      searchForm,
      columns,
      dataSource,
      pagination,
      modalVisible,
      permissionModalVisible,
      modalTitle,
      formRef,
      formData,
      rules,
      permissions,
      handleSearch,
      handleReset,
      handleAdd,
      handleEdit,
      handleConfigPermission,
      handleDelete,
      handleResetPassword,
      handleModalOk,
      handleModalCancel,
      handlePermissionOk,
      handlePermissionCancel,
      SearchOutlined,
      ReloadOutlined,
      PlusOutlined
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
  background: #fafafa;
  font-weight: 600;
  color: #262626;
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

/* 权限配置弹窗 */
.permission-container {
  background: #f5f5f5;
  border-radius: 4px;
  overflow: hidden;
}

.permission-header {
  display: flex;
  background: #e8e8e8;
  padding: 12px 16px;
  font-weight: 600;
}

.header-item {
  flex: 1;
  text-align: center;
}

.permission-content {
  background: #fff;
}

.permission-row {
  display: flex;
  border-bottom: 1px solid #f0f0f0;
  min-height: 50px;
}

.permission-row:last-child {
  border-bottom: none;
}

.first-level {
  flex: 1;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  background: #fafafa;
  border-right: 1px solid #f0f0f0;
}

.second-level {
  flex: 1;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

:deep(.ant-checkbox-wrapper) {
  margin-right: 0;
}
</style>
