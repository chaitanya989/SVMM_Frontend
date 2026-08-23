import { Form, Input, Button, message, Spin, Grid, Typography } from "antd";
import { useLoginMutation } from "@/services/api";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { setCredentials } from "@/features/auth/authSlice";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import loginLeftImage from "@/assets/login-left-1.png";

export default function Login() {
  const [login, { isLoading }] = useLoginMutation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { token } = useAppSelector((state) => state.auth);
  const [form] = Form.useForm();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const screens = Grid.useBreakpoint();
  const isMobile = screens.xs && !screens.sm;
  const { Title, Text } = Typography;

  // Redirect to dashboard if already authenticated
  useEffect(() => {
    if (token) {
      navigate("/dashboard", { replace: true });
    }
  }, [token, navigate]);

  const onFinish = async (values: any) => {
    try {
      setErrorMsg(null);
      const res = await login(values).unwrap();

      // Extract user and token from API response
      // API response structure: { success, message, code, data: { user, token }, timestamp }
      if (res.data && res.data.user && res.data.token) {
        dispatch(
          setCredentials({
            user: res.data.user,
            token: res.data.token
          })
        );
        message.success("Login successful");
        navigate("/dashboard");
      } else {
        setErrorMsg("Invalid response from server");
      }
    } catch (error: any) {
      // Error response structure: { success, message, code, errors, timestamp }
      const errorMessage = error?.data?.message || "Login failed";
      const errorCode = error?.data?.code;

      setErrorMsg(errorMessage);
      message.error(
        `${errorMessage}${errorCode ? ` (Error Code: ${errorCode})` : ""}`
      );
      form.resetFields(["password"]);
    }
  };

  return (
    <Spin spinning={isLoading}>
      <div
        style={{
          minHeight: "100vh",
          background:
            "linear-gradient(135deg, #f5f3ff 0%, #ffffff 45%, #f8fafc 100%)",
          padding: screens.md ? "0" : "0",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundSize: "100% 100%"
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: "1400px",
            background: "#ffffff",
            borderRadius: "28px",
            overflow: "hidden",
            boxShadow: "0 20px 60px rgba(31, 41, 55, 0.12)",
            display: "grid",
            gridTemplateColumns: screens.lg ? "1fr 1.2fr" : "1fr",
            minHeight: screens.lg ? "520px" : "auto"
          }}
        >
          {(screens.lg || screens.sm || screens.xs) && (
            <div
              style={{
                position: "relative",
                minHeight: isMobile ? "500px" : "520px",
                backgroundImage: `linear-gradient(rgba(241, 101, 240, 0.28), rgb(255 142 88 / 28%)), url(${loginLeftImage})`,
                backgroundSize: isMobile ? "100% 100%" : "75% 110%",
                backgroundPosition: "center",
                padding: isMobile ? "15px" : "40px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-start"
              }}
            >
              <div
                style={{
                  color: "#ffffff",
                  maxWidth: "100%",
                  textAlign: "center"
                }}
              >
                <div
                  style={{
                    fontSize: isMobile ? "30px" : "40px",
                    lineHeight: isMobile ? 0.8 : 0.5,
                    fontWeight: 700,
                    marginBottom: "18px",
                    color: "#821717",
                    marginTop: isMobile ? "20px" : "0"
                  }}
                >
                  श्री विनायक मित्र मंडळ, ट्रस्ट
                </div>
                <div
                  style={{
                    fontSize: "10px",
                    opacity: 0.9,
                    marginTop: "6px",
                    color: "#bd2d2d"
                  }}
                >
                  २१९, नारायण पेठ, न. चि. केळकर रोड, पुणे ४११०३०
                </div>
              </div>
            </div>
          )}

          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "center",
              padding: screens.xl
                ? "64px 96px"
                : screens.md
                  ? "56px 48px"
                  : "32px 20px"
            }}
          >
            <div
              style={{
                width: "100%",
                maxWidth: "460px"
              }}
            >
              <div style={{ textAlign: "center", marginBottom: "32px" }}>
                {/* <Title
                  level={1}
                  style={{
                    marginBottom: "10px",
                    fontSize: screens.md ? "44px" : "32px",
                    lineHeight: 1.15,
                    fontWeight: 700,
                    color: "#111827"
                  }}
                >
                  श्री विनायक मित्र मंडळ, ट्रस्ट
                </Title> */}
                <Text
                  style={{
                    fontSize: screens.md ? "18px" : "15px",
                    color: "#6b7280",
                    lineHeight: 1.7,
                    display: "block"
                  }}
                >
                  Sign in to continue to dashboard.
                </Text>
              </div>

              <Form
                form={form}
                onFinish={onFinish}
                layout="vertical"
                style={{ width: "100%" }}
              >
                {errorMsg && (
                  <div
                    style={{
                      color: "#ff4d4f",
                      marginBottom: 16,
                      padding: "12px 14px",
                      backgroundColor: "#fff1f0",
                      border: "1px solid #ffccc7",
                      borderRadius: "12px"
                    }}
                  >
                    {errorMsg}
                  </div>
                )}

                <Form.Item
                  name="mobile_number"
                  label={
                    <span
                      style={{
                        fontWeight: 600,
                        color: "#374151",
                        fontSize: "14px"
                      }}
                    >
                      Mobile Number
                    </span>
                  }
                  rules={[
                    {
                      required: true,
                      message: "Please enter your mobile number"
                    }
                  ]}
                  style={{ marginBottom: "18px" }}
                >
                  <Input
                    placeholder="Enter your mobile number"
                    type="tel"
                    size="large"
                    style={{
                      height: "52px",
                      borderRadius: "14px",
                      paddingLeft: "14px"
                    }}
                  />
                </Form.Item>

                <Form.Item
                  name="password"
                  label={
                    <span
                      style={{
                        fontWeight: 600,
                        color: "#374151",
                        fontSize: "14px"
                      }}
                    >
                      Password
                    </span>
                  }
                  rules={[
                    { required: true, message: "Please enter your password" }
                  ]}
                  style={{ marginBottom: "24px" }}
                >
                  <Input.Password
                    placeholder="Password"
                    size="large"
                    style={{
                      height: "52px",
                      borderRadius: "14px",
                      paddingLeft: "14px"
                    }}
                  />
                </Form.Item>

                <Button
                  type="primary"
                  htmlType="submit"
                  block
                  loading={isLoading}
                  size="large"
                  style={{
                    height: "54px",
                    borderRadius: "999px",
                    fontWeight: 700,
                    fontSize: "16px",
                    border: "none",
                    background:
                      "linear-gradient(90deg,rgba(241, 101, 240, 1) 0%, rgba(255, 142, 88, 1) 88%)",
                    boxShadow: "0 10px 24px rgba(119, 54, 67, 0.28)"
                  }}
                >
                  Login
                </Button>
              </Form>
            </div>
          </div>
        </div>
      </div>
    </Spin>
  );
}
