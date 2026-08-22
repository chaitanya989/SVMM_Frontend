import { Form, Input, Button, message, Spin } from "antd";
import { useLoginMutation } from "@/services/api";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { setCredentials } from "@/features/auth/authSlice";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

export default function Login() {
  const [login, { isLoading }] = useLoginMutation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { token } = useAppSelector((state) => state.auth);
  const [form] = Form.useForm();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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
      <Form
        form={form}
        onFinish={onFinish}
        style={{ maxWidth: 400, margin: "50px auto" }}
        layout="vertical"
      >
        {errorMsg && (
          <div
            style={{
              color: "#ff4d4f",
              marginBottom: 16,
              padding: "8px 12px",
              backgroundColor: "#fff1f0",
              borderRadius: "4px"
            }}
          >
            {errorMsg}
          </div>
        )}

        <Form.Item
          name="mobile_number"
          label="Mobile Number"
          rules={[
            { required: true, message: "Please enter your mobile number" }
          ]}
        >
          <Input placeholder="your mobile number" type="tel" />
        </Form.Item>

        <Form.Item
          name="password"
          label="Password"
          rules={[{ required: true, message: "Please enter your password" }]}
        >
          <Input.Password placeholder="Password" />
        </Form.Item>

        <Button type="primary" htmlType="submit" block loading={isLoading}>
          Login
        </Button>
      </Form>
    </Spin>
  );
}
