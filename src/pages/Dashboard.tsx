import { Card, Row, Col, Statistic, Typography, Select } from "antd";
import {
  UserOutlined,
  DollarOutlined,
  GiftOutlined,
  DollarOutlined as ExpenseOutlined
} from "@ant-design/icons";
import { useAppSelector } from "@/app/hooks";
import {
  useGetActiveUserCountQuery,
  useGetDonationCountQuery,
  useGetExpenseCountQuery
} from "@/services/api";
import { formatCurrencyINR } from "@/util/common.util";
import { useState } from "react";

export default function Dashboard() {
  const { user } = useAppSelector((state) => state.auth);
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const { data: activeUserCount } = useGetActiveUserCountQuery({});
  const { data: donationCount } = useGetDonationCountQuery({
    year: selectedYear
  });
  const { data: expenseCount } = useGetExpenseCountQuery({
    year: selectedYear
  });
  const { Text, Link } = Typography;
  const years = Array.from({ length: 10 }, (_, index) => currentYear - index);

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "16px"
        }}
      >
        <h1 style={{ margin: 0 }}>
          Welcome,{" "}
          {user?.first_name
            ? user.first_name.charAt(0).toUpperCase() + user.first_name.slice(1)
            : ""}
          !
        </h1>

        <Select
          value={selectedYear}
          onChange={(value) => setSelectedYear(value)}
          style={{ width: 140 }}
          placeholder="Select Year"
        >
          {years.map((year) => (
            <Select.Option key={year} value={year}>
              {year}
            </Select.Option>
          ))}
        </Select>
      </div>

      <Card style={{ marginBottom: "24px" }}>
        <Text>
          <strong>Role:</strong> {user?.role_name}
        </Text>
        <Text style={{ paddingLeft: "8px" }}>
          <strong>User ID:</strong> {user?.user_id}
        </Text>
      </Card>

      <h2>Overview</h2>
      {/* Donation statistics */}
      <Row gutter={16}>
        <Col xs={24} sm={12} lg={6} style={{ padding: "8px" }}>
          <Card>
            <Statistic
              title="Total Donations (Incl. Pending)"
              valueStyle={{ color: "#1890ff" }}
              value={formatCurrencyINR(donationCount?.data?.grand_total || 0)}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6} style={{ padding: "8px" }}>
          <Card>
            <Statistic
              title="Total Donations (Received)"
              valueStyle={{ color: "#52c41a" }}
              value={formatCurrencyINR(
                donationCount?.data?.total_received || 0
              )}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6} style={{ padding: "8px" }}>
          <Card>
            <Statistic
              title="Total Donations (Pending)"
              valueStyle={{ color: "#fa8c16" }}
              value={formatCurrencyINR(donationCount?.data?.total_pending || 0)}
            />
          </Card>
        </Col>
      </Row>

      {/* Expense statistics */}
      <Row gutter={16} style={{ marginTop: "24px" }}>
        <Col xs={24} sm={12} lg={6} style={{ padding: "8px" }}>
          <Card>
            <Statistic
              title="Total Expenses (Incl. Pending)"
              valueStyle={{ color: "#1890ff" }}
              value={formatCurrencyINR(expenseCount?.data?.grand_total || 0)}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6} style={{ padding: "8px" }}>
          <Card>
            <Statistic
              title="Total Expenses (Paid)"
              valueStyle={{ color: "#52c41a" }}
              value={formatCurrencyINR(expenseCount?.data?.total_paid || 0)}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6} style={{ padding: "8px" }}>
          <Card>
            <Statistic
              title="Total Expenses (Pending)"
              valueStyle={{ color: "#fa8c16" }}
              value={formatCurrencyINR(expenseCount?.data?.total_pending || 0)}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
