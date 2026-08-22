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
  TablePaginationConfig
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  DeleteOutlined
} from "@ant-design/icons";
import {
  useGetExpensesQuery,
  useCreateExpenseMutation,
  useUpdateExpenseMutation, // <-- Used for updating single or multiple record statuses
  useReviewExpenseMutation,
  useDeleteExpenseMutation
} from "../services/api";
import { useState, useEffect } from "react";
import dayjs from "dayjs";

interface Expense {
  expense_id: number;
  expense_description: string;
  expense_amount: number;
  expense_date: string;
  category_name?: string;
  expence_payment_method: string;
  expense_status?: "paid" | "cancelled" | "pending";
  review_status?: "yes" | "no" | null;
}

export default function Expenses() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<Expense | null>(null);
  const [form] = Form.useForm();

  // Selection State for Checkboxes
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);

  // Controlled Pagination States
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });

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
  // Extract array data safely checking for nested back-end data wrappers
  const expenses =
    responseData?.data?.data && Array.isArray(responseData.data.data)
      ? responseData.data.data
      : Array.isArray(responseData?.data)
        ? responseData.data
        : [];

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
        expense_amount: editingRecord.expense_amount,
        expence_payment_method: editingRecord.expence_payment_method,
        expense_date: editingRecord.expense_date
          ? dayjs(editingRecord.expense_date)
          : null
      });
    } else {
      form.resetFields();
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
  };

  const handleSingleReview = async (id: number, status: "Yes" | "No") => {
    const isApproved = status === "Yes";

    try {
      await reviewExpense({ id, approved: isApproved }).unwrap();
      message.success(`Record updated successfully`);
    } catch (error: any) {
      message.error(error?.data?.message || "Failed to update review status");
    }
  };

  // 3. Map Bulk Review to loop through your selections using the boolean flag
  const handleBulkReview = (status: "Yes" | "No") => {
    const isApproved = status === "Yes";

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
                approved: isApproved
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
        category_id: values.category_id || null,
        review_status: values.review_status || "pending",
        expense_status: values.expense_status || "pending"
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
  const columns = [
    {
      title: "Expense ID",
      dataIndex: "expense_id",
      key: "expense_id",
      width: 120
    },
    {
      title: "Description",
      dataIndex: "expense_description",
      key: "expense_description"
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
        let color = "#faad14";
        if (status === "Yes") color = "#52c41a";
        if (status === "No") color = "#f5222d";
        return (
          <div style={{ color, fontWeight: 600 }}>
            {status === null ? (
              <span>
                <Button
                  type="link"
                  size="small"
                  style={{ color: "#52c41a", padding: 0, margin: "0 4px 0 0" }}
                  icon={<CheckCircleOutlined />}
                  onClick={() => handleSingleReview(record.expense_id, "Yes")}
                >
                  Yes
                </Button>
                <Button
                  type="link"
                  size="small"
                  danger
                  style={{ padding: 0 }}
                  icon={<CloseCircleOutlined />}
                  onClick={() => handleSingleReview(record.expense_id, "No")}
                >
                  No
                </Button>
              </span>
            ) : (
              status
            )}
          </div>
        );
      }
    },
    {
      title: "Action",
      key: "action",
      width: 240,
      render: (_: any, record: Expense) => (
        <Space size="middle">
          <Button
            type="default"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleOpenEditModal(record)}
          />
          <Button
            danger
            size="small"
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record.expense_id)}
          />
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
        <h1 style={{ margin: 0 }}>Expenses Management</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleOpenAddModal}
        >
          Add Expense
        </Button>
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
            alignItems: "center"
          }}
        >
          <span style={{ color: "#2f54eb", fontWeight: 500 }}>
            {selectedRowKeys.length} items checked for auditing
          </span>
          <Space>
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
            <Select>
              <Select.Option value="Cash">Cash</Select.Option>
              <Select.Option value="Bank Transfer">Bank Transfer</Select.Option>
              <Select.Option value="UPI">UPI / QR Code</Select.Option>
              <Select.Option value="Cheque">Cheque</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item
            label="Expense Status"
            name="expense_status"
            rules={[{ required: true, message: "Select payment mode used" }]}
          >
            <Select>
              <Select.Option value="paid">Paid</Select.Option>
              <Select.Option value="pending">Pending</Select.Option>
              <Select.Option value="cancelled">Cancelled</Select.Option>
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
    </div>
  );
}
