import {
  Card,
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  Select,
  message
} from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import {
  useGetSubCategoriesQuery,
  useGetCategoriesQuery,
  useCreateSubCategoryMutation,
  useUpdateSubCategoryMutation,
  useDeleteSubCategoryMutation
} from "../services/api";
import { useState } from "react";
import { useAppSelector } from "@/app/hooks";
import { hasPermission } from "@/util/common.util";
import { Permission } from "@/constants";

interface SubCategory {
  subcategory_id: number;
  subcategory_name: string;
  subcategory_description: string;
  category_id: number;
  category_name?: string;
}

interface Category {
  category_id: number;
  category_name: string;
}

export default function SubCategories() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubCategory, setEditingSubCategory] =
    useState<SubCategory | null>(null);
  const [form] = Form.useForm();

  // Fetch subcategories for the table, and categories for the form dropdown selection
  const {
    data: subCategoriesData,
    isLoading: isSubLoading,
    refetch: refetchSubCategories
  } = useGetSubCategoriesQuery();
  const { data: categoriesData, isLoading: isCatLoading } =
    useGetCategoriesQuery();

  const [createSubCategory] = useCreateSubCategoryMutation();
  const [updateSubCategory] = useUpdateSubCategoryMutation();
  const [deleteSubCategory] = useDeleteSubCategoryMutation();
  const userPermissions = useAppSelector(
    (state: any) => state.auth.user?.permissions || []
  );
  console.log("subCategoriesData", subCategoriesData);

  // Defensive array checks to guarantee Ant Design doesn't crash on invalid data structures
  const subcategories =
    subCategoriesData?.data && Array.isArray(subCategoriesData.data)
      ? subCategoriesData.data
      : Array.isArray(subCategoriesData)
        ? subCategoriesData
        : [];

  const categories =
    categoriesData?.data && Array.isArray(categoriesData.data)
      ? categoriesData.data
      : Array.isArray(categoriesData)
        ? categoriesData
        : [];

  const handleAdd = () => {
    setEditingSubCategory(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEdit = (record: SubCategory) => {
    setEditingSubCategory(record);
    form.setFieldsValue({
      subcategory_name: record.subcategory_name,
      category_id: record.category_id,
      subcategory_description: record.subcategory_description
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    Modal.confirm({
      title: "Are you sure you want to delete this subcategory?",
      content: "This action cannot be undone.",
      okText: "Yes",
      okType: "danger",
      cancelText: "No",
      onOk: async () => {
        try {
          await deleteSubCategory(id).unwrap();
          message.success("Subcategory deleted successfully");
          refetchSubCategories();
        } catch (error: any) {
          message.error(error?.data?.message || "Failed to delete subcategory");
        }
      }
    });
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingSubCategory) {
        await updateSubCategory({
          id: editingSubCategory.subcategory_id,
          data: values
        }).unwrap();
        message.success("Subcategory updated successfully");
      } else {
        await createSubCategory(values).unwrap();
        message.success("Subcategory created successfully");
      }
      refetchSubCategories();
      setIsModalOpen(false);
      form.resetFields();
    } catch (error: any) {
      message.error(error?.data?.message || "Operation failed");
    }
  };

  const columns = [
    {
      title: "SubCategory ID",
      dataIndex: "subcategory_id",
      key: "subcategory_id",
      width: 140
    },
    {
      title: "SubCategory Name",
      dataIndex: "subcategory_name",
      key: "subcategory_name",
      width: 220
    },
    {
      title: "Parent Category",
      dataIndex: "category_name",
      key: "category_name",
      width: 200,
      // Fallback fallback render if category_name isn't bundled directly into the dataIndex
      render: (text: string, record: SubCategory) =>
        text || `ID: ${record.category_id}`
    },
    {
      title: "Description",
      dataIndex: "subcategory_description",
      key: "subcategory_description"
    },
    {
      title: "Action",
      key: "action",
      width: 160,
      render: (_: any, record: SubCategory) => (
        <Space>
          {hasPermission(userPermissions, Permission.SUBCATEGORY_EDIT) && (
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            >
              Edit
            </Button>
          )}
          {hasPermission(userPermissions, Permission.SUBCATEGORY_DELETE) && (
            <Button
              danger
              size="small"
              icon={<DeleteOutlined />}
              onClick={() => handleDelete(record.subcategory_id)}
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
          alignItems: "center"
        }}
      >
        <h1 style={{ margin: 0 }}>SubCategories</h1>
        {hasPermission(userPermissions, Permission.SUBCATEGORY_ADD) && (
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            Add SubCategory
          </Button>
        )}
      </div>

      <Card styles={{ body: { padding: 0 } }}>
        <Table
          columns={columns}
          dataSource={subcategories as any}
          loading={isSubLoading}
          rowKey="subcategory_id"
          pagination={{
            defaultPageSize: 10,
            showSizeChanger: true,
            pageSizeOptions: ["10", "20", "50"]
          }}
        />
      </Card>

      <Modal
        title={editingSubCategory ? "Edit SubCategory" : "Add SubCategory"}
        open={isModalOpen}
        onOk={handleSubmit}
        onCancel={() => {
          setIsModalOpen(false);
          form.resetFields();
        }}
        okText={editingSubCategory ? "Update" : "Create"}
        destroyOnHidden
        forceRender
      >
        <Form form={form} layout="vertical" style={{ marginTop: "16px" }}>
          <Form.Item
            label="SubCategory Name"
            name="subcategory_name"
            rules={[
              { required: true, message: "Please enter subcategory name" }
            ]}
          >
            <Input placeholder="Enter subcategory name" />
          </Form.Item>

          <Form.Item
            label="Parent Category"
            name="category_id"
            rules={[
              { required: true, message: "Please select a parent category" }
            ]}
          >
            <Select
              placeholder="Select parent category"
              loading={isCatLoading}
              showSearch
              optionFilterProp="label"
              options={categories.map((cat: any) => ({
                value: cat.category_id,
                label: cat.category_name
              }))}
            />
          </Form.Item>

          <Form.Item label="Description" name="subcategory_description">
            <Input.TextArea
              rows={4}
              placeholder="Enter subcategory description"
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
