import { Card, Table, Button, Space } from 'antd'
import { PlusOutlined } from '@ant-design/icons'

export default function Expenses() {
  const columns = [
    {
      title: 'Expense ID',
      dataIndex: 'expense_id',
      key: 'expense_id',
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
    },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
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
        <h1>Expenses</h1>
        <Button type="primary" icon={<PlusOutlined />}>Add Expense</Button>
      </div>
      <Card>
        <Table columns={columns} dataSource={[]} />
      </Card>
    </div>
  )
}
