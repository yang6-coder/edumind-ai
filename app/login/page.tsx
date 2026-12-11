'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Form, Input, Typography, message } from 'antd';
import {
  CheckCircleFilled,
  LockOutlined,
  MobileOutlined,
  RocketOutlined,
  ThunderboltFilled,
} from '@ant-design/icons';

const { Title, Text } = Typography;

const features = ['AI 助教随时答疑', '知识点掌握度追踪', '随堂测验即时解析', '成就体系激励坚持'];

export default function LoginPage() {
  const [countdown, setCountdown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const router = useRouter();

  const sendCode = async () => {
    try {
      const phone = form.getFieldValue('phone');
      if (!phone || !/^1[3-9]\d{9}$/.test(phone)) {
        message.error('请输入正确的手机号');
        return;
      }

      setLoading(true);
      const res = await fetch('/api/sms/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();

      if (data.success) {
        message.success('验证码发送成功');
        setCountdown(60);
        const timer = setInterval(() => {
          setCountdown((prev) => {
            if (prev <= 1) {
              clearInterval(timer);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
        if (data.debug?.code) {
          message.info(`验证码：${data.debug.code}`);
        }
      } else {
        message.error(data.message);
      }
    } catch {
      message.error('发送失败');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (values: { phone: string; code: string }) => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: values.phone, code: values.code }),
      });
      const data = await res.json();

      if (data.success) {
        localStorage.setItem('token', data.data.token);
        localStorage.setItem('user', JSON.stringify(data.data.user));
        message.success('登录成功，欢迎回来！');
        router.push('/dashboard');
      } else {
        message.error(data.message);
      }
    } catch {
      message.error('登录失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-wrap">
      <div className="login-grid">
        <section className="login-brand">
          <div className="login-logo">
            <div className="brand-mark" style={{ width: 46, height: 46, fontSize: 20 }}>
              智
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 700, letterSpacing: 0.6 }}>智教云平台</div>
              <div style={{ fontSize: 11, letterSpacing: 3, color: 'var(--text-3)' }}>EDUMIND AI</div>
            </div>
          </div>

          <h1 className="login-title">
            让每一次学习
            <br />
            都<span className="gradient-text">看得见进步</span>
          </h1>

          <p className="login-desc">
            AI 助教、知识点掌握度、随堂测验与成就体系，构成一个完整的智能学习闭环。
          </p>

          <ul className="login-features">
            {features.map((f) => (
              <li key={f}>
                <CheckCircleFilled style={{ color: 'var(--primary-2)' }} />
                <span>{f}</span>
              </li>
            ))}
          </ul>

          <div className="login-stats">
            <div>
              <strong>5</strong>
              <span>门精品课程</span>
            </div>
            <div>
              <strong>20+</strong>
              <span>核心知识点</span>
            </div>
            <div>
              <strong>8</strong>
              <span>可解锁成就</span>
            </div>
          </div>
        </section>

        <section className="login-panel">
          <div className="login-card">
            <div style={{ marginBottom: 22 }}>
              <Title level={3} style={{ margin: 0 }}>
                登录 / 注册
              </Title>
              <Text type="secondary">手机号 + 验证码，一步进入学习空间</Text>
            </div>

            <Form form={form} layout="vertical" onFinish={handleLogin} requiredMark={false}>
              <Form.Item
                name="phone"
                label="手机号"
                rules={[
                  { required: true, message: '请输入手机号' },
                  { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确' },
                ]}
              >
                <Input prefix={<MobileOutlined />} placeholder="请输入 11 位手机号" size="large" />
              </Form.Item>

              <Form.Item name="code" label="验证码" rules={[{ required: true, message: '请输入验证码' }]}>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Input prefix={<LockOutlined />} placeholder="6 位验证码" size="large" maxLength={6} style={{ flex: 1 }} />
                  <Button onClick={sendCode} disabled={countdown > 0} size="large" style={{ minWidth: 108 }}>
                    {countdown > 0 ? `${countdown}s` : '获取验证码'}
                  </Button>
                </div>
              </Form.Item>

              <Form.Item style={{ marginBottom: 12 }}>
                <Button
                  type="primary"
                  htmlType="submit"
                  size="large"
                  loading={loading}
                  block
                  icon={<RocketOutlined />}
                  style={{ height: 48, fontSize: 15 }}
                >
                  进入学习空间
                </Button>
              </Form.Item>
            </Form>

            <div className="login-hint">
              <ThunderboltFilled style={{ color: 'var(--warning)' }} />
              <span>演示环境：验证码不会真正下发，点击获取后会直接提示</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
