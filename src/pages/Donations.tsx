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
  message,
  TablePaginationConfig,
  Select
} from "antd";
import { PlusOutlined, EyeOutlined, DeleteOutlined } from "@ant-design/icons";
import {
  useGetDonationsQuery,
  useCreateDonationMutation,
  useDeleteDonationMutation
} from "../services/api";
import { useState, useEffect } from "react";
import dayjs from "dayjs";

interface Donation {
  donation_id: number;
  donor_name: string;
  amount: number;
  donation_date: string;
  notes?: string;
  address?: string;
  email?: string;
  mobile_number?: string;
  payment_method?: string;
  receiver_id?: number;
  receiver_name?: string;
}

export default function Donations() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedDonation, setSelectedDonation] = useState<Donation | null>(
    null
  );

  const [form] = Form.useForm();
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });

  // Data Queries & Mutations
  const { data: responseData, isLoading } = useGetDonationsQuery({ page });
  const [createDonation, { isLoading: isCreating }] =
    useCreateDonationMutation();
  const [deleteDonation] = useDeleteDonationMutation();

  const donations =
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

  const handleOpenAddModal = () => {
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleViewDetails = (record: Donation) => {
    setSelectedDonation(record);
    setIsViewOpen(true);
  };

  const handleDelete = async (id: number) => {
    Modal.confirm({
      title: "Are you sure you want to delete this log?",
      content: "This financial entry will be permanently removed.",
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "No",
      onOk: async () => {
        try {
          await deleteDonation(id).unwrap();
          message.success("Donation entry deleted successfully");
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
        doner_name: values.doner_name,
        donation_amount: Number(values.donation_amount), // Force numeric type
        donation_date: values.donation_date.format("YYYY-MM-DD"),
        payment_method: values.payment_method || "Cash", // Fallback value if empty
        mobile_number: values.mobile_number || null,
        address: values.address || null
      };
      await createDonation(payload).unwrap();
      message.success("Donation logged successfully");
      setIsModalOpen(false);
      form.resetFields();
    } catch (error: any) {
      message.error(error?.data?.message || "Validation or Operation failed");
    }
  };
  const handleTableChange = (paginationConfig: TablePaginationConfig): void => {
    const nextEvtPage = paginationConfig.current || 1;
    setPage(nextEvtPage);
  };
  const columns = [
    {
      title: "Donation ID",
      dataIndex: "donation_id",
      key: "donation_id",
      width: 120
    },
    {
      title: "Donor Name",
      dataIndex: "doner_name",
      key: "doner_name"
    },
    {
      title: "Amount",
      dataIndex: "donation_amount",
      key: "donation_amount",
      render: (amount: number) => (
        <span style={{ fontWeight: 600, color: "#52c41a" }}>
          {new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR"
          }).format(amount)}
        </span>
      )
    },
    {
      title: "Date",
      dataIndex: "donation_date",
      key: "donation_date",
      render: (date: string) => dayjs(date).format("DD MMM YYYY, hh:mm A")
    },
    {
      title: "Action",
      key: "action",
      width: 200,
      render: (_: any, record: Donation) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetails(record)}
          >
            View
          </Button>
          <Button
            danger
            size="small"
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record.donation_id)}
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
        <h1 style={{ margin: 0 }}>Donations</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleOpenAddModal}
        >
          Add Donation
        </Button>
      </div>

      <Card styles={{ body: { padding: 0 } }}>
        <Table
          columns={columns}
          dataSource={donations}
          loading={isLoading}
          rowKey="donation_id"
          pagination={pagination}
          onChange={handleTableChange}
        />
      </Card>

      <Modal
        title="Log New Donation"
        open={isModalOpen}
        onOk={handleSubmit}
        confirmLoading={isCreating}
        onCancel={() => setIsModalOpen(false)}
        okText="Log Donation"
        destroyOnHidden
        forceRender
      >
        <Form form={form} layout="vertical" style={{ marginTop: "16px" }}>
          <Form.Item
            label="Donor Name"
            name="doner_name"
            rules={[{ required: true, message: "Please enter donor name" }]}
          >
            <Input placeholder="E.g. Rajesh Kumar or Anonymous" />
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
            label="Address"
            name="address"
            rules={[
              { required: true, message: "Please enter address" },
              { type: "email", message: "Please enter a valid input" }
            ]}
          >
            <Input placeholder="Enter address" />
          </Form.Item>
          <Form.Item
            label="Amount"
            name="donation_amount"
            rules={[
              { required: true, message: "Please specify donation amount" }
            ]}
          >
            <InputNumber style={{ width: "100%" }} placeholder="Enter amount" />
          </Form.Item>

          <Form.Item
            label="Payment Method"
            name="payment_method"
            rules={[
              { required: true, message: "Please select a payment method" }
            ]}
            initialValue="Cash"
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
            label="Donation Date & Time"
            name="donation_date"
            rules={[
              { required: true, message: "Please select donation timeline" }
            ]}
            initialValue={dayjs()}
          >
            <DatePicker
              showTime
              style={{ width: "100%" }}
              format="YYYY-MM-DD HH:mm:ss"
            />
          </Form.Item>
        </Form>
      </Modal>

      {/* DETAILED VIEW MODAL */}
      <Modal
        title="Donation Receipt Details"
        open={isViewOpen}
        footer={[
          <Button
            key="close"
            type="primary"
            onClick={() => setIsViewOpen(false)}
          >
            Close
          </Button>
        ]}
        onCancel={() => setIsViewOpen(false)}
      >
        {selectedDonation && (
          <div style={{ padding: "12px 0" }}>
            <p>
              <strong>Donation Reference ID:</strong>{" "}
              {selectedDonation.donation_id}
            </p>
            <p>
              <strong>Donor Name:</strong> {selectedDonation.donor_name}
            </p>
            <p>
              <strong>Contributed Amount: </strong>
              <span style={{ color: "#52c41a", fontWeight: "bold" }}>
                {new Intl.NumberFormat("en-IN", {
                  style: "currency",
                  currency: "INR"
                }).format(selectedDonation.amount)}
              </span>
            </p>
            <p>
              <strong>Received On:</strong>{" "}
              {dayjs(selectedDonation.donation_date).format(
                "DD MMMM YYYY, hh:mm:ss A"
              )}
            </p>
            <p>
              <strong>Internal Audit Notes:</strong>{" "}
              {selectedDonation.notes || "No notes left for this record."}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
