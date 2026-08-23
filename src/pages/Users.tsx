import {
  Card,
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  Select,
  message,
  TablePaginationConfig,
  Grid,
  Tag,
  Pagination
} from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import {
  useGetUsersQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useGetRolesQuery
} from "../services/api";
import { useEffect, useState } from "react";
import { useAppSelector } from "@/app/hooks";
import { hasPermission } from "@/util/common.util";
import { Permission } from "@/constants";

interface User {
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  mobile_number?: string;
  user_role: number;
  role_name?: string;
  is_active: boolean;
}

interface Role {
  role_id: number;
  role_name: string;
}

export default function Users() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form] = Form.useForm();
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });
  const [page, setPage] = useState(1);
  const screens = Grid.useBreakpoint();

  const {
    data: usersData,
    isLoading,
    error,
    refetch
  } = useGetUsersQuery({ page });
  const { data: rolesData } = useGetRolesQuery({ page });
  const [createUser] = useCreateUserMutation();
  const [updateUser] = useUpdateUserMutation();
  const [deleteUser] = useDeleteUserMutation();
  const userPermissions = useAppSelector(
    (state) => state.auth.user?.permissions || []
  );

  console.log("users", usersData);

  const users = usersData?.data || [];
  const roles = rolesData?.data?.data || [];

  const handleAdd = () => {
    setEditingUser(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEdit = (record: User) => {
    setEditingUser(record);
    form.setFieldsValue({
      first_name: record.first_name,
      last_name: record.last_name,
      email: record.email,
      mobile_number: record.mobile_number,
      user_role: record.user_role,
      is_active: record.is_active
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    Modal.confirm({
      title: "Are you sure you want to delete this user?",
      content: "This action cannot be undone.",
      okText: "Yes",
      okType: "danger",
      cancelText: "No",
      onOk: async () => {
        try {
          await deleteUser(id).unwrap();
          message.success("User deleted successfully");
          refetch();
        } catch (error: any) {
          message.error(error?.data?.message || "Failed to delete user");
        }
      }
    });
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingUser) {
        await updateUser({ id: editingUser.user_id, data: values }).unwrap();
        message.success("User updated successfully");
      } else {
        await createUser(values).unwrap();
        message.success("User created successfully");
      }
      setIsModalOpen(false);
      form.resetFields();
      refetch();
    } catch (error: any) {
      message.error(error?.data?.message || "Operation failed");
    }
  };

  const handleTableChange = (paginationConfig: TablePaginationConfig): void => {
    setPage(paginationConfig.current || 1);
  };

  const handleMobilePageChange = (nextPage: number) => {
    setPage(nextPage);
  };

  useEffect(() => {
    if (usersData?.pagination) {
      setPagination((prev) => ({
        ...prev,
        current: usersData.pagination.currentPage,
        total: usersData.pagination.totalItems
      }));
    }
  }, [usersData]);

  const columns = [
    {
      title: "User ID",
      dataIndex: "user_id",
      key: "user_id"
    },
    {
      title: "Name",
      dataIndex: "first_name",
      key: "first_name",
      render: (_: any, record: User) =>
        `${record.first_name} ${record.last_name}`
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email"
    },
    {
      title: "Mobile",
      dataIndex: "mobile_number",
      key: "mobile_number"
    },
    {
      title: "Role",
      dataIndex: "role_name",
      key: "role_name"
    },
    {
      title: "Status",
      dataIndex: "is_active",
      key: "is_active",
      render: (isActive: boolean) => (
        <span style={{ color: isActive ? "green" : "red" }}>
          {isActive ? "Active" : "Inactive"}
        </span>
      )
    },
    {
      title: "Action",
      key: "action",
      render: (_: any, record: User) => (
        <Space wrap>
          {hasPermission(userPermissions, Permission.USER_EDIT) && (
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            >
              Edit
            </Button>
          )}
          {hasPermission(userPermissions, Permission.USER_DELETE) && (
            <Button
              danger
              size="small"
              icon={<DeleteOutlined />}
              onClick={() => handleDelete(record.user_id)}
            >
              Delete
            </Button>
          )}
        </Space>
      )
    }
  ];

  return (
    <div>
      <div
        style={{
          marginBottom: "20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          flexWrap: "wrap"
        }}
      >
        <h1>Users</h1>
        {hasPermission(userPermissions, Permission.USER_ADD) && (
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            Add User
          </Button>
        )}
      </div>
      {screens.md ? (
        <Card>
          <Table
            columns={columns}
            dataSource={users}
            loading={isLoading}
            pagination={pagination}
            rowKey="user_id"
            onChange={handleTableChange}
          />
        </Card>
      ) : (
        <div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "12px"
            }}
          >
            {users.map((record: User) => (
              <Card key={record.user_id} size="small">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: "12px",
                    gap: "12px"
                  }}
                >
                  <div>
                    <div style={{ fontSize: "16px", fontWeight: 600 }}>
                      {record.first_name} {record.last_name}
                    </div>
                    <div style={{ color: "#8c8c8c", fontSize: "12px" }}>
                      User ID: {record.user_id}
                    </div>
                  </div>
                  <Tag color={record.is_active ? "green" : "red"}>
                    {record.is_active ? "Active" : "Inactive"}
                  </Tag>
                </div>

                <div style={{ marginBottom: "8px" }}>
                  <strong>Email:</strong> {record.email}
                </div>
                <div style={{ marginBottom: "8px" }}>
                  <strong>Mobile:</strong> {record.mobile_number || "-"}
                </div>
                <div style={{ marginBottom: "12px" }}>
                  <strong>Role:</strong> {record.role_name || "-"}
                </div>

                <Space wrap>
                  {hasPermission(userPermissions, Permission.USER_EDIT) && (
                    <Button
                      type="primary"
                      size="small"
                      icon={<EditOutlined />}
                      onClick={() => handleEdit(record)}
                    >
                      Edit
                    </Button>
                  )}
                  {hasPermission(userPermissions, Permission.USER_DELETE) && (
                    <Button
                      danger
                      size="small"
                      icon={<DeleteOutlined />}
                      onClick={() => handleDelete(record.user_id)}
                    >
                      Delete
                    </Button>
                  )}
                </Space>
              </Card>
            ))}
          </div>

          <Card style={{ marginTop: "16px" }}>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <Pagination
                current={pagination.current}
                pageSize={pagination.pageSize}
                total={pagination.total}
                onChange={handleMobilePageChange}
                size="small"
                showSizeChanger={false}
              />
            </div>
          </Card>
        </div>
      )}

      <Modal
        title={editingUser ? "Edit User" : "Add User"}
        open={isModalOpen}
        onOk={handleSubmit}
        onCancel={() => {
          setIsModalOpen(false);
          form.resetFields();
        }}
        okText={editingUser ? "Update" : "Create"}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            label="First Name"
            name="first_name"
            rules={[{ required: true, message: "Please enter first name" }]}
          >
            <Input placeholder="Enter first name" />
          </Form.Item>
          <Form.Item
            label="Last Name"
            name="last_name"
            rules={[{ required: true, message: "Please enter last name" }]}
          >
            <Input placeholder="Enter last name" />
          </Form.Item>
          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: "Please enter email" },
              { type: "email", message: "Please enter a valid email" }
            ]}
          >
            <Input placeholder="Enter email" />
          </Form.Item>
          <Form.Item label="Mobile Number" name="mobile_number">
            <Input placeholder="Enter mobile number" />
          </Form.Item>
          <Form.Item
            label="Password"
            name="password"
            rules={
              editingUser
                ? []
                : [{ required: true, message: "Please enter password" }]
            }
          >
            <Input.Password placeholder="Enter password" />
          </Form.Item>
          <Form.Item
            label="Role"
            name="user_role"
            rules={[{ required: true, message: "Please select a role" }]}
          >
            <Select placeholder="Select a role">
              {roles.map((role: Role) => (
                <Select.Option key={role.role_id} value={role.role_id}>
                  {role.role_name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          {editingUser && (
            <Form.Item label="Status" name="is_active">
              <Select>
                <Select.Option value={true}>Active</Select.Option>
                <Select.Option value={false}>Inactive</Select.Option>
              </Select>
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  );
}
