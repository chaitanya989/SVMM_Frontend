import { Button, Descriptions, Card } from 'antd'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { logout } from '@/features/auth/authSlice'
import { useNavigate } from 'react-router-dom'

export default function Dashboard() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { user } = useAppSelector((state) => state.auth)

  const handleLogout = () => {
    dispatch(logout())
    navigate('/')
  }

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1>Dashboard</h1>
        <Button type="primary" danger onClick={handleLogout}>
          Logout
        </Button>
      </div>

      {user && (
        <Card title="User Profile" style={{ marginTop: '20px' }}>
          <Descriptions bordered column={1}>
            <Descriptions.Item label="User ID">
              {user.user_id}
            </Descriptions.Item>
            <Descriptions.Item label="First Name">
              {user.first_name}
            </Descriptions.Item>
            <Descriptions.Item label="Last Name">
              {user.last_name}
            </Descriptions.Item>
            <Descriptions.Item label="Email">
              {user.email}
            </Descriptions.Item>
            <Descriptions.Item label="Role">
              {user.role_name}
            </Descriptions.Item>
          </Descriptions>
        </Card>
      )}
    </div>
  )
}
