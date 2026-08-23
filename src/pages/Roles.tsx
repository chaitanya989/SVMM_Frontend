import {
  Card,
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  Checkbox,
  Row,
  Col,
  message,
  TablePaginationConfig,
  Grid,
  Pagination
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SettingOutlined
} from "@ant-design/icons";
import {
  useGetRolesQuery,
  useCreateRoleMutation,
  useUpdateRoleMutation,
  useDeleteRoleMutation,
  useGetPermissionsQuery,
  useGetRolePermissionsQuery,
  useUpdateRolePermissionsMutation,
  useProfileQuery
} from "../services/api";
import { useEffect, useState } from "react";
import { useAppSelector } from "@/app/hooks";
import { hasPermission } from "@/util/common.util";
import { Permission } from "@/constants";

interface Role {
  role_id: number;
  role_name: string;
  role_description: string;
}

export default function Roles() {
  // Modal & Edit forms states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPermModalOpen, setIsPermModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);

  const [form] = Form.useForm();
  const [permForm] = Form.useForm();

  // Pagination states
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });
  const screens = Grid.useBreakpoint();

  // Core Data Queries
  const {
    data: rolesData,
    isLoading,
    isFetching,
    refetch
  } = useGetRolesQuery({ page });
  const { data: allPermsData } = useGetPermissionsQuery();
  const { data: profileData } = useProfileQuery();

  console.log("rolesData", rolesData, isLoading, isFetching);
  const currentUserRole = profileData?.data?.role_name || "";

  const { data: currentRolePermsData } = useGetRolePermissionsQuery(
    selectedRole?.role_id ?? 0,
    { skip: !selectedRole }
  );

  // Mutations
  const [createRole] = useCreateRoleMutation();
  const [updateRole] = useUpdateRoleMutation();
  const [deleteRole] = useDeleteRoleMutation();
  const [updateRolePermissions, { isLoading: isSavingPerms }] =
    useUpdateRolePermissionsMutation();
  const userPermissions = useAppSelector(
    (state: any) => state.auth.user?.permissions || []
  );

  // Clean data extractors with defensive array guards
  const roles =
    rolesData?.data?.data && Array.isArray(rolesData.data.data)
      ? rolesData.data.data
      : Array.isArray(rolesData?.data)
        ? rolesData.data
        : [];

  const allPermissions =
    allPermsData?.data && Array.isArray(allPermsData.data)
      ? allPermsData.data
      : Array.isArray(allPermsData)
        ? allPermsData
        : [];

  // Sync server pagination info to local table config
  useEffect(() => {
    if (rolesData?.data?.pagination) {
      setPagination((prev) => ({
        ...prev,
        current: rolesData.data.pagination.page,
        total: rolesData.data.pagination.total
      }));
    }
  }, [rolesData]);

  // Sync assigned permissions into checkbox group when modal opens
  useEffect(() => {
    if (currentRolePermsData && isPermModalOpen) {
      const assignedIds =
        currentRolePermsData?.data && Array.isArray(currentRolePermsData.data)
          ? currentRolePermsData.data.map((p: any) => p.permission_id)
          : Array.isArray(currentRolePermsData)
            ? currentRolePermsData.map((p: any) =>
                typeof p === "number" ? p : p.permission_id
              )
            : [];
      permForm.setFieldsValue({ permissionIds: assignedIds });
    }
  }, [currentRolePermsData, isPermModalOpen, permForm]);

  const handleAdd = () => {
    setEditingRole(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEdit = (record: Role) => {
    setEditingRole(record);
    form.setFieldsValue({
      role_name: record.role_name,
      role_description: record.role_description
    });
    setIsModalOpen(true);
  };

  const handleManagePermissions = (role: Role) => {
    setSelectedRole(role);
    permForm.resetFields();
    setIsPermModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    Modal.confirm({
      title: "Are you sure you want to delete this role?",
      content: "This action cannot be undone.",
      okText: "Yes",
      okType: "danger",
      cancelText: "No",
      onOk: async () => {
        try {
          await deleteRole(id).unwrap();
          message.success("Role deleted successfully");
          refetch();
        } catch (error: any) {
          message.error(error?.data?.message || "Failed to delete role");
        }
      }
    });
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingRole) {
        await updateRole({ id: editingRole.role_id, data: values }).unwrap();
        message.success("Role updated successfully");
      } else {
        await createRole(values).unwrap();
        message.success("Role created successfully");
      }
      refetch();
      setIsModalOpen(false);
      form.resetFields();
    } catch (error: any) {
      message.error(error?.data?.message || "Operation failed");
    }
  };

  const handlePermSubmit = async () => {
    if (!selectedRole) return;
    try {
      const values = await permForm.validateFields();
      await updateRolePermissions({
        roleId: selectedRole.role_id,
        permissionIds: values.permissionIds || []
      }).unwrap();

      message.success(
        `Access definitions updated for ${selectedRole.role_name}`
      );
      setIsPermModalOpen(false);
      refetch();
    } catch (error: any) {
      message.error(
        error?.data?.message || "Failed to modify access configuration"
      );
    }
  };

  const handleTableChange = (paginationConfig: TablePaginationConfig): void => {
    setPage(paginationConfig.current || 1);
  };

  const columns = [
    {
      title: "Role ID",
      dataIndex: "role_id",
      key: "role_id",
      width: 100
    },
    {
      title: "Name",
      dataIndex: "role_name",
      key: "role_name",
      width: 200
    },
    {
      title: "Description",
      dataIndex: "role_description",
      key: "role_description"
    },
    {
      title: "Action",
      key: "action",
      width: 380,
      render: (_: any, record: Role) => (
        <Space wrap>
          {hasPermission(userPermissions, Permission.ROLE_EDIT) && (
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            >
              Edit
            </Button>
          )}
          {hasPermission(userPermissions, Permission.ROLE_EDIT) && (
            <Button
              type="dashed"
              size="small"
              icon={<SettingOutlined />}
              onClick={() => handleManagePermissions(record)}
            >
              Permissions
            </Button>
          )}
          {hasPermission(userPermissions, Permission.ROLE_DELETE) && (
            <Button
              danger
              size="small"
              icon={<DeleteOutlined />}
              onClick={() => handleDelete(record.role_id)}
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
        <h1 style={{ margin: 0 }}>Roles</h1>
        {hasPermission(userPermissions, Permission.ROLE_ADD) && (
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            Add Role
          </Button>
        )}
      </div>

      {screens.md ? (
        <Card styles={{ body: { padding: 0 } }}>
          <Table
            columns={columns}
            dataSource={roles}
            loading={isLoading || isFetching}
            rowKey="role_id"
            pagination={pagination}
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
            {roles.map((record: Role) => (
              <Card key={record.role_id} size="small">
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
                      {record.role_name}
                    </div>
                    <div style={{ color: "#8c8c8c", fontSize: "12px" }}>
                      Role ID: {record.role_id}
                    </div>
                  </div>
                </div>

                <div style={{ marginBottom: "12px" }}>
                  <strong>Description:</strong> {record.role_description || "-"}
                </div>

                <Space wrap>
                  {hasPermission(userPermissions, Permission.ROLE_EDIT) && (
                    <Button
                      type="primary"
                      size="small"
                      icon={<EditOutlined />}
                      onClick={() => handleEdit(record)}
                    >
                      Edit
                    </Button>
                  )}
                  {hasPermission(userPermissions, Permission.ROLE_EDIT) && (
                    <Button
                      type="dashed"
                      size="small"
                      icon={<SettingOutlined />}
                      onClick={() => handleManagePermissions(record)}
                    >
                      Permissions
                    </Button>
                  )}
                  {hasPermission(userPermissions, Permission.ROLE_DELETE) && (
                    <Button
                      danger
                      size="small"
                      icon={<DeleteOutlined />}
                      onClick={() => handleDelete(record.role_id)}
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
                onChange={(nextPage) => setPage(nextPage)}
                size="small"
                showSizeChanger={false}
              />
            </div>
          </Card>
        </div>
      )}

      {/* ADD / EDIT ROLE MODAL */}
      <Modal
        title={editingRole ? "Edit Role" : "Add Role"}
        open={isModalOpen}
        onOk={handleSubmit}
        onCancel={() => {
          setIsModalOpen(false);
          form.resetFields();
        }}
        okText={editingRole ? "Update" : "Create"}
        destroyOnHidden
        forceRender
      >
        <Form form={form} layout="vertical" style={{ marginTop: "16px" }}>
          <Form.Item
            label="Role Name"
            name="role_name"
            rules={[{ required: true, message: "Please enter role name" }]}
          >
            <Input placeholder="Enter role name" />
          </Form.Item>
          <Form.Item label="Description" name="role_description">
            <Input.TextArea rows={4} placeholder="Enter role description" />
          </Form.Item>
        </Form>
      </Modal>

      {/* MANAGE PERMISSIONS MODAL */}
      <Modal
        title={`Access Rules: ${selectedRole?.role_name || ""}`}
        open={isPermModalOpen}
        onOk={handlePermSubmit}
        confirmLoading={isSavingPerms}
        onCancel={() => setIsPermModalOpen(false)}
        okText="Save Access Mapping"
        width={650}
        destroyOnHidden
        forceRender
      >
        <p style={{ color: "#8c8c8c", marginBottom: "20px" }}>
          Assign the system behaviors and operations permitted for this security
          level.
        </p>

        <Form form={permForm} layout="vertical">
          <Form.Item name="permissionIds" valuePropName="value">
            <Checkbox.Group style={{ width: "100%" }}>
              <Row gutter={[12, 12]}>
                {allPermissions.map((perm: any) => (
                  <Col xs={24} sm={12} key={perm.permission_id}>
                    <Card
                      size="small"
                      hoverable
                      style={{ border: "1px solid #f0f0f0" }}
                    >
                      <Checkbox value={perm.permission_id}>
                        <span
                          style={{
                            fontWeight: 600,
                            display: "block",
                            color: "#1890ff"
                          }}
                        >
                          {perm.permission_name}
                        </span>
                        <span
                          style={{
                            fontSize: "12px",
                            color: "#8c8c8c",
                            display: "block",
                            marginTop: "2px"
                          }}
                        >
                          {perm.permission_description ||
                            "No system descriptor specified"}
                        </span>
                      </Checkbox>
                    </Card>
                  </Col>
                ))}
              </Row>
            </Checkbox.Group>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
