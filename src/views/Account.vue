<template>
  <div class="page-container">
    <div class="page-content">
      <a-card :bordered="false">
        <!-- 搜索和操作区 -->
        <div class="toolbar">
          <div class="toolbar-left">
            <a-input
              v-model:value="searchForm.name"
              placeholder="姓名"
              style="width: 150px"
            />
            <a-input
              v-model:value="searchForm.account"
              placeholder="账号"
              style="width: 150px; margin-left: 8px"
            />
            <a-select
              v-model:value="searchForm.hospital"
              placeholder="体检医院"
              style="width: 200px; margin-left: 8px"
              allowClear
            >
              <a-select-option value="南山人民医院">南山人民医院</a-select-option>
              <a-select-option value="妇幼保健院">妇幼保健院</a-select-option>
            </a-select>
            <a-button type="primary" @click="handleSearch" style="margin-left: 8px">
              <template #icon><SearchOutlined /></template>
              查询
            </a-button>
            <a-button @click="handleReset" style="margin-left: 8px">
              <template #icon><ReloadOutlined /></template>
              重置
            </a-button>
            <a-button type="primary" @click="handleAdd" style="margin-left: 8px">
              <template #icon><PlusOutlined /></template>
              新增账号
            </a-button>
          </div>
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
              <a-tag :color="record.status === '已启用' ? 'success' : 'default'">
                {{ record.status }}
              </a-tag>
            </template>
            <template v-if="column.key === 'action'">
              <a-space>
                <a-button type="link" size="small" @click="handleConfigPermission(record)">
                  配置权限
                </a-button>
                <a-button type="link" danger size="small" @click="handleDisable(record)">
                  停用
                </a-button>
                <a-button type="link" size="small" @click="handleEdit(record)">
                  编辑
                </a-button>
                <a-button type="link" danger size="small" @click="handleDelete(record)">
                  删除
                </a-button>
                <a-button type="link" size="small" @click="handleResetPassword(record)">
                  密码重置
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
        <a-form-item label="账号所属医院" name="hospital" required>
          <a-select
            v-model:value="formData.hospital"
            placeholder="请选择"
          >
            <a-select-option value="南山人民医院">南山人民医院</a-select-option>
            <a-select-option value="妇幼保健院">妇幼保健院</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="账号" name="account" required>
          <a-input 
            v-model:value="formData.account" 
            placeholder="请输入账号"
          />
        </a-form-item>
        <a-form-item label="姓名" name="name" required>
          <a-input 
            v-model:value="formData.name" 
            placeholder="请输入姓名"
          />
        </a-form-item>
        <a-form-item label="手机号" name="phone">
          <a-input 
            v-model:value="formData.phone" 
            placeholder="请输入手机号"
          />
        </a-form-item>
        <a-form-item label="密码" name="password">
          <a-input-password 
            v-model:value="formData.password" 
            placeholder="请输入密码，至少6位"
          />
        </a-form-item>
        <a-form-item label="密码确认" name="confirmPassword">
          <a-input-password 
            v-model:value="formData.confirmPassword" 
            placeholder="请再次输入密码"
          />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 配置权限弹窗 -->
    <a-modal
      v-model:open="permissionModalVisible"
      title="权限配置"
      width="950px"
      :maskClosable="false"
    >
      <div class="permission-container">
        <div class="permission-header">
          <div class="header-item">一级菜单</div>
          <div class="header-item">二级菜单</div>
        </div>
        <div class="permission-content">
          <!-- 首页 -->
          <div class="permission-row">
            <div class="first-level">
              <a-checkbox 
                v-model:checked="permissions.home.checked"
                @change="handleFirstLevelChange('home')"
              >
                首页
              </a-checkbox>
            </div>
            <div class="second-level">
              <a-checkbox 
                v-model:checked="permissions.home.children.home"
              >
                首页
              </a-checkbox>
              <a-checkbox 
                v-model:checked="permissions.home.children.config"
              >
                体检年度配置
              </a-checkbox>
            </div>
          </div>

          <!-- 报告管理 -->
          <div class="permission-row">
            <div class="first-level">
              <a-checkbox 
                v-model:checked="permissions.report.checked"
                @change="handleFirstLevelChange('report')"
              >
                报告管理
              </a-checkbox>
            </div>
            <div class="second-level">
              <a-checkbox 
                v-model:checked="permissions.report.children.completion"
              >
                体检完成情况统计表
              </a-checkbox>
              <a-checkbox 
                v-model:checked="permissions.report.children.cost"
              >
                体检费用明细表
              </a-checkbox>
              <a-checkbox 
                v-model:checked="permissions.report.children.followUp"
              >
                随访随诊明细表
              </a-checkbox>
              <a-checkbox 
                v-model:checked="permissions.report.children.package"
              >
                体检套餐人数分布
              </a-checkbox>
            </div>
          </div>

          <!-- 团检报告 -->
          <div class="permission-row">
            <div class="first-level">
              <a-checkbox 
                v-model:checked="permissions.group.checked"
                @change="handleFirstLevelChange('group')"
              >
                团检报告
              </a-checkbox>
            </div>
            <div class="second-level">
              <a-checkbox 
                v-model:checked="permissions.group.children.generation"
              >
                团检报告生成
              </a-checkbox>
              <a-checkbox 
                v-model:checked="permissions.group.children.disease"
              >
                疾病人员统计分析
              </a-checkbox>
              <a-checkbox 
                v-model:checked="permissions.group.children.unit"
              >
                单位疾病统计分析
              </a-checkbox>
            </div>
          </div>

          <!-- 结算管理 -->
          <div class="permission-row">
            <div class="first-level">
              <a-checkbox 
                v-model:checked="permissions.settlement.checked"
                @change="handleFirstLevelChange('settlement')"
              >
                结算管理
              </a-checkbox>
            </div>
            <div class="second-level">
            </div>
          </div>

          <!-- 账号管理 -->
          <div class="permission-row">
            <div class="first-level">
              <a-checkbox 
                v-model:checked="permissions.account.checked"
                @change="handleFirstLevelChange('account')"
              >
                账号管理
              </a-checkbox>
            </div>
            <div class="second-level">
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <div style="text-align: center">
          <a-button type="primary" @click="handlePermissionOk" size="large" style="width: 120px">
            确定
          </a-button>
        </div>
      </template>
    </a-modal>
  </div>
</template>

<script>
import { defineComponent, ref, reactive, onMounted, watch } from 'vue'
import { message, Modal } from 'ant-design-vue'
import { SearchOutlined, ReloadOutlined, PlusOutlined } from '@ant-design/icons-vue'

export default defineComponent({
  name: 'Account',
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
    const editingId = ref(null)
    const currentRecord = ref(null)

    // 搜索表单
    const searchForm = reactive({
      name: '',
      account: '',
      hospital: undefined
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
        width: 160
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
      { id: 1, hospital: '南山人民医院', account: 'jarry', name: '赵小刚', phone: '18681503244', createTime: '2025-4-12 9:01:02', status: '已启用' },
      { id: 2, hospital: '南山人民医院', account: 'mike', name: '李美丽', phone: '18681503244', createTime: '2025-4-10 9:01:02', status: '已启用' },
      { id: 3, hospital: '妇幼保健院', account: 'dengkeke', name: '王翔明', phone: '18681503244', createTime: '2025-4-08 9:01:02', status: '已启用' },
      { id: 4, hospital: '妇幼保健院', account: 'tina', name: '何可可', phone: '18681503244', createTime: '2025-4-01 9:01:02', status: '已启用' },
      { id: 5, hospital: '前海医院', account: 'qiwi', name: '李琪琪', phone: '18681503244', createTime: '2025-4-12 9:01:02', status: '已启用' },
      { id: 6, hospital: '南方科技', account: 'xiaomei', name: '马小美', phone: '18681503244', createTime: '2025-4-10 9:01:02', status: '已停用' }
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
      hospital: undefined,
      account: '',
      name: '',
      phone: '',
      password: '',
      confirmPassword: ''
    })

    // 权限数据
    const permissions = reactive({
      home: {
        checked: false,
        children: {
          home: false,
          config: false
        }
      },
      report: {
        checked: false,
        children: {
          completion: false,
          cost: false,
          followUp: false,
          package: false
        }
      },
      group: {
        checked: false,
        children: {
          generation: false,
          disease: false,
          unit: false
        }
      },
      settlement: {
        checked: false,
        children: {}
      },
      account: {
        checked: false,
        children: {}
      }
    })

    // 表单验证规则
    const rules = {
      hospital: [
        { required: true, message: '请选择所属医院', trigger: 'change' }
      ],
      account: [
        { required: true, message: '请输入账号', trigger: 'blur' },
        { min: 3, max: 20, message: '账号长度在3-20个字符', trigger: 'blur' }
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

    // 处理一级菜单选择变化
    const handleFirstLevelChange = (key) => {
      const isChecked = permissions[key].checked
      // 选中一级菜单时，自动选中所有二级菜单
      Object.keys(permissions[key].children).forEach(childKey => {
        permissions[key].children[childKey] = isChecked
      })
    }

    // 监听二级菜单变化，自动更新一级菜单状态
    watch(() => permissions, (newVal) => {
      Object.keys(newVal).forEach(key => {
        const children = Object.values(newVal[key].children)
        if (children.length > 0) {
          // 如果所有二级菜单都选中，则一级菜单也选中
          newVal[key].checked = children.every(v => v === true)
        }
      })
    }, { deep: true })

    // 搜索
    const handleSearch = () => {
      console.log('搜索:', searchForm)
      message.info('搜索功能待实现')
    }

    // 重置
    const handleReset = () => {
      searchForm.name = ''
      searchForm.account = ''
      searchForm.hospital = undefined
      message.success('重置成功')
    }

    // 新增
    const handleAdd = () => {
      isEdit.value = false
      modalTitle.value = '新增账号'
      formData.hospital = undefined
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
      editingId.value = record.id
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
      currentRecord.value = record
      // 重置权限
      Object.keys(permissions).forEach(key => {
        permissions[key].checked = false
        Object.keys(permissions[key].children).forEach(childKey => {
          permissions[key].children[childKey] = false
        })
      })
      permissionModalVisible.value = true
    }

    // 停用
    const handleDisable = (record) => {
      Modal.confirm({
        title: '停用确认',
        content: `确定要停用账号"${record.account}"吗？停用后该账号将无法登录系统！`,
        okText: '确定',
        okType: 'danger',
        cancelText: '取消',
        onOk() {
          const index = dataSource.value.findIndex(item => item.id === record.id)
          if (index > -1) {
            dataSource.value[index].status = '已停用'
            message.success('停用成功')
          }
        }
      })
    }

    // 删除
    const handleDelete = (record) => {
      Modal.confirm({
        title: '删除确认',
        content: `确定要删除账号"${record.account}"吗？删除后不可恢复！`,
        okText: '确定',
        okType: 'primary',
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

    // 密码重置
    const handleResetPassword = (record) => {
      Modal.confirm({
        title: '密码重置确认',
        content: `确定要重置账号"${record.account}"的密码吗？重置后密码将变为默认密码：123456`,
        okText: '确定',
        okType: 'primary',
        cancelText: '取消',
        onOk() {
          message.success('密码重置成功，新密码为：123456')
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
              hospital: formData.hospital,
              account: formData.account,
              name: formData.name,
              phone: formData.phone
            }
            message.success('编辑成功')
          }
        } else {
          // 新增
          const newId = Math.max(...dataSource.value.map(item => item.id)) + 1
          dataSource.value.unshift({
            id: newId,
            hospital: formData.hospital,
            account: formData.account,
            name: formData.name,
            phone: formData.phone,
            createTime: new Date().toLocaleString('zh-CN', { 
              year: 'numeric', 
              month: 'numeric', 
              day: 'numeric', 
              hour: '2-digit', 
              minute: '2-digit', 
              second: '2-digit' 
            }),
            status: '已启用'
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

    // 权限弹窗确定
    const handlePermissionOk = () => {
      console.log('保存权限:', permissions)
      message.success('权限配置成功')
      permissionModalVisible.value = false
    }

    // 权限弹窗取消
    const handlePermissionCancel = () => {
      permissionModalVisible.value = false
    }

    onMounted(() => {
      // 初始化数据
    })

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
      handleDisable,
      handleDelete,
      handleResetPassword,
      handleModalOk,
      handleModalCancel,
      handlePermissionOk,
      handlePermissionCancel,
      handleFirstLevelChange,
      SearchOutlined,
      ReloadOutlined,
      PlusOutlined
    }
  }
})
</script>

<style scoped>
.page-container {
  /* padding: 24px;
  background: #f0f2f5; */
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

.toolbar-right {
  display: flex;
  align-items: center;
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

/* 权限配置弹窗 */
.permission-container {
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 2px;
  overflow: hidden;
}

.permission-header {
  display: flex;
  background: #f0f0f0;
  padding: 12px 16px;
  font-weight: 600;
  border-bottom: 1px solid #e8e8e8;
}

.header-item {
  flex: 1;
  text-align: center;
  color: #262626;
}

.permission-content {
  background: #fff;
}

.permission-row {
  display: flex;
  border-bottom: 1px solid #e8e8e8;
  min-height: 48px;
}

.permission-row:last-child {
  border-bottom: none;
}

.first-level {
  flex: 1;
  padding: 12px 20px;
  display: flex;
  align-items: center;
  background: #fafafa;
  border-right: 1px solid #e8e8e8;
}

.second-level {
  flex: 1;
  padding: 12px 20px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px 24px;
  background: #fff;
}

:deep(.ant-checkbox-wrapper) {
  margin-right: 0;
}

:deep(.permission-container .ant-checkbox-wrapper) {
  font-size: 14px;
}
</style>
