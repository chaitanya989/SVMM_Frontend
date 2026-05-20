import { Card, Table } from 'antd'
import { useGetPermissionsQuery } from '../services/api'

interface Permission {
  permission_id: number
  permission_name: string
  permission_description: string
}

export default function Permissions() {
  const { data: permissionsData, isLoading } = useGetPermissionsQuery()
  const permissions = permissionsData || []

  const columns = [
    {
      title: 'Permission ID',
      dataIndex: 'permission_id',
      key: 'permission_id',
    },
    {
      title: 'Name',
      dataIndex: 'permission_name',
      key: 'permission_name',
    },
    {
      title: 'Description',
      dataIndex: 'permission_description',
      key: 'permission_description',
    },
  ]

  return (
    <div>
      <div style={{ marginBottom: '20px' }}>
        <h1>Permissions</h1>
      </div>
      <Card>
        <Table columns={columns} dataSource={permissions} loading={isLoading} rowKey="permission_id" />
      </Card>
    </div>
  )
}
