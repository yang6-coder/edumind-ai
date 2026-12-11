'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Avatar, Button, Tooltip } from 'antd';
import {
  AppstoreOutlined,
  BookOutlined,
  BulbFilled,
  BulbOutlined,
  LogoutOutlined,
  LineChartOutlined,
  RobotOutlined,
  ShareAltOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useLearningStore } from '../store/useLearningStore';
import { formatDuration } from '@/lib/study-stats';
import { useThemeMode } from './Providers';

const navItems = [
  { key: '/dashboard', label: '学习中心', icon: <BookOutlined /> },
  { key: '/courses', label: '课程库', icon: <AppstoreOutlined /> },
  { key: '/assistant', label: 'AI 助手', icon: <RobotOutlined /> },
  { key: '/graph', label: '知识图谱', icon: <ShareAltOutlined /> },
  { key: '/report', label: '学习报告', icon: <LineChartOutlined /> },
];

interface AppShellProps {
  title: string;
  subtitle?: string;
  activeKey: string;
  extra?: React.ReactNode;
  floating?: React.ReactNode;
  children: React.ReactNode;
}

export function AppShell({ title, subtitle, activeKey, extra, floating, children }: AppShellProps) {
  const router = useRouter();
  const { mode, toggle } = useThemeMode();
  const totalStudyTime = useLearningStore((s) => s.totalStudyTime);
  const [user, setUser] = useState<{ nickname?: string; phone?: string } | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (!token) {
      router.replace('/login');
      return;
    }
    const raw = localStorage.getItem('user');
    if (raw) {
      try {
        setUser(JSON.parse(raw));
      } catch {
        /* ignore */
      }
    }
    setReady(true);
  }, [router]);

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.replace('/login');
  };

  // 累计学时：来自 store 的真实累计，只增不减
  const goalHours = 20;
  const doneHours = totalStudyTime / 60;
  const percent = Math.min(100, Math.round((doneHours / goalHours) * 100));
  const hours = doneHours.toFixed(1);

  if (!ready) {
    return <div style={{ minHeight: '100vh', background: 'var(--bg)' }} />;
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">智</div>
          <div className="brand-text">
            <strong>智教云平台</strong>
            <span>EDUMIND AI</span>
          </div>
        </div>

        <nav className="nav">
          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`nav-item${activeKey === item.key ? ' active' : ''}`}
              onClick={() => router.push(item.key)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="goal-card">
            <div className="goal-title">
              <span>累计学时</span>
              <span>{percent}%</span>
            </div>
            <div className="goal-value">{formatDuration(totalStudyTime)} / 20 小时</div>
            <div className="goal-bar">
              <span style={{ width: `${percent}%` }} />
            </div>
          </div>
          <div className="sidebar-user">
            <Avatar size={28} icon={<UserOutlined />} />
            <span>{user?.nickname ?? '同学'} · 已登录</span>
          </div>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div>
            <h1 className="topbar-title">{title}</h1>
            {subtitle ? <p className="topbar-sub">{subtitle}</p> : null}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {extra}
            <Tooltip title={mode === 'dark' ? '切换到浅色模式' : '切换到深色模式'}>
              <Button
                type="text"
                shape="circle"
                aria-label="切换主题"
                icon={mode === 'dark' ? <BulbFilled /> : <BulbOutlined />}
                onClick={toggle}
              />
            </Tooltip>
            <Button type="text" icon={<LogoutOutlined />} onClick={logout} danger>
              退出
            </Button>
          </div>
        </header>
        <div className="page">{children}</div>
        {floating}
      </div>
    </div>
  );
}
