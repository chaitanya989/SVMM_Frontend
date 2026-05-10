import { Card, Table, Button, Space } from 'antd'
import { PlusOutlined } from '@ant-design/icons'

export default function Roles() {
  const columns = [
    {
      title: 'Role ID',
      dataIndex: 'role_id',
      key: 'role_id',
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: 'Action',
      key: 'action',
      render: () => (
        <Space>
          <Button type="primary" size="small">Edit</Button>
          <Button danger size="small">Delete</Button>
        </Space>
      ),
    },
  ]

  return (
    <div>
      <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Roles</h1>
        <Button type="primary" icon={<PlusOutlined />}>Add Role</Button>
      </div>
      <Card>
        <Table columns={columns} dataSource={[]} />
      </Card>
    </div>
  )
}
