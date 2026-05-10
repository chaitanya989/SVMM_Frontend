import { Form, Input, Button } from 'antd'
import { useRegisterMutation } from '@/services/api'
import { useNavigate } from 'react-router-dom'

export default function Register() {
  const [register] = useRegisterMutation()
  const navigate = useNavigate()

  const onFinish = async (values: any) => {
    await register(values)
    navigate('/')
  }

  return (
    <Form onFinish={onFinish} style={{ maxWidth: 300, margin: 'auto' }}>
      <Form.Item name="email" rules={[{ required: true }]}>
        <Input placeholder="Email" />
      </Form.Item>
      <Form.Item name="password" rules={[{ required: true }]}>
        <Input.Password placeholder="Password" />
      </Form.Item>
      <Button type="primary" htmlType="submit">Register</Button>
    </Form>
  )
}
