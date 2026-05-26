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
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import {
  useGetExpensesQuery,
  useCreateExpenseMutation,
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
}

export default function Expenses() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();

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
  const [deleteExpense] = useDeleteExpenseMutation();

  // Extract array data safely checking for nested back-end data wrappers
  const expenses =
    responseData?.data?.data && Array.isArray(responseData.data.data)
      ? responseData.data.data
      : Array.isArray(responseData?.data)
        ? responseData.data
        : [];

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
  }, [responseData]);

  const handleTableChange = (paginationConfig: TablePaginationConfig): void => {
    const nextEvtPage = paginationConfig.current || 1;
    setPage(nextEvtPage);
  };

  const handleOpenAddModal = () => {
    form.resetFields();
    setIsModalOpen(true);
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

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      const payload = {
        expense_description: values.expense_description,
        expense_amount: Number(values.expense_amount),
        expense_date: values.expense_date.format("YYYY-MM-DD"),
        expence_payment_method: values.expence_payment_method,
        category_id: values.category_id || null
      };

      console.log("payload", payload);

      await createExpense(payload).unwrap();
      message.success("Expense recorded successfully");
      setIsModalOpen(false);
      form.resetFields();
    } catch (error: any) {
      const backendError =
        error?.data?.code?.[0]?.message ||
        error?.data?.message ||
        "Operation failed";
      message.error(backendError);
    }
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
      title: "Action",
      key: "action",
      width: 150,
      render: (_: any, record: Expense) => (
        <Space>
          <Button
            type="default"
            size="small"
            icon={<EditOutlined />}
            onClick={() =>
              message.info("Edit functionality matching route updates")
            }
          >
            Edit
          </Button>
          <Button
            danger
            size="small"
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record.expense_id)}
          >
            Delete
          </Button>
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
        <h1 style={{ margin: 0 }}>Expenses</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleOpenAddModal}
        >
          Add Expense
        </Button>
      </div>

      <Card styles={{ body: { padding: 0 } }}>
        <Table
          columns={columns}
          dataSource={expenses}
          loading={isLoading}
          rowKey="expense_id"
          pagination={pagination}
          onChange={handleTableChange}
        />
      </Card>

      {/* ADD EXPENSE MODAL */}
      <Modal
        title="Log New Operational Expense"
        open={isModalOpen}
        onOk={handleSubmit}
        confirmLoading={isCreating}
        onCancel={() => setIsModalOpen(false)}
        okText="Save Expense"
        destroyOnHidden
        forceRender
      >
        <Form
          form={form}
          layout="vertical"
          style={{ marginTop: "16px" }}
          initialValues={{ expence_payment_method: "Cash" }}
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
              <Select.Option value="Online Bank Transfer">
                Bank Transfer
              </Select.Option>
              <Select.Option value="UPI">UPI / QR Code</Select.Option>
              <Select.Option value="Cheque">Cheque</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="Expense Date"
            name="expense_date"
            rules={[{ required: true, message: "Select transaction date" }]}
            initialValue={dayjs()}
          >
            <DatePicker style={{ width: "100%" }} format="YYYY-MM-DD" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
