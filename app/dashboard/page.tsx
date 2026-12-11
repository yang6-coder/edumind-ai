'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Card, Col, Empty, List, Progress, Row, Space, Tag, Typography } from 'antd';
import { TrendChart } from '../components/TrendChart';
import {
  ArrowRightOutlined,
  BookOutlined,
  ClockCircleOutlined,
  FireOutlined,
  ReadOutlined,
  RiseOutlined,
  RobotOutlined,
  TrophyOutlined,
} from '@ant-design/icons';
import { AppShell } from '../components/AppShell';
import { StatCard } from '../components/StatCard';
import { useLearningStore } from '../store/useLearningStore';
import { courseMap } from '@/lib/data/courses';
import { defaultStats, loadActivities, loadStats } from '@/lib/study-stats';
import type { UserStats } from '@/lib/types';

const { Title, Text } = Typography;

const weekData = [
  { day: '周一', hours: 1.5 },
  { day: '周二', hours: 2.2 },
  { day: '周三', hours: 1.1 },
  { day: '周四', hours: 3.4 },
  { day: '周五', hours: 2.6 },
  { day: '周六', hours: 4.2 },
  { day: '周日', hours: 2.8 },
];

export default function DashboardPage() {
  const router = useRouter();
  const { courses, mastered } = useLearningStore();
  const [stats, setStats] = useState<UserStats>(defaultStats);
  const [activities, setActivities] = useState<string[]>([]);
  const [nickname, setNickname] = useState('同学');

  useEffect(() => {
    setStats(loadStats());
    setActivities(loadActivities());
    try {
      const raw = localStorage.getItem('user');
      if (raw) setNickname(JSON.parse(raw).nickname ?? '同学');
    } catch {
      /* ignore */
    }
  }, []);

  const masteredCount = Object.values(mastered).reduce((sum, list) => sum + list.length, 0);
  const current = courses.find((c) => c.progress < 100) ?? courses[0];
  const currentMeta = current ? courseMap[current.id] : undefined;
  const recommendations = courses
    .filter((c) => c.id !== current?.id)
    .slice(0, 3)
    .map((c) => ({ course: c, meta: courseMap[c.id] }));

  const trendData = weekData.map((d) => ({ label: d.day.replace('周', ''), value: d.hours }));

  return (
    <AppShell
      title="学习中心"
      subtitle="今天也保持一点进步，累积起来就是复利"
      activeKey="/dashboard"
    >
      <div className="hero fade-in">
        <h1>欢迎回来，{nickname} 👋</h1>
        <p>
          已连续学习 {stats.studyDays} 天，累计 {stats.totalHours.toFixed(1)} 小时。今天的推荐是《
          {currentMeta?.title ?? '导数的应用'}》。
        </p>
        <div className="hero-actions">
          <Button
            size="large"
            style={{ background: '#fff', color: '#5b4bf0', border: 'none', fontWeight: 600 }}
            icon={<ReadOutlined />}
            onClick={() => current && router.push(`/course/${current.id}`)}
          >
            {current && current.progress > 0 ? '继续学习' : '开始学习'}
          </Button>
          <Button
            size="large"
            ghost
            style={{ borderColor: 'rgba(255,255,255,.7)', color: '#fff' }}
            icon={<BookOutlined />}
            onClick={() => router.push('/courses')}
          >
            浏览课程库
          </Button>
          <Button
            size="large"
            ghost
            style={{ borderColor: 'rgba(255,255,255,.7)', color: '#fff' }}
            icon={<RobotOutlined />}
            onClick={() => router.push('/assistant')}
          >
            问问 AI 助教
          </Button>
        </div>
      </div>

      <Row gutter={[16, 16]} style={{ marginTop: 20 }}>
        <Col xs={12} md={6}>
          <StatCard
            label="累计学习"
            value={`${stats.totalHours.toFixed(1)} 小时`}
            icon={<ClockCircleOutlined />}
            color="#6d5efc"
            hint="本周目标 10 小时"
          />
        </Col>
        <Col xs={12} md={6}>
          <StatCard
            label="连续打卡"
            value={`${stats.studyDays} 天`}
            icon={<FireOutlined />}
            color="#f97316"
            hint="坚持就是胜利"
          />
        </Col>
        <Col xs={12} md={6}>
          <StatCard
            label="已掌握知识点"
            value={`${masteredCount} 个`}
            icon={<RiseOutlined />}
            color="#22c55e"
            hint="来自 5 门课程"
          />
        </Col>
        <Col xs={12} md={6}>
          <StatCard
            label="获得积分"
            value={`${stats.points} 分`}
            icon={<TrophyOutlined />}
            color="#f59e0b"
            hint="每次学习 +10 分"
          />
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={14}>
          <Card
            title="继续学习"
            style={{ borderRadius: 16, height: '100%' }}
            extra={
              <Button type="link" onClick={() => router.push('/courses')}>
                全部课程 <ArrowRightOutlined />
              </Button>
            }
          >
            {current && currentMeta ? (
              <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                <Space align="start" size="middle">
                  <div className="brand-mark" style={{ background: 'linear-gradient(135deg,#6d5efc,#22d3ee)' }}>
                    {currentMeta.title.slice(0, 1)}
                  </div>
                  <div>
                    <Title level={5} style={{ margin: 0 }}>
                      {currentMeta.title}
                    </Title>
                    <Text type="secondary">{currentMeta.slogan}</Text>
                  </div>
                </Space>
                <Progress
                  percent={current.progress}
                  strokeColor={{ from: '#6d5efc', to: '#22d3ee' }}
                  status={current.progress >= 100 ? 'success' : 'active'}
                />
                <Space wrap>
                  <Tag color="purple">{currentMeta.level}</Tag>
                  {currentMeta.tags.map((t) => (
                    <Tag key={t}>{t}</Tag>
                  ))}
                  <Text type="secondary">
                    预计 {Math.round(currentMeta.duration / 60)} 小时 · 已掌握{' '}
                    {(mastered[current.id] ?? []).length}/{currentMeta.points.length} 个知识点
                  </Text>
                </Space>
                <Button
                  type="primary"
                  size="large"
                  onClick={() => router.push(`/course/${current.id}`)}
                  icon={<ReadOutlined />}
                >
                  {current.progress > 0 ? '继续学习' : '开始学习'}
                </Button>
              </Space>
            ) : (
              <Empty description="还没有课程" />
            )}
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card title="近 7 天学习时长" style={{ borderRadius: 16, height: '100%' }}>
            <TrendChart data={trendData} height={230} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={14}>
          <Card title="为你推荐" style={{ borderRadius: 16, height: '100%' }}>
            <List
              dataSource={recommendations}
              locale={{ emptyText: '暂无推荐' }}
              renderItem={({ course, meta }) => (
                <List.Item
                  actions={[
                    <Button key="go" type="link" onClick={() => router.push(`/course/${course.id}`)}>
                      去学习
                    </Button>,
                  ]}
                >
                  <List.Item.Meta
                    avatar={
                      <div
                        className="brand-mark"
                        style={{ width: 40, height: 40, fontSize: 16, background: 'linear-gradient(135deg,#7c5cf6,#22d3ee)' }}
                      >
                        {(meta?.title ?? course.title).slice(0, 1)}
                      </div>
                    }
                    title={
                      <Space>
                        <Text strong>{meta?.title ?? course.title}</Text>
                        <Tag color={meta?.level === '简单' ? 'green' : meta?.level === '困难' ? 'red' : 'gold'}>
                          {meta?.level ?? '中等'}
                        </Tag>
                      </Space>
                    }
                    description={meta?.desc ?? ''}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card title="最近学习" style={{ borderRadius: 16, height: '100%' }}>
            <List
              size="small"
              dataSource={activities.slice(0, 5)}
              locale={{ emptyText: '还没有记录，去课程里学一节吧' }}
              renderItem={(item) => (
                <List.Item>
                  <Space>
                    <ClockCircleOutlined style={{ color: 'var(--text-3)' }} />
                    <Text>{item}</Text>
                  </Space>
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </AppShell>
  );
}
