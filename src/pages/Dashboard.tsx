import { Button } from 'antd'
import { useAppDispatch } from '@/app/hooks'
import { logout } from '@/features/auth/authSlice'

export default function Dashboard() {
  const dispatch = useAppDispatch()
  return (
    <div style={{ padding: 20 }}>
      <h1>Dashboard</h1>
      <Button onClick={() => dispatch(logout())}>Logout</Button>
    </div>
  )
}
