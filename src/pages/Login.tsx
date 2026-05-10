import { Form, Input, Button } from 'antd'
import { useLoginMutation } from '@/services/api'
import { useAppDispatch } from '@/app/hooks'
import { setCredentials } from '@/features/auth/authSlice'
import { useNavigate } from 'react-router-dom'

export default function Login() {
  const [login] = useLoginMutation()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const onFinish = async (values: any) => {
    const res = await login(values).unwrap()
    dispatch(setCredentials(res))
    navigate('/dashboard')
  }

  return (
    <Form onFinish={onFinish} style={{ maxWidth: 300, margin: 'auto' }}>
      <Form.Item name="email" rules={[{ required: true }]}>
        <Input placeholder="Email" />
      </Form.Item>
      <Form.Item name="password" rules={[{ required: true }]}>
        <Input.Password placeholder="Password" />
      </Form.Item>
      <Button type="primary" htmlType="submit">Login</Button>
    </Form>
  )
}
