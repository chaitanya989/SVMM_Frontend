import { Card, Row, Col, Statistic } from 'antd'
import { UserOutlined, DollarOutlined, GiftOutlined, DollarOutlined as ExpenseOutlined } from '@ant-design/icons'
import { useAppSelector } from '@/app/hooks'

export default function Dashboard() {
  const { user } = useAppSelector((state) => state.auth)
  console.log('user from dashboard', user)
  return (
    <div>
      <h1>Welcome, {user?.first_name}!</h1>

      <Card style={{ marginBottom: '24px' }}>
        <p><strong>Email:</strong> {user?.email}</p>
        <p><strong>Role:</strong> {user?.role_name}</p>
        <p><strong>User ID:</strong> {user?.user_id}</p>
      </Card>

      <h2>Overview</h2>
      <Row gutter={16}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Users"
              value={0}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Donations"
              value={0}
              prefix={<GiftOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Expenses"
              value={0}
              prefix={<ExpenseOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Active Categories"
              value={0}
              prefix={<DollarOutlined />}
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}
