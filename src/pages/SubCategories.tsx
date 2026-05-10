import { Card, Table, Button, Space } from 'antd'
import { PlusOutlined } from '@ant-design/icons'

export default function SubCategories() {
  const columns = [
    {
      title: 'SubCategory ID',
      dataIndex: 'subcategory_id',
      key: 'subcategory_id',
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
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
        <h1>SubCategories</h1>
        <Button type="primary" icon={<PlusOutlined />}>Add SubCategory</Button>
      </div>
      <Card>
        <Table columns={columns} dataSource={[]} />
      </Card>
    </div>
  )
}
