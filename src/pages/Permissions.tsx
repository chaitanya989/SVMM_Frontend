import {
  Card,
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  message,
  Grid
} from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import {
  useGetPermissionsQuery,
  useProfileQuery,
  useGetRolePermissionsQuery,
  useCreatePermissionMutation,
  useUpdatePermissionMutation,
  useDeletePermissionMutation
} from "../services/api";
import { useState } from "react";
import { useAppSelector } from "@/app/hooks";
import { hasPermission } from "@/util/common.util";
import { Permission } from "@/constants";

interface Permission {
  permission_id: number;
  permission_name: string;
  permission_description: string;
}

export default function Permissions() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPermission, setEditingPermission] = useState<Permission | null>(
    null
  );
  const [form] = Form.useForm();
  const screens = Grid.useBreakpoint();

  // 1. Fetch active authentication profiles
  const { data: profileData, isLoading: isProfileLoading } = useProfileQuery();

  const currentUserRole = profileData?.data?.role_name;
  const currentUserRoleId = profileData?.data?.user_role;
  const isAdmin = true;

  // 2. Fetch the appropriate data slice conditionally based on identity
  const {
    data: allPermsData,
    isLoading: isAllPermsLoading,
    refetch: refetchAllPerms
  } = useGetPermissionsQuery(undefined, { skip: !isAdmin });
  const {
    data: basicUserPermsData,
    isLoading: isRolePermsLoading,
    refetch: refetchRolePerms
  } = useGetRolePermissionsQuery(currentUserRoleId, {
    skip: isAdmin || !currentUserRoleId
  });

  // 3. Resolve active rows matrix defensively
  const activePayload = isAdmin ? allPermsData : basicUserPermsData;
  const permissions =
    activePayload?.data && Array.isArray(activePayload.data)
      ? activePayload.data
      : Array.isArray(activePayload)
        ? activePayload
        : [];

  // Mutations
  const [createPermission] = useCreatePermissionMutation();
  const [updatePermission] = useUpdatePermissionMutation();
  const [deletePermission] = useDeletePermissionMutation();
  const userPermissions = useAppSelector(
    (state: any) => state.auth.user?.permissions || []
  );

  const handleAdd = () => {
    setEditingPermission(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEdit = (record: Permission) => {
    setEditingPermission(record);
    form.setFieldsValue({
      permission_name: record.permission_name,
      permission_description: record.permission_description
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    Modal.confirm({
      title: "Are you sure you want to delete this permission?",
      content: "This action cannot be undone.",
      okText: "Yes",
      okType: "danger",
      cancelText: "No",
      onOk: async () => {
        try {
          await deletePermission(id).unwrap();
          message.success("Permission deleted successfully");
          refetchAllPerms();
          refetchRolePerms();
        } catch (error: any) {
          message.error(error?.data?.message || "Failed to delete permission");
        }
      }
    });
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingPermission) {
        await updatePermission({
          id: editingPermission.permission_id,
          ...values
        }).unwrap();
        message.success("Permission updated successfully");
      } else {
        await createPermission(values).unwrap();
        message.success("Permission created successfully");
      }
      refetchAllPerms();
      refetchRolePerms();
      setIsModalOpen(false);
      form.resetFields();
    } catch (error: any) {
      message.error(error?.data?.message || "Operation failed");
    }
  };

  const columns = [
    {
      title: "Permission ID",
      dataIndex: "permission_id",
      key: "permission_id",
      width: 120
    },
    {
      title: "Permission Name",
      dataIndex: "permission_name",
      key: "permission_name",
      width: 250,
      render: (text: string) => (
        <strong style={{ color: "#1890ff" }}>{text}</strong>
      )
    },
    {
      title: "Description",
      dataIndex: "permission_description",
      key: "permission_description"
    },
    ...(isAdmin
      ? [
          {
            title: "Action",
            key: "action",
            width: 280,
            render: (_: any, record: Permission) => (
              <Space wrap>
                {hasPermission(userPermissions, Permission.PERMISSION_EDIT) && (
                  <Button
                    type="primary"
                    size="small"
                    icon={<EditOutlined />}
                    onClick={() => handleEdit(record)}
                  >
                    Edit
                  </Button>
                )}
                {hasPermission(
                  userPermissions,
                  Permission.PERMISSION_DELETE
                ) && (
                  <Button
                    danger
                    size="small"
                    icon={<DeleteOutlined />}
                    onClick={() => handleDelete(record.permission_id)}
                  >
                    Delete
                  </Button>
                )}
              </Space>
            )
          }
        ]
      : [])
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
        <div>
          <h1 style={{ margin: 0 }}>
            {isAdmin ? "System Master Permissions" : "Your App Permissions"}
          </h1>
          <p
            style={{
              color: "#8c8c8c",
              marginTop: "4px",
              fontSize: "14px",
              marginBottom: 0
            }}
          >
            {isAdmin
              ? "Global access matrix registry management core."
              : `Reviewing active access controls assigned to your profile tier [${currentUserRole}].`}
          </p>
        </div>
        {hasPermission(userPermissions, Permission.PERMISSION_ADD) && (
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            Add Permission
          </Button>
        )}
      </div>

      {screens.md ? (
        <Card styles={{ body: { padding: 0 } }}>
          <Table
            columns={columns}
            dataSource={permissions}
            loading={
              isProfileLoading || isAllPermsLoading || isRolePermsLoading
            }
            rowKey="permission_id"
            pagination={{ defaultPageSize: 10 }}
          />
        </Card>
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "12px"
          }}
        >
          {permissions.map((record: Permission) => (
            <Card key={record.permission_id} size="small">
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
                  <div
                    style={{
                      fontSize: "16px",
                      fontWeight: 600,
                      color: "#1890ff"
                    }}
                  >
                    {record.permission_name}
                  </div>
                  <div style={{ color: "#8c8c8c", fontSize: "12px" }}>
                    Permission ID: {record.permission_id}
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: "12px" }}>
                <strong>Description:</strong>{" "}
                {record.permission_description || "-"}
              </div>

              {isAdmin && (
                <Space wrap>
                  {hasPermission(
                    userPermissions,
                    Permission.PERMISSION_EDIT
                  ) && (
                    <Button
                      type="primary"
                      size="small"
                      icon={<EditOutlined />}
                      onClick={() => handleEdit(record)}
                    >
                      Edit
                    </Button>
                  )}
                  {hasPermission(
                    userPermissions,
                    Permission.PERMISSION_DELETE
                  ) && (
                    <Button
                      danger
                      size="small"
                      icon={<DeleteOutlined />}
                      onClick={() => handleDelete(record.permission_id)}
                    >
                      Delete
                    </Button>
                  )}
                </Space>
              )}
            </Card>
          ))}
        </div>
      )}

      <Modal
        title={editingPermission ? "Edit Permission" : "Add Permission"}
        open={isModalOpen}
        onOk={handleSubmit}
        onCancel={() => {
          setIsModalOpen(false);
          form.resetFields();
        }}
        okText={editingPermission ? "Update" : "Create"}
        destroyOnHidden
        forceRender
      >
        <Form form={form} layout="vertical" style={{ marginTop: "16px" }}>
          <Form.Item
            label="Permission Name"
            name="permission_name"
            rules={[
              { required: true, message: "Please enter permission name" }
            ]}
          >
            <Input placeholder="Enter permission name" />
          </Form.Item>

          <Form.Item label="Description" name="permission_description">
            <Input.TextArea
              rows={4}
              placeholder="Enter permission description"
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
