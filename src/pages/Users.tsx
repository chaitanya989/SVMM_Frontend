import { Card, Table, Button, Space } from 'antd'
import { PlusOutlined } from '@ant-design/icons'

export default function Users() {
  const columns = [
    {
      title: 'User ID',
      dataIndex: 'user_id',
      key: 'user_id',
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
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
        <h1>Users</h1>
        <Button type="primary" icon={<PlusOutlined />}>Add User</Button>
      </div>
      <Card>
        <Table columns={columns} dataSource={[]} />
      </Card>
    </div>
  )
}
