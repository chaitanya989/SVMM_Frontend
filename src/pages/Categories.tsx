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
  useGetCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation
} from "../services/api";
import { useState } from "react";
import { useAppSelector } from "@/app/hooks";
import { hasPermission } from "@/util/common.util";
import { Permission } from "@/constants";

interface Category {
  category_id: number;
  category_name: string;
  category_description: string;
}

export default function Categories() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [form] = Form.useForm();
  const screens = Grid.useBreakpoint();

  const { data: categoriesData, isLoading, refetch } = useGetCategoriesQuery();
  const [createCategory] = useCreateCategoryMutation();
  const [updateCategory] = useUpdateCategoryMutation();
  const [deleteCategory] = useDeleteCategoryMutation();
  const userPermissions = useAppSelector(
    (state: any) => state.auth.user?.permissions || []
  );

  console.log("categories", categoriesData);

  const categories = categoriesData?.data || [];

  const handleAdd = () => {
    setEditingCategory(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEdit = (record: Category) => {
    setEditingCategory(record);
    form.setFieldsValue({
      category_name: record.category_name,
      category_description: record.category_description
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    Modal.confirm({
      title: "Are you sure you want to delete this category?",
      content: "This action cannot be undone.",
      okText: "Yes",
      okType: "danger",
      cancelText: "No",
      onOk: async () => {
        try {
          await deleteCategory(id).unwrap();
          message.success("Category deleted successfully");
          refetch();
        } catch (error: any) {
          message.error(error?.data?.message || "Failed to delete category");
        }
      }
    });
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingCategory) {
        await updateCategory({
          id: editingCategory.category_id,
          data: values
        }).unwrap();
        message.success("Category updated successfully");
      } else {
        await createCategory(values).unwrap();
        message.success("Category created successfully");
      }
      setIsModalOpen(false);
      form.resetFields();
      refetch();
    } catch (error: any) {
      message.error(error?.data?.message || "Operation failed");
    }
  };

  const columns = [
    {
      title: "Category ID",
      dataIndex: "category_id",
      key: "category_id"
    },
    {
      title: "Name",
      dataIndex: "category_name",
      key: "category_name"
    },
    {
      title: "Description",
      dataIndex: "category_description",
      key: "category_description"
    },
    {
      title: "Action",
      key: "action",
      render: (_: any, record: Category) => (
        <Space wrap>
          {hasPermission(userPermissions, Permission.CATEGORY_EDIT) && (
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            >
              Edit
            </Button>
          )}
          {hasPermission(userPermissions, Permission.CATEGORY_DELETE) && (
            <Button
              danger
              size="small"
              icon={<DeleteOutlined />}
              onClick={() => handleDelete(record.category_id)}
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
        <h1 style={{ margin: 0 }}>Categories</h1>
        {hasPermission(userPermissions, Permission.CATEGORY_ADD) && (
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            Add Category
          </Button>
        )}
      </div>

      {screens.md ? (
        <Card>
          <Table
            columns={columns}
            dataSource={categories as any}
            loading={isLoading}
            rowKey="category_id"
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
          {(categories as Category[]).map((record: Category) => (
            <Card key={record.category_id} size="small">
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
                    {record.category_name}
                  </div>
                  <div style={{ color: "#8c8c8c", fontSize: "12px" }}>
                    Category ID: {record.category_id}
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: "12px" }}>
                <strong>Description:</strong>{" "}
                {record.category_description || "-"}
              </div>

              <Space wrap>
                {hasPermission(userPermissions, Permission.CATEGORY_EDIT) && (
                  <Button
                    type="primary"
                    size="small"
                    icon={<EditOutlined />}
                    onClick={() => handleEdit(record)}
                  >
                    Edit
                  </Button>
                )}
                {hasPermission(userPermissions, Permission.CATEGORY_DELETE) && (
                  <Button
                    danger
                    size="small"
                    icon={<DeleteOutlined />}
                    onClick={() => handleDelete(record.category_id)}
                  >
                    Delete
                  </Button>
                )}
              </Space>
            </Card>
          ))}
        </div>
      )}

      <Modal
        title={editingCategory ? "Edit Category" : "Add Category"}
        open={isModalOpen}
        onOk={handleSubmit}
        onCancel={() => {
          setIsModalOpen(false);
          form.resetFields();
        }}
        okText={editingCategory ? "Update" : "Create"}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            label="Category Name"
            name="category_name"
            rules={[{ required: true, message: "Please enter category name" }]}
          >
            <Input placeholder="Enter category name" />
          </Form.Item>
          <Form.Item label="Description" name="category_description">
            <Input.TextArea rows={4} placeholder="Enter category description" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
