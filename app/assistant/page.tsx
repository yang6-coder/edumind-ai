'use client';

import { useEffect, useRef, useState } from 'react';
import { Avatar, Button, Card, Input, Space, Typography, message } from 'antd';
import { RobotOutlined, SendOutlined, UserOutlined, ThunderboltOutlined } from '@ant-design/icons';
import { AppShell } from '../components/AppShell';
import { MarkdownMessage } from '../components/AIChat/MarkdownMessage';

const { Text, Title } = Typography;

interface Message {
  role: 'me' | 'ai';
  content: string;
}

const suggestions = ['什么是导数？', '如何求极限？', '积分公式有哪些？', '梯度下降怎么理解？'];

export default function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, loading]);

  const ask = async (text?: string) => {
    const q = (text ?? question).trim();
    if (!q) {
      message.warning('先输入你的问题吧');
      return;
    }
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (!token) {
      message.error('请先登录');
      return;
    }

    setMessages((prev) => [...prev, { role: 'me', content: q }]);
    setQuestion('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ question: q }),
      });
      const data = await res.json();
      if (data.success) {
        setMessages((prev) => [...prev, { role: 'ai', content: data.data.answer }]);
      } else {
        setMessages((prev) => [...prev, { role: 'ai', content: data.message ?? '抱歉，我暂时回答不了。' }]);
      }
    } catch {
      setMessages((prev) => [...prev, { role: 'ai', content: '网络开小差了，请稍后再试。' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell title="AI 助教 · 小思" subtitle="基于通义千问，随时解答课程疑问" activeKey="/assistant">
      <Card style={{ borderRadius: 18, marginBottom: 16 }} className="fade-in">
        <Space align="center" size="middle">
          <div
            className="brand-mark"
            style={{ animation: 'pulseGlow 2.8s ease-in-out infinite' }}
          >
            <RobotOutlined />
          </div>
          <div>
            <Title level={5} style={{ margin: 0 }}>
              你好，我是小思 👋
            </Title>
            <Text type="secondary">问我微积分、线代、概率统计或机器学习的问题都可以</Text>
          </div>
        </Space>
      </Card>

      <Card style={{ borderRadius: 18 }}>
        <div style={{ minHeight: 280, maxHeight: 460, overflowY: 'auto', paddingRight: 6 }}>
          {messages.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text-3)' }}>
              <ThunderboltOutlined style={{ fontSize: 34, color: 'var(--primary)' }} />
              <p style={{ marginTop: 14 }}>还没有对话，点下面的常见问题试试，或者直接提问</p>
            </div>
          ) : (
            messages.map((m, i) => (
              <div
                key={`${m.role}-${i}`}
                style={{
                  display: 'flex',
                  justifyContent: m.role === 'me' ? 'flex-end' : 'flex-start',
                  marginBottom: 14,
                }}
              >
                {m.role === 'ai' ? (
                  <Avatar size={32} icon={<RobotOutlined />} style={{ marginRight: 10, flex: '0 0 auto', background: 'linear-gradient(135deg,#8b7dff,#22d3ee)', color: '#070a15' }} />
                ) : null}
                <div
                  className={`bubble${m.role === 'me' ? ' me' : ''}`}
                  style={{ maxWidth: '78%', whiteSpace: m.role === 'me' ? 'pre-wrap' : undefined }}
                >
                  {m.role === 'ai' ? <MarkdownMessage content={m.content} /> : m.content}
                </div>
                {m.role === 'me' ? (
                  <Avatar size={32} icon={<UserOutlined />} style={{ marginLeft: 10, flex: '0 0 auto' }} />
                ) : null}
              </div>
            ))
          )}
          {loading ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-3)' }}>
              <Avatar size={32} icon={<RobotOutlined />} style={{ background: 'linear-gradient(135deg,#8b7dff,#22d3ee)', color: '#070a15' }} />
              小思正在思考…
            </div>
          ) : null}
          <div ref={bottomRef} />
        </div>

        <div style={{ marginTop: 16 }}>
          <Space.Compact style={{ width: '100%' }}>
            <Input
              size="large"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onPressEnter={() => ask()}
              placeholder="输入你的问题，回车发送…"
            />
            <Button
              type="primary"
              size="large"
              icon={<SendOutlined />}
              loading={loading}
              onClick={() => ask()}
              style={{ minWidth: 104 }}
            >
              发送
            </Button>
          </Space.Compact>

          <div className="chip-row" style={{ marginTop: 12 }}>
            {suggestions.map((s) => (
              <button key={s} type="button" className="chip" onClick={() => ask(s)}>
                {s}
              </button>
            ))}
          </div>
        </div>
      </Card>
    </AppShell>
  );
}
