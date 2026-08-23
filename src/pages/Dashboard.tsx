import { Card, Row, Col, Statistic, Typography } from "antd";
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

export default function Dashboard() {
  const { user } = useAppSelector((state) => state.auth);
  const { data: activeUserCount } = useGetActiveUserCountQuery({});
  const { data: donationCount } = useGetDonationCountQuery({
    year: new Date().getFullYear()
  });
  const { data: expenseCount } = useGetExpenseCountQuery({
    year: new Date().getFullYear()
  });

  console.log(expenseCount, "expenseCount");
  const { Text, Link } = Typography;

  return (
    <div>
      <h1>
        Welcome,{" "}
        {user?.first_name
          ? user.first_name.charAt(0).toUpperCase() + user.first_name.slice(1)
          : ""}
        !
      </h1>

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
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Donations (Incl. Pending)"
              valueStyle={{ color: "#1890ff" }}
              value={formatCurrencyINR(donationCount?.data?.grand_total || 0)}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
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
        <Col xs={24} sm={12} lg={6}>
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
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Expenses (Incl. Pending)"
              valueStyle={{ color: "#1890ff" }}
              value={formatCurrencyINR(expenseCount?.data?.grand_total || 0)}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Expenses (Paid)"
              valueStyle={{ color: "#52c41a" }}
              value={formatCurrencyINR(expenseCount?.data?.total_paid || 0)}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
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
