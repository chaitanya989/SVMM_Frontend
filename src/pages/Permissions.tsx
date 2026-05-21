import { Card, Table } from 'antd'
import { useGetPermissionsQuery, useProfileQuery, useGetRolePermissionsQuery } from '../services/api'

export default function Permissions() {
  // 1. Fetch active authentication profiles
  const { data: profileData, isLoading: isProfileLoading } = useProfileQuery()
  
  const currentUserRole = profileData?.data?.role_name || profileData?.role_name || ''
  const currentUserRoleId = profileData?.data?.user_role || profileData?.user_role || 0
  const isAdmin = currentUserRole.toLowerCase() === 'admin'

  // 2. Fetch the appropriate data slice conditionally based on identity
  const { data: allPermsData, isLoading: isAllPermsLoading } = useGetPermissionsQuery(undefined, { skip: !isAdmin })
  const { data: basicUserPermsData, isLoading: isRolePermsLoading } = useGetRolePermissionsQuery(currentUserRoleId, { skip: isAdmin || !currentUserRoleId })

  // 3. Resolve active rows matrix defensively
  const activePayload = isAdmin ? allPermsData : basicUserPermsData
  const permissions = activePayload?.data && Array.isArray(activePayload.data)
    ? activePayload.data
    : Array.isArray(activePayload) ? activePayload : []

  const columns = [
    {
      title: 'Permission ID',
      dataIndex: 'permission_id',
      key: 'permission_id',
      width: 150,
    },
    {
      title: 'Permission Name',
      dataIndex: 'permission_name',
      key: 'permission_name',
      width: 250,
      render: (text: string) => <strong style={{ color: '#1890ff' }}>{text}</strong>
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
        <h1 style={{ margin: 0 }}>
          {isAdmin ? 'System Master Permissions' : 'Your App Permissions'}
        </h1>
        <p style={{ color: '#8c8c8c', marginTop: '4px', fontSize: '14px' }}>
          {isAdmin 
            ? 'Global access matrix registry management core.' 
            : `Reviewing active access controls assigned to your profile tier [${currentUserRole}].`
          }
        </p>
      </div>
      
      <Card styles={{ body: { padding: 0 } }}>
        <Table 
          columns={columns} 
          dataSource={permissions} 
          loading={isProfileLoading || isAllPermsLoading || isRolePermsLoading} 
          rowKey="permission_id"
          pagination={{ defaultPageSize: 10 }}
        />
      </Card>
    </div>
  )
}