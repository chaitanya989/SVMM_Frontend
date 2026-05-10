import { Layout, Menu, Button, Drawer } from 'antd'
import { MenuFoldOutlined, MenuUnfoldOutlined, LogoutOutlined, DashboardOutlined, UserOutlined, GiftOutlined, DollarOutlined, TagsOutlined, LockOutlined } from '@ant-design/icons'
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch } from '@/app/hooks'
import { logout } from '@/features/auth/authSlice'
import type { MenuProps } from 'antd'

const { Header, Sider, Content } = Layout

interface MainLayoutProps {
  children: React.ReactNode
}

type MenuItem = Required<MenuProps>['items'][number]

function getItem(
  label: React.ReactNode,
  key: React.Key,
  icon?: React.ReactNode,
  children?: MenuItem[],
): MenuItem {
  return {
    key,
    icon,
    children,
    label,
  } as MenuItem
}

export default function MainLayout({ children }: MainLayoutProps) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768)
  const navigate = useNavigate()
  const dispatch = useAppDispatch()

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768)
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const menuItems: MenuItem[] = [
    getItem('Dashboard', '/dashboard', <DashboardOutlined />),
    getItem('User', '/users', <UserOutlined />),
    getItem('Donation', '/donations', <GiftOutlined />),
    getItem('Expense', '/expenses', <DollarOutlined />),
    getItem('Category', '/categories', <TagsOutlined />),
    getItem('SubCategory', '/subcategories', <TagsOutlined />),
    getItem('Role', '/roles', <LockOutlined />),
    getItem('Permission', '/permissions', <LockOutlined />),
  ]

  const handleMenuClick: MenuProps['onClick'] = (e) => {
    navigate(e.key as string)
    setMobileDrawerOpen(false)
  }

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  const siderContent = (
    <Sider
      trigger={null}
      collapsible
      collapsed={collapsed}
      width={200}
      style={{
        background: '#001529',
        minHeight: '100vh',
      }}
      breakpoint="lg"
      onBreakpoint={(broken) => {
        if (broken) {
          setCollapsed(true)
        }
      }}
    >
      <div style={{ padding: '16px', textAlign: 'center', color: 'white', fontSize: '18px', fontWeight: 'bold', marginBottom: '20px' }}>
        {!collapsed && 'SVMM'}
      </div>
      <Menu
        theme="dark"
        mode="inline"
        items={menuItems}
        onClick={handleMenuClick}
        selectedKeys={[window.location.pathname]}
      />
    </Sider>
  )

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* Desktop Sidebar */}
      {!isMobile && siderContent}

      {/* Mobile Drawer */}
      {isMobile && (
        <Drawer
          title="Menu"
          placement="left"
          onClose={() => setMobileDrawerOpen(false)}
          open={mobileDrawerOpen}
          bodyStyle={{ padding: 0 }}
        >
          <Menu
            theme="dark"
            mode="inline"
            items={menuItems}
            onClick={handleMenuClick}
            style={{ background: '#001529' }}
            selectedKeys={[window.location.pathname]}
          />
        </Drawer>
      )}

      <Layout>
        {/* Header */}
        <Header style={{ background: '#fff', padding: '0 24px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* Mobile Menu Button */}
            {isMobile && (
              <Button
                type="text"
                icon={mobileDrawerOpen ? <MenuFoldOutlined /> : <MenuUnfoldOutlined />}
                onClick={() => setMobileDrawerOpen(!mobileDrawerOpen)}
              />
            )}

            {/* Desktop Menu Toggle */}
            {!isMobile && (
              <Button
                type="text"
                icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                onClick={() => setCollapsed(!collapsed)}
              />
            )}
          </div>

          <Button
            type="primary"
            danger
            icon={<LogoutOutlined />}
            onClick={handleLogout}
          >
            Logout
          </Button>
        </Header>

        {/* Content */}
        <Content style={{ margin: '24px', padding: '24px', background: '#fff', borderRadius: '8px', minHeight: 'calc(100vh - 130px)' }}>
          {children}
        </Content>
      </Layout>
    </Layout>
  )
}
