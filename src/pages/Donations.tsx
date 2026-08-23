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
  Select,
  Grid,
  Pagination,
  Tag
} from "antd";
import {
  PlusOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  CheckCircleOutlined
} from "@ant-design/icons";
import {
  useGetDonationsQuery,
  useCreateDonationMutation,
  useDeleteDonationMutation,
  useUpdateDonationMutation,
  useReceiveDonationMutation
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
  cheque_number?: string;
  bank_name?: string;
  donation_status?: string;
  receiver_id?: number;
  receiver_name?: string;
  created_by_name?: string;
  recevied_by_treasurer?: number;
}

export default function Donations() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedDonation, setSelectedDonation] = useState<Donation | null>(
    null
  );
  const [editingRecord, setEditingRecord] = useState<Donation | null>(null);

  const [form] = Form.useForm();
  const paymentMethod = Form.useWatch("payment_method", form);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });
  const screens = Grid.useBreakpoint();

  // Data Queries & Mutations
  const {
    data: responseData,
    isLoading,
    refetch: refetchDonations
  } = useGetDonationsQuery({ page });
  const [createDonation, { isLoading: isCreating }] =
    useCreateDonationMutation();
  const [updateDonation, { isLoading: isUpdating }] =
    useUpdateDonationMutation();
  const [deleteDonation] = useDeleteDonationMutation();
  const [receiveDonation] = useReceiveDonationMutation();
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

  useEffect(() => {
    if (editingRecord) {
      form.setFieldsValue({
        doner_name: editingRecord.doner_name,
        mobile_number: String(editingRecord.mobile_number),
        address: editingRecord.address,
        donation_amount: Number(editingRecord.donation_amount),
        payment_method: editingRecord.payment_method || "Cash",
        cheque_number: editingRecord.cheque_number || undefined,
        bank_name: editingRecord.bank_name || undefined,
        donation_status: editingRecord.donation_status || "Received",
        donation_date: editingRecord.donation_date
          ? dayjs(editingRecord.donation_date)
          : dayjs()
      });
    }
  }, [editingRecord, form]);

  const handleOpenAddModal = () => {
    setEditingRecord(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEditDonation = (record: Donation) => {
    setEditingRecord(record);
    setIsModalOpen(true);
  };

  const handleReceiveDonation = (record: Donation) => {
    Modal.confirm({
      title: "Confirm Receipt",
      content: `Are you sure you want to mark this donation from ${record.doner_name} as received?`,
      okText: "Yes, Receive",
      cancelText: "Cancel",
      onOk: async () => {
        try {
          await receiveDonation({
            id: record.donation_id,
            treasurer_remarks: "1"
          }).unwrap();
          message.success("Donation marked as received successfully");
          refetchDonations();
        } catch (error: any) {
          message.error(
            error?.data?.message || "Failed to mark donation as received"
          );
        }
      }
    });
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
        donation_status: values.donation_status || "Received",
        cheque_number:
          values.payment_method === "Cheque" ? values.cheque_number : null,
        bank_name: values.payment_method === "Cheque" ? values.bank_name : null
      };

      if (editingRecord) {
        await updateDonation({
          id: editingRecord.donation_id,
          ...payload
        }).unwrap();
        message.success("Donation updated successfully");
      } else {
        await createDonation(payload).unwrap();
        message.success("Donation logged successfully");
      }

      setIsModalOpen(false);
      setEditingRecord(null);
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
      title: "Received by Treasurer",
      dataIndex: "recevied_by_treasurer",
      key: "recevied_by_treasurer",
      render: (status: number) => (
        <Tag color={status === 1 ? "green" : status === 0 ? "orange" : "red"}>
          {status === 1 ? "Yes" : status === 0 ? "No" : "-"}
        </Tag>
      )
    },
    {
      title: "Action",
      key: "action",
      width: 300,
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
          {hasPermission(userPermissions, Permission.DONATION_EDIT) && (
            <Button
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEditDonation(record)}
            >
              Edit
            </Button>
          )}
          <Button
            type="primary"
            size="small"
            icon={<CheckCircleOutlined />}
            onClick={() => handleReceiveDonation(record)}
          >
            Received
          </Button>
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
          alignItems: "center",
          gap: "12px",
          flexWrap: "wrap"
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

      {screens.md ? (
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
      ) : (
        <div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "12px"
            }}
          >
            {donations.map((record: Donation) => (
              <Card key={record.donation_id} size="small">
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
                      {record.doner_name.charAt(0).toUpperCase() +
                        record.doner_name.slice(1).toLowerCase()}
                    </div>
                    <div style={{ color: "#8c8c8c", fontSize: "12px" }}>
                      Donation ID: {record.donation_id}
                    </div>
                  </div>
                  <Tag
                    color={
                      record.donation_status === "Received"
                        ? "green"
                        : record.donation_status === "Pending"
                          ? "orange"
                          : "red"
                    }
                  >
                    {record.donation_status || "-"}
                  </Tag>
                </div>

                <div style={{ marginBottom: "8px" }}>
                  <strong>Amount:</strong>{" "}
                  <span style={{ color: "#52c41a", fontWeight: 600 }}>
                    {new Intl.NumberFormat("en-IN", {
                      style: "currency",
                      currency: "INR"
                    }).format(record.donation_amount)}
                  </span>
                </div>
                <div style={{ marginBottom: "8px" }}>
                  <strong>Date:</strong>{" "}
                  {dayjs(record.donation_date).format("DD MMM YYYY, hh:mm A")}
                </div>
                <div style={{ marginBottom: "8px" }}>
                  <strong>Created By:</strong> {record.created_by_name || "-"}
                </div>
                <div style={{ marginBottom: "12px" }}>
                  <strong>Received by Treasurer:</strong> {}
                  <Tag
                    color={
                      record.recevied_by_treasurer === 1
                        ? "green"
                        : record.recevied_by_treasurer === 0
                          ? "orange"
                          : "red"
                    }
                  >
                    {record.recevied_by_treasurer === 1
                      ? "Yes"
                      : record.recevied_by_treasurer === 0
                        ? "No"
                        : "-"}
                  </Tag>
                </div>

                <Space wrap>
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
                  {hasPermission(userPermissions, Permission.DONATION_EDIT) && (
                    <Button
                      size="small"
                      icon={<EditOutlined />}
                      onClick={() => handleEditDonation(record)}
                    >
                      Edit
                    </Button>
                  )}
                  <Button
                    type="primary"
                    size="small"
                    icon={<CheckCircleOutlined />}
                    onClick={() => handleReceiveDonation(record)}
                  >
                    Received
                  </Button>
                  {hasPermission(
                    userPermissions,
                    Permission.DONATION_DELETE
                  ) && (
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

      <Modal
        title={editingRecord ? "Edit Donation" : "Log New Donation"}
        open={isModalOpen}
        onOk={handleSubmit}
        confirmLoading={isCreating || isUpdating}
        onCancel={() => {
          setIsModalOpen(false);
          setEditingRecord(null);
        }}
        okText={editingRecord ? "Update Donation" : "Log Donation"}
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
              <strong>Payment Method:</strong> {selectedDonation.payment_method}
            </p>
            {selectedDonation.payment_method === "Cheque" && (
              <>
                <p>
                  <strong>Cheque Number:</strong>{" "}
                  {selectedDonation.cheque_number}
                </p>
                <p>
                  <strong>Bank Name:</strong> {selectedDonation.bank_name}
                </p>
              </>
            )}
            <p>
              <strong>Status:</strong> {selectedDonation.donation_status}
            </p>
            <p>
              <strong>Mobile Number:</strong> {selectedDonation.mobile_number}
            </p>
            <p>
              <strong>Address:</strong> {selectedDonation.address}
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
