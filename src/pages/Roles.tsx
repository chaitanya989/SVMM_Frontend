import { Card, Table, Button, Space, Modal, Form, Input, message, TablePaginationConfig } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { useGetRolesQuery, useCreateRoleMutation, useUpdateRoleMutation, useDeleteRoleMutation } from '../services/api'
import { useEffect, useState } from 'react'

interface Role {
  role_id: number
  role_name: string
  role_description: string
}

export default function Roles() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingRole, setEditingRole] = useState<Role | null>(null)
  const [form] = Form.useForm()
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [page, setPage] = useState(1);


  const { data: rolesData, isLoading, refetch, isFetching, } = useGetRolesQuery({ page })
  const [createRole] = useCreateRoleMutation()
  const [updateRole] = useUpdateRoleMutation()
  const [deleteRole] = useDeleteRoleMutation()

  console.log(rolesData)
  const roles = rolesData?.data?.data || []

  useEffect(() => {
    if (rolesData?.data?.pagination) {
      setPage(rolesData.data.pagination.page)
      setPagination({
        current: rolesData.data.pagination.page,
        pageSize: 10,
        total: rolesData.data.pagination.total,
      })
    }
  }, [rolesData])

  const handleAdd = () => {
    setEditingRole(null)
    form.resetFields()
    setIsModalOpen(true)
  }

  const handleEdit = (record: Role) => {
    setEditingRole(record)
    form.setFieldsValue({
      role_name: record.role_name,
      role_description: record.role_description
    })
    setIsModalOpen(true)
  }

  const handleDelete = async (id: number) => {
    Modal.confirm({
      title: 'Are you sure you want to delete this role?',
      content: 'This action cannot be undone.',
      okText: 'Yes',
      okType: 'danger',
      cancelText: 'No',
      onOk: async () => {
        try {
          await deleteRole(id).unwrap()
          message.success('Role deleted successfully')
          refetch()
        } catch (error: any) {
          message.error(error?.data?.message || 'Failed to delete role')
        }
      }
    })
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      if (editingRole) {
        await updateRole({ id: editingRole.role_id, data: values }).unwrap()
        message.success('Role updated successfully')
      } else {
        await createRole(values).unwrap()
        message.success('Role created successfully')
      }
      setIsModalOpen(false)
      form.resetFields()
      refetch()
    } catch (error: any) {
      message.error(error?.data?.message || 'Operation failed')
    }
  }

  const columns = [
    {
      title: 'Role ID',
      dataIndex: 'role_id',
      key: 'role_id',
    },
    {
      title: 'Name',
      dataIndex: 'role_name',
      key: 'role_name',
    },
    {
      title: 'Description',
      dataIndex: 'role_description',
      key: 'role_description',
    },
    {
      title: 'Action',
      key: 'action',
      render: (_: any, record: Role) => (
        <Space>
          <Button type="primary" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>Edit</Button>
          <Button danger size="small" icon={<DeleteOutlined />} onClick={() => handleDelete(record.role_id)}>Delete</Button>
        </Space>
      ),
    },
  ]

  const handleTableChange = (pagination: TablePaginationConfig): void => {
    setPagination({
      current: pagination.current || 1,
      pageSize: pagination.pageSize || 10,
      total: pagination.total || 0,
    })
    setPage(pagination.current || 1)
  }

  return (
    <div>
      <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Roles</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>Add Role</Button>
      </div>
      <Card>
        <Table 
          columns={columns} 
          dataSource={roles} 
          loading={isLoading} 
          rowKey="role_id" 
          pagination={pagination}
          onChange={handleTableChange}
        />
      </Card>

      <Modal
        title={editingRole ? 'Edit Role' : 'Add Role'}
        open={isModalOpen}
        onOk={handleSubmit}
        onCancel={() => {
          setIsModalOpen(false)
          form.resetFields()
        }}
        okText={editingRole ? 'Update' : 'Create'}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            label="Role Name"
            name="role_name"
            rules={[{ required: true, message: 'Please enter role name' }]}
          >
            <Input placeholder="Enter role name" />
          </Form.Item>
          <Form.Item
            label="Description"
            name="role_description"
          >
            <Input.TextArea rows={4} placeholder="Enter role description" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
