import {
  Card,
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  InputNumber,
  DatePicker,
  Select,
  message,
  TablePaginationConfig,
  Grid,
  Pagination,
  Tag
} from "antd";
const { TextArea } = Input;
import {
  PlusOutlined,
  EditOutlined,
  EyeOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  DeleteOutlined
} from "@ant-design/icons";
import {
  useGetExpensesQuery,
  useCreateExpenseMutation,
  useUpdateExpenseMutation, // <-- Used for updating single or multiple record statuses
  useReviewExpenseMutation,
  useDeleteExpenseMutation,
  useGetCategoriesQuery,
  useGetSubCategoriesQuery,
  useProfileQuery
} from "../services/api";
import { useState, useEffect } from "react";
import dayjs from "dayjs";
import { useAppSelector } from "@/app/hooks";
import { hasPermission } from "@/util/common.util";
import { Permission } from "@/constants";

interface Expense {
  expense_id: number;
  expense_description: string;
  expense_amount: number;
  expense_date: string;
  category_name?: string;
  expense_category?: number;
  expense_sub_category?: number;
  expence_payment_method: string;
  cheque_number?: string;
  bank_name?: string;
  expense_status?: "Paid" | "Pending" | "Cancelled";
  review_status?: "yes" | "no" | null;
}

export default function Expenses() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<Expense | null>(null);
  const [form] = Form.useForm();
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewingRecord, setReviewingRecord] = useState<Expense | null>(null);
  const [reviewForm] = Form.useForm();
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewingRecord, setViewingRecord] = useState<Expense | null>(null);

  // Selection State for Checkboxes
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);

  // Controlled Pagination States
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });
  const screens = Grid.useBreakpoint();

  // RTK Query Hooks
  const {
    data: responseData,
    isLoading,
    isFetching
  } = useGetExpensesQuery({ page });
  const [createExpense, { isLoading: isCreating }] = useCreateExpenseMutation();
  const [updateExpense, { isLoading: isUpdating }] = useUpdateExpenseMutation();
  const [reviewExpense, { isLoading: isReviewing }] =
    useReviewExpenseMutation();
  const [deleteExpense] = useDeleteExpenseMutation();
  const userPermissions = useAppSelector(
    (state: any) => state.auth.user?.permissions || []
  );

  // Categories and Subcategories
  const { data: categoriesData } = useGetCategoriesQuery();
  const { data: subCategoriesData } = useGetSubCategoriesQuery();
  const { data: profileData } = useProfileQuery();

  const categories = categoriesData?.data || [];
  const subCategories = subCategoriesData?.data || [];
  const currentUserId = profileData?.data?.user_id || null;
  console.log("profileData", profileData?.data.user_id);

  // Filter subcategories based on selected category
  const filteredSubCategories = selectedCategory
    ? subCategories.filter((sub: any) => sub.category_id === selectedCategory)
    : [];
  // Extract array data safely checking for nested back-end data wrappers
  const expenses =
    responseData?.data?.data && Array.isArray(responseData.data.data)
      ? responseData.data.data
      : Array.isArray(responseData?.data)
        ? responseData.data
        : [];

  const paymentMethod = Form.useWatch("expence_payment_method", form);

  // Keep pagination metadata synced completely from Server API
  useEffect(() => {
    const paginationData =
      responseData?.data?.pagination || responseData?.pagination;
    if (paginationData) {
      setPagination((prev) => ({
        ...prev,
        current: paginationData.currentPage,
        total: paginationData.totalItems
      }));
    }
    setSelectedRowKeys([]);
    if (editingRecord) {
      form.setFieldsValue({
        expense_description: editingRecord.expense_description,
        expense_amount: Number(editingRecord.expense_amount),
        expence_payment_method: editingRecord.expence_payment_method,
        cheque_number: editingRecord.cheque_number || undefined,
        bank_name: editingRecord.bank_name || undefined,
        expense_date: editingRecord.expense_date
          ? dayjs(editingRecord.expense_date)
          : null,
        expense_category: editingRecord.expense_category || null,
        expense_sub_category: editingRecord.expense_sub_category || null,
        expense_status: editingRecord.expense_status || "Pending",
        review_status: editingRecord.review_status
      });
      if (editingRecord.expense_category) {
        setSelectedCategory(editingRecord.expense_category);
      }
    } else {
      form.resetFields();
      setSelectedCategory(null);
    }
  }, [responseData, page, editingRecord, form]);

  const handleTableChange = (paginationConfig: TablePaginationConfig): void => {
    const nextEvtPage = paginationConfig.current || 1;
    setPage(nextEvtPage);
    setPagination((prev) => ({ ...prev, current: nextEvtPage }));
  };

  // Checkbox Selection Configuration Object
  const rowSelection = {
    selectedRowKeys,
    onChange: (newSelectedRowKeys: React.Key[]) => {
      setSelectedRowKeys(newSelectedRowKeys);
    }
  };

  const handleOpenAddModal = () => {
    setEditingRecord(null);
    form.resetFields();
    setSelectedCategory(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (record: Expense) => {
    setEditingRecord(record);
    setIsModalOpen(true);
  };

  const handleCancelModal = () => {
    setIsModalOpen(false);
    setEditingRecord(null);
    form.resetFields();
    setSelectedCategory(null);
  };

  const handleOpenReviewModal = (record: Expense) => {
    setReviewingRecord(record);
    reviewForm.resetFields();
    setIsReviewModalOpen(true);
  };

  const handleCancelReviewModal = () => {
    setIsReviewModalOpen(false);
    setReviewingRecord(null);
    reviewForm.resetFields();
  };

  const handleOpenViewModal = (record: Expense) => {
    setViewingRecord(record);
    setIsViewModalOpen(true);
  };

  const handleCancelViewModal = () => {
    setIsViewModalOpen(false);
    setViewingRecord(null);
  };

  const handleSubmitReview = async () => {
    try {
      const values = await reviewForm.validateFields();

      if (!reviewingRecord) return;

      const payload = {
        review_status: values.review_status.toLowerCase(),
        treasurer_id: currentUserId,
        treasurer_remarks: values.treasurer_remarks || null
      };
      console.log("payload", payload);
      await reviewExpense({
        id: reviewingRecord.expense_id,
        ...payload
      }).unwrap();

      message.success("Review submitted successfully");
      setIsReviewModalOpen(false);
      setReviewingRecord(null);
      reviewForm.resetFields();
    } catch (error: any) {
      message.error(error?.data?.message || "Failed to submit review");
    }
  };

  // 3. Map Bulk Review to loop through your selections using the boolean flag
  const handleBulkReview = (status: "Yes" | "No") => {
    Modal.confirm({
      title: `Review Confirmation`,
      content: `Are you sure you want to mark all ${selectedRowKeys.length} selected records?`,
      okText: `Confirm`,
      cancelText: "Cancel",
      onOk: async () => {
        try {
          await Promise.all(
            selectedRowKeys.map((id) =>
              reviewExpense({
                id: id as number,
                review_status: status.toLowerCase(),
                treasurer_id: currentUserId,
                treasurer_remarks: "Bulk review"
              }).unwrap()
            )
          );
          message.success(
            `Successfully updated ${selectedRowKeys.length} records`
          );
          setSelectedRowKeys([]);
        } catch (error: any) {
          message.error("Failed to process some operational review updates");
        }
      }
    });
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      const payload = {
        expense_description: values.expense_description,
        expense_amount: Number(values.expense_amount),
        expense_date: values.expense_date.format("YYYY-MM-DD"),
        expence_payment_method: values.expence_payment_method,
        expense_category: values.expense_category || null,
        expense_sub_category: values.expense_sub_category || null,
        review_status: values.review_status,
        expense_status: values.expense_status || "Pending",
        expence_by: currentUserId,
        cheque_number:
          values.expence_payment_method === "Cheque"
            ? values.cheque_number
            : null,
        bank_name:
          values.expence_payment_method === "Cheque" ? values.bank_name : null
      };
      console.log("Payload:", payload);
      if (editingRecord) {
        await updateExpense({
          id: editingRecord.expense_id,
          ...payload
        }).unwrap();
        message.success("Expense record updated successfully");
      } else {
        await createExpense(payload).unwrap();
        message.success("Expense recorded successfully");
      }

      setIsModalOpen(false);
      setEditingRecord(null);
      form.resetFields();
      setSelectedCategory(null);
    } catch (error: any) {
      const backendError =
        error?.data?.code?.[0]?.message ||
        error?.data?.message ||
        "Operation failed";
      message.error(backendError);
    }
  };

  const handleDelete = async (id: number) => {
    Modal.confirm({
      title: "Are you sure you want to delete this expense record?",
      content: "This action will permanently alter financial ledger balances.",
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "No",
      onOk: async () => {
        try {
          await deleteExpense(id).unwrap();
          message.success("Expense record deleted successfully");
        } catch (error: any) {
          message.error(error?.data?.message || "Failed to remove entry");
        }
      }
    });
  };

  const getCategoryName = (categoryId: any) => {
    if (!categoryId) return "-";
    const categoryObj: any = categories.find(
      (cat: any) => cat.category_id === categoryId
    );
    return (
      categoryObj?.category_name ||
      categoryId?.charAt(0)?.toUpperCase() + categoryId?.slice(1)
    );
  };

  const columns = [
    {
      title: "Expense ID",
      dataIndex: "expense_id",
      key: "expense_id",
      width: 50
    },
    {
      title: "Category",
      dataIndex: "expense_category",
      key: "expense_category",
      render: (category: string) => {
        const categoryObj: any = categories.find(
          (cat: any) => cat.category_id === category
        );
        return (
          categoryObj?.category_name ||
          category?.charAt(0)?.toUpperCase() + category?.slice(1)
        );
      }
    },
    {
      title: "Amount",
      dataIndex: "expense_amount",
      key: "expense_amount",
      render: (amount: number) => (
        <span style={{ fontWeight: 600, color: "#f5222d" }}>
          {new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR"
          }).format(amount)}
        </span>
      )
    },
    {
      title: "Date",
      dataIndex: "expense_date",
      key: "expense_date",
      render: (date: string) => dayjs(date).format("DD MMM YYYY")
    },
    {
      title: "Payment Method",
      dataIndex: "expence_payment_method",
      key: "expence_payment_method"
    },
    {
      title: "Expense Status",
      dataIndex: "expense_status",
      key: "expense_status"
    },
    {
      title: "Reviewed",
      dataIndex: "review_status",
      key: "review_status",
      render: (status: string, record: Expense) => {
        const displayStatus = status === null || status === "no" ? "No" : "Yes";
        let color = displayStatus === "Yes" ? "#52c41a" : "#f5222d";
        return <div style={{ color, fontWeight: 600 }}>{displayStatus}</div>;
      }
    },
    {
      title: "Action",
      key: "action",
      width: 240,
      render: (_: any, record: Expense) => (
        <Space size="middle" wrap>
          {(record.review_status === null || record.review_status === "no") && (
            <Button
              type="primary"
              size="small"
              onClick={() => handleOpenReviewModal(record)}
            >
              Add Review
            </Button>
          )}
          {hasPermission(userPermissions, Permission.EXPENSE_VIEW) && (
            <Button
              type="default"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleOpenViewModal(record)}
            >
              View
            </Button>
          )}
          {hasPermission(userPermissions, Permission.EXPENSE_EDIT) && (
            <Button
              type="default"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleOpenEditModal(record)}
            >
              Edit
            </Button>
          )}
          {hasPermission(userPermissions, Permission.EXPENSE_DELETE) && (
            <Button
              danger
              size="small"
              icon={<DeleteOutlined />}
              onClick={() => handleDelete(record.expense_id)}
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
        <h1 style={{ margin: 0 }}>Expenses Management</h1>
        {hasPermission(userPermissions, Permission.EXPENSE_ADD) && (
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleOpenAddModal}
          >
            Add Expense
          </Button>
        )}
      </div>

      {/* MULTI-RECORD REVIEW ACTION BAR */}
      {selectedRowKeys.length > 0 && (
        <div
          style={{
            marginBottom: "16px",
            padding: "12px 16px",
            background: "#f0f5ff",
            border: "1px solid #adc6ff",
            borderRadius: "4px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            flexWrap: "wrap"
          }}
        >
          <span style={{ color: "#2f54eb", fontWeight: 500 }}>
            {selectedRowKeys.length} items checked for auditing
          </span>
          <Space wrap>
            <span>Mark Reviewed:</span>
            <Button
              type="primary"
              style={{ backgroundColor: "#52c41a", borderColor: "#52c41a" }}
              icon={<CheckCircleOutlined />}
              onClick={() => handleBulkReview("Yes")}
            >
              Yes
            </Button>
            <Button
              type="primary"
              danger
              icon={<CloseCircleOutlined />}
              onClick={() => handleBulkReview("No")}
            >
              No
            </Button>
          </Space>
        </div>
      )}

      {screens.md ? (
        <Card styles={{ body: { padding: 0 } }}>
          <Table
            rowSelection={rowSelection}
            columns={columns}
            dataSource={expenses}
            loading={isLoading || isFetching || isUpdating}
            rowKey="expense_id"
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
            {expenses.map((record: Expense) => {
              const reviewDisplayStatus =
                record.review_status === null || record.review_status === "no"
                  ? "No"
                  : "Yes";

              return (
                <Card key={record.expense_id} size="small">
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
                        {getCategoryName(record.expense_category)}
                      </div>
                      <div style={{ color: "#8c8c8c", fontSize: "12px" }}>
                        Expense ID: {record.expense_id}
                      </div>
                    </div>
                    <Tag
                      color={
                        record.expense_status === "Paid"
                          ? "green"
                          : record.expense_status === "Pending"
                            ? "orange"
                            : "red"
                      }
                    >
                      {record.expense_status || "-"}
                    </Tag>
                  </div>

                  <div style={{ marginBottom: "8px" }}>
                    <strong>Amount:</strong>{" "}
                    <span style={{ color: "#f5222d", fontWeight: 600 }}>
                      {new Intl.NumberFormat("en-IN", {
                        style: "currency",
                        currency: "INR"
                      }).format(record.expense_amount)}
                    </span>
                  </div>
                  <div style={{ marginBottom: "8px" }}>
                    <strong>Date:</strong>{" "}
                    {dayjs(record.expense_date).format("DD MMM YYYY")}
                  </div>
                  <div style={{ marginBottom: "8px" }}>
                    <strong>Payment Method:</strong>{" "}
                    {record.expence_payment_method || "-"}
                  </div>
                  <div style={{ marginBottom: "12px" }}>
                    <strong>Reviewed:</strong>{" "}
                    <Tag
                      color={reviewDisplayStatus === "Yes" ? "green" : "red"}
                    >
                      {reviewDisplayStatus}
                    </Tag>
                  </div>

                  <Space wrap>
                    {(record.review_status === null ||
                      record.review_status === "no") && (
                      <Button
                        type="primary"
                        size="small"
                        onClick={() => handleOpenReviewModal(record)}
                      >
                        Add Review
                      </Button>
                    )}
                    {hasPermission(
                      userPermissions,
                      Permission.EXPENSE_VIEW
                    ) && (
                      <Button
                        type="default"
                        size="small"
                        icon={<EyeOutlined />}
                        onClick={() => handleOpenViewModal(record)}
                      >
                        View
                      </Button>
                    )}
                    {hasPermission(
                      userPermissions,
                      Permission.EXPENSE_EDIT
                    ) && (
                      <Button
                        type="default"
                        size="small"
                        icon={<EditOutlined />}
                        onClick={() => handleOpenEditModal(record)}
                      >
                        Edit
                      </Button>
                    )}
                    {hasPermission(
                      userPermissions,
                      Permission.EXPENSE_DELETE
                    ) && (
                      <Button
                        danger
                        size="small"
                        icon={<DeleteOutlined />}
                        onClick={() => handleDelete(record.expense_id)}
                      >
                        Delete
                      </Button>
                    )}
                  </Space>
                </Card>
              );
            })}
          </div>

          <Card style={{ marginTop: "16px" }}>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <Pagination
                current={pagination.current}
                pageSize={pagination.pageSize}
                total={pagination.total}
                onChange={(nextPage) => {
                  setPage(nextPage);
                  setPagination((prev) => ({ ...prev, current: nextPage }));
                }}
                size="small"
                showSizeChanger={false}
              />
            </div>
          </Card>
        </div>
      )}

      <Modal
        title={
          editingRecord
            ? "Modify Operational Expense Record"
            : "Log New Operational Expense"
        }
        open={isModalOpen}
        onOk={handleSubmit}
        confirmLoading={isCreating || isUpdating}
        onCancel={handleCancelModal}
        okText={editingRecord ? "Update Record" : "Save Expense"}
        destroyOnHidden
        forceRender
      >
        <Form
          form={form}
          layout="vertical"
          style={{ marginTop: "16px" }}
          initialValues={{
            expence_payment_method: "Cash",
            expense_date: dayjs()
          }}
        >
          <Form.Item
            label="Category"
            name="expense_category"
            rules={[{ required: true, message: "Please select a category" }]}
          >
            <Select
              placeholder="Select a category"
              onChange={(value) => {
                setSelectedCategory(value);
                form.setFieldValue("expense_sub_category", null);
              }}
            >
              {categories.map((cat: any) => (
                <Select.Option key={cat.category_id} value={cat.category_id}>
                  {cat.category_name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            label="Subcategory"
            name="expense_sub_category"
            rules={[
              { required: false, message: "Please select a subcategory" }
            ]}
          >
            <Select
              placeholder="Select a subcategory"
              disabled={!selectedCategory}
            >
              {filteredSubCategories.map((sub: any) => (
                <Select.Option
                  key={sub.subcategory_id}
                  value={sub.subcategory_id}
                >
                  {sub.subcategory_name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            label="Expense Description"
            name="expense_description"
            rules={[
              { required: true, message: "Please write a brief description" }
            ]}
          >
            <Input placeholder="E.g. Office maintenance, electricity bill, etc." />
          </Form.Item>

          <Form.Item
            label="Amount"
            name="expense_amount"
            rules={[
              { required: true, message: "Please specify expense cost value" },
              {
                type: "number",
                min: 1,
                message: "Value must be greater than zero"
              }
            ]}
          >
            <InputNumber
              style={{ width: "100%" }}
              placeholder="Enter amount"
              min={1}
            />
          </Form.Item>

          <Form.Item
            label="Payment Mode"
            name="expence_payment_method"
            rules={[{ required: true, message: "Select payment mode used" }]}
          >
            <Select
              onChange={(value) => {
                if (value !== "Cheque") {
                  form.setFieldsValue({
                    cheque_number: undefined,
                    bank_name: undefined
                  });
                }
              }}
            >
              <Select.Option value="Cash">Cash</Select.Option>
              <Select.Option value="OnlineBankTransfer">
                Bank Transfer
              </Select.Option>
              <Select.Option value="UPI">UPI / QR Code</Select.Option>
              <Select.Option value="Cheque">Cheque</Select.Option>
            </Select>
          </Form.Item>

          {paymentMethod === "Cheque" && (
            <>
              <Form.Item
                label="Cheque Number"
                name="cheque_number"
                rules={[
                  { required: true, message: "Please enter cheque number" }
                ]}
              >
                <Input placeholder="Enter cheque number" />
              </Form.Item>

              <Form.Item
                label="Bank Name"
                name="bank_name"
                rules={[{ required: true, message: "Please enter bank name" }]}
              >
                <Input placeholder="Enter bank name" />
              </Form.Item>
            </>
          )}

          <Form.Item
            label="Expense Status"
            name="expense_status"
            rules={[{ required: true, message: "Select payment mode used" }]}
          >
            <Select>
              <Select.Option value="Paid">Paid</Select.Option>
              <Select.Option value="Pending">Pending</Select.Option>
              <Select.Option value="Cancelled">Cancelled</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="Expense Date"
            name="expense_date"
            rules={[{ required: true, message: "Select transaction date" }]}
          >
            <DatePicker style={{ width: "100%" }} format="YYYY-MM-DD" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="View Expense Details"
        open={isViewModalOpen}
        onCancel={handleCancelViewModal}
        footer={null}
        destroyOnClose
      >
        <div style={{ marginTop: "16px" }}>
          <p>
            <strong>Expense ID:</strong> {viewingRecord?.expense_id || "-"}
          </p>
          <p>
            <strong>Category:</strong>{" "}
            {getCategoryName(viewingRecord?.expense_category)}
          </p>
          {/* <p>
            <strong>Subcategory:</strong>{" "}
            {subCategories.find(
              (sub: any) =>
                sub.subcategory_id === viewingRecord?.expense_sub_category
            )?.subcategory_name || "-"}
          </p> */}
          <p>
            <strong>Expense Description:</strong>{" "}
            {viewingRecord?.expense_description || "-"}
          </p>
          <p>
            <strong>Amount:</strong>{" "}
            {viewingRecord?.expense_amount !== undefined
              ? new Intl.NumberFormat("en-IN", {
                  style: "currency",
                  currency: "INR"
                }).format(viewingRecord.expense_amount)
              : "-"}
          </p>
          <p>
            <strong>Payment Method:</strong>{" "}
            {viewingRecord?.expence_payment_method || "-"}
          </p>
          {viewingRecord?.expence_payment_method === "Cheque" && (
            <>
              <p>
                <strong>Cheque Number:</strong>{" "}
                {viewingRecord?.cheque_number || "-"}
              </p>
              <p>
                <strong>Bank Name:</strong> {viewingRecord?.bank_name || "-"}
              </p>
            </>
          )}
          <p>
            <strong>Expense Status:</strong>{" "}
            {viewingRecord?.expense_status || "-"}
          </p>
          <p>
            <strong>Expense Date:</strong>{" "}
            {viewingRecord?.expense_date
              ? dayjs(viewingRecord.expense_date).format("DD MMM YYYY")
              : "-"}
          </p>
          <p>
            <strong>Reviewed:</strong>{" "}
            {viewingRecord?.review_status === "yes"
              ? "Yes"
              : viewingRecord?.review_status === "no"
                ? "No"
                : "-"}
          </p>
        </div>
      </Modal>

      {/* REVIEW MODAL */}
      <Modal
        title="Add Expense Review"
        open={isReviewModalOpen}
        onOk={handleSubmitReview}
        onCancel={handleCancelReviewModal}
        okText="Submit Review"
        destroyOnClose
      >
        <Form form={reviewForm} layout="vertical" style={{ marginTop: "16px" }}>
          <Form.Item
            label="Review Status"
            name="review_status"
            rules={[{ required: true, message: "Please select review status" }]}
          >
            <Select placeholder="Select review status">
              <Select.Option value="yes">Yes</Select.Option>
              <Select.Option value="no">No</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="Treasurer Remarks"
            name="treasurer_remarks"
            rules={[{ required: true, message: "Please enter remarks" }]}
          >
            <TextArea
              rows={4}
              placeholder="Enter your remarks for this expense review"
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
