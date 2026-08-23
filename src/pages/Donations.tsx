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
import { hasPermission } from "@/util/common.util";
import { Permission } from "@/constants";
import { useAppSelector } from "@/app/hooks";

interface Donation {
  donation_id: number;
  doner_name: string;
  donation_amount: number;
  donation_date: string;
  notes?: string;
  address?: string;
  email?: string;
  mobile_number?: string;
  payment_method?: string;
  donation_status?: string;
  receiver_id?: number;
  receiver_name?: string;
  created_by_name?: string;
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
  const {
    data: responseData,
    isLoading,
    refetch: refetchDonations
  } = useGetDonationsQuery({ page });
  const [createDonation, { isLoading: isCreating }] =
    useCreateDonationMutation();
  const [deleteDonation] = useDeleteDonationMutation();
  const userPermissions = useAppSelector(
    (state) => state.auth.user?.permissions || []
  );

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
    console.log(record);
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
          refetchDonations();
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
        address: values.address || null,
        donation_status: values.donation_status || "Received"
      };
      await createDonation(payload).unwrap();
      message.success("Donation logged successfully");
      setIsModalOpen(false);
      form.resetFields();
      refetchDonations();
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
      key: "doner_name",
      render: (name: string) =>
        name.charAt(0).toUpperCase() + name.slice(1).toLowerCase()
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
      title: "Created By",
      dataIndex: "created_by_name",
      key: "created_by_name",
      render: (name: string) =>
        name.charAt(0).toUpperCase() + name.slice(1).toLowerCase()
    },
    {
      title: "Action",
      key: "action",
      width: 200,
      render: (_: any, record: Donation) => (
        <Space>
          {hasPermission(userPermissions, Permission.DONATION_VIEW) && (
            <Button
              type="primary"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleViewDetails(record)}
            >
              View
            </Button>
          )}
          {hasPermission(userPermissions, Permission.DONATION_DELETE) && (
            <Button
              danger
              size="small"
              icon={<DeleteOutlined />}
              onClick={() => handleDelete(record.donation_id)}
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
        <h1 style={{ margin: 0 }}>Donations</h1>
        {hasPermission(userPermissions, Permission.DONATION_ADD) && (
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleOpenAddModal}
          >
            Add Donation
          </Button>
        )}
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
            <Input placeholder="E.g. Enter name" />
          </Form.Item>
          <Form.Item
            label="Mobile Number"
            name="mobile_number"
            rules={[
              { required: true, message: "Please enter mobile number" },
              {
                pattern: /^\d{10}$/,
                message: "Please enter a valid 10-digit mobile number"
              }
            ]}
          >
            <Input placeholder="Enter mobile number" />
          </Form.Item>

          <Form.Item
            label="Address"
            name="address"
            rules={[{ required: true, message: "Please enter address" }]}
          >
            <Input placeholder="Enter address" />
          </Form.Item>
          <Form.Item
            label="Amount"
            name="donation_amount"
            rules={[
              { required: true, message: "Please specify donation amount" },
              {
                type: "number",
                min: 1,
                message: "Amount must be greater than 0"
              }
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
              <Select.Option value="OnlineBankTransfer">
                Bank Transfer
              </Select.Option>
              <Select.Option value="UPI">UPI / QR Code</Select.Option>
              <Select.Option value="Cheque">Cheque</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="Donation Status"
            name="donation_status"
            rules={[
              { required: true, message: "Please select donation status" }
            ]}
            initialValue="Received"
          >
            <Select>
              <Select.Option value="Received">Received</Select.Option>
              <Select.Option value="Pending">Pending</Select.Option>
              <Select.Option value="Cancelled">Cancelled</Select.Option>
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
              <strong>Donation ID:</strong> {selectedDonation.donation_id}
            </p>
            <p>
              <strong>Donor Name:</strong>{" "}
              <text style={{ textTransform: "capitalize" }}>
                {selectedDonation.doner_name}
              </text>
            </p>
            <p>
              <strong>Donation Amount: </strong>
              <span style={{ color: "#52c41a", fontWeight: "bold" }}>
                {new Intl.NumberFormat("en-IN", {
                  style: "currency",
                  currency: "INR"
                }).format(selectedDonation.donation_amount)}
              </span>
            </p>
            <p>
              <strong>Received On:</strong>{" "}
              {dayjs(selectedDonation.donation_date).format(
                "DD MMMM YYYY, hh:mm:ss A"
              )}
            </p>
            <p>
              <strong>Status:</strong> {selectedDonation.donation_status}
            </p>
            <p>
              <strong>Mobile Number:</strong> {selectedDonation.mobile_number}
            </p>
            <p>
              <strong>Created By:</strong>{" "}
              <text style={{ textTransform: "capitalize" }}>
                {selectedDonation.created_by_name}
              </text>
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
