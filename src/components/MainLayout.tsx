import { Layout, Menu, Button, Drawer } from "antd";
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  LogoutOutlined,
  DashboardOutlined,
  UserOutlined,
  GiftOutlined,
  DollarOutlined,
  TagsOutlined,
  LockOutlined
} from "@ant-design/icons";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { logout } from "@/features/auth/authSlice";
import type { MenuProps } from "antd";
import { Permission } from "@/constants";

const { Header, Sider, Content } = Layout;

interface MainLayoutProps {
  children: React.ReactNode;
}

type MenuItem = Required<MenuProps>["items"][number];

// Custom wrapper type to hold permission criteria arrays
type CustomMenuItem = MenuItem & {
  permissions?: string[];
};

function getItem(
  label: React.ReactNode,
  key: React.Key,
  icon?: React.ReactNode,
  permissions?: string[],
  children?: MenuItem[]
): CustomMenuItem {
  return {
    key,
    icon,
    children,
    label,
    permissions
  } as CustomMenuItem;
}

export default function MainLayout({ children }: MainLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  // 1. Fetch live permissions array string context values from Redux state
  const userPermissions = useAppSelector(
    (state) => state.auth.user?.permissions || []
  );

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // 2. Map structural system access requirements rules onto targets
  const menuItems: CustomMenuItem[] = [
    getItem("Dashboard", "/dashboard", <DashboardOutlined />),
    getItem("User", "/users", <UserOutlined />, [Permission.USER_VIEW]),
    getItem("Donation", "/donations", <GiftOutlined />, [
      Permission.DONATION_VIEW
    ]),
    getItem("Expense", "/expenses", <DollarOutlined />, [
      Permission.EXPENSE_VIEW
    ]),
    getItem("Category", "/categories", <TagsOutlined />, [
      Permission.CATEGORY_VIEW
    ]),
    getItem("SubCategory", "/subcategories", <TagsOutlined />, [
      Permission.SUBCATEGORY_VIEW
    ]),
    getItem("Role", "/roles", <LockOutlined />, [Permission.ROLE_VIEW]),
    getItem("Permission", "/permissions", <LockOutlined />, [
      Permission.PERMISSION_VIEW
    ])
  ];

  // 3. Compute active permission rules filter check directly in render line
  const allowedMenuItems = menuItems.filter((item) => {
    if (!item.permissions || item.permissions.length === 0) return true;
    return item.permissions.some((perm) => userPermissions.includes(perm));
  });

  const handleMenuClick: MenuProps["onClick"] = (e) => {
    navigate(e.key as string);
    setMobileDrawerOpen(false);
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const siderContent = (
    <Sider
      trigger={null}
      collapsible
      collapsed={collapsed}
      width={200}
      style={{ background: "#001529", minHeight: "100vh" }}
      breakpoint="lg"
      onBreakpoint={(broken) => {
        if (broken) {
          setCollapsed(true);
        }
      }}
    >
      <div
        style={{
          padding: "16px",
          textAlign: "center",
          color: "white",
          fontSize: "18px",
          fontWeight: "bold",
          marginBottom: "20px"
        }}
      >
        {!collapsed && "श्री विनायक मित्र मंडळ, ट्रस्ट"}
      </div>
      <Menu
        theme="dark"
        mode="inline"
        items={allowedMenuItems} // 👈 Changed from menuItems to filtered allowedMenuItems
        onClick={handleMenuClick}
        selectedKeys={[window.location.pathname]}
      />
    </Sider>
  );

  return (
    <Layout style={{ minHeight: "100vh" }}>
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
            items={allowedMenuItems} // 👈 Changed from menuItems to filtered allowedMenuItems
            onClick={handleMenuClick}
            style={{ background: "#001529" }}
            selectedKeys={[window.location.pathname]}
          />
        </Drawer>
      )}

      <Layout>
        {/* Header */}
        <Header
          style={{
            background: "#fff",
            padding: "0 24px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center"
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            {/* Mobile Menu Button */}
            {isMobile && (
              <Button
                type="text"
                icon={
                  mobileDrawerOpen ? (
                    <MenuFoldOutlined />
                  ) : (
                    <MenuUnfoldOutlined />
                  )
                }
                onClick={() => setMobileDrawerOpen(!mobileDrawerOpen)}
              />
            )}
            {isMobile && (
              <div style={{ fontSize: "12px", fontWeight: "bold" }}>
                श्री विनायक मित्र मंडळ, ट्रस्ट
              </div>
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
        <Content
          style={{
            margin: "24px",
            padding: "24px",
            background: "#fff",
            borderRadius: "8px",
            minHeight: "calc(100vh - 130px)"
          }}
        >
          {children}
        </Content>
      </Layout>
    </Layout>
  );
}
