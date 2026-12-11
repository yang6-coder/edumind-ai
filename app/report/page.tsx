'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, Col, Empty, List, Progress, Row, Space, Tag, Typography } from 'antd';
import { TrendChart } from '../components/TrendChart';
import { DonutChart } from '../components/DonutChart';
import {
  BookOutlined,
  ClockCircleOutlined,
  FireOutlined,
  BulbOutlined,
  StarFilled,
  TrophyOutlined,
} from '@ant-design/icons';
import { AppShell } from '../components/AppShell';
import { StatCard } from '../components/StatCard';
import { useLearningStore } from '../store/useLearningStore';
import { courseCatalog, courseMap } from '@/lib/data/courses';
import { achievements } from '@/lib/data/achievements';
import { defaultStats, formatDate, loadStats } from '@/lib/study-stats';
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

export default function ReportPage() {
  const router = useRouter();
  const { courses, mastered, notes, quizScores, achievements: unlocked } = useLearningStore();
  const [stats, setStats] = useState<UserStats>(defaultStats);

  useEffect(() => {
    setStats(loadStats());
  }, []);

  const totalPoints = courseCatalog.reduce((sum, c) => sum + c.points.length, 0);
  const masteredCount = Object.values(mastered).reduce((sum, list) => sum + list.length, 0);


  const trendData = weekData.map((d) => ({ label: d.day.replace('周', ''), value: d.hours }));

  const donutData = [
    { label: '已掌握', value: masteredCount, color: '#8b7dff' },
    { label: '待学习', value: Math.max(totalPoints - masteredCount, 0), color: '#2a2f52' },
  ];
  const masteredPercent = totalPoints > 0 ? Math.round((masteredCount / totalPoints) * 100) : 0;

  const quizList = Object.entries(quizScores).map(([courseId, score]) => ({
    courseId,
    title: courseMap[courseId]?.title ?? courseId,
    ...score,
  }));

  return (
    <AppShell title="学习报告" subtitle="把努力可视化，才看得见自己的进步" activeKey="/report">
      <Row gutter={[16, 16]}>
        <Col xs={12} md={6}>
          <StatCard label="累计学习" value={`${stats.totalHours.toFixed(1)} 小时`} icon={<ClockCircleOutlined />} color="#6d5efc" />
        </Col>
        <Col xs={12} md={6}>
          <StatCard label="连续打卡" value={`${stats.studyDays} 天`} icon={<FireOutlined />} color="#f97316" />
        </Col>
        <Col xs={12} md={6}>
          <StatCard label="知识点掌握" value={`${masteredCount} / ${totalPoints}`} icon={<BookOutlined />} color="#22c55e" />
        </Col>
        <Col xs={12} md={6}>
          <StatCard label="笔记与积分" value={`${notes.length} 条 · ${stats.points} 分`} icon={<TrophyOutlined />} color="#f59e0b" />
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={14}>
          <Card title="近 7 天学习时长" style={{ borderRadius: 16 }}>
            <TrendChart data={trendData} height={250} />
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card title="知识点掌握分布" style={{ borderRadius: 16 }}>
            <DonutChart data={donutData} centerTitle={`${masteredPercent}%`} centerSub="知识点掌握率" />
          </Card>
        </Col>
      </Row>

      <Card title="各课程进度" style={{ borderRadius: 16, marginTop: 16 }}>
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          {courses.map((c) => {
            const meta = courseMap[c.id];
            return (
              <div key={c.id}>
                <Space style={{ justifyContent: 'space-between', width: '100%' }}>
                  <Space>
                    <Text strong>{meta?.title ?? c.title}</Text>
                    <Tag color={meta?.level === '简单' ? 'green' : meta?.level === '困难' ? 'red' : 'gold'}>
                      {meta?.level ?? '中等'}
                    </Tag>
                  </Space>
                  <Text type="secondary">
                    {(mastered[c.id] ?? []).length}/{meta?.points.length ?? 0} 个知识点
                  </Text>
                </Space>
                <Progress
                  percent={c.progress}
                  size="small"
                  strokeColor={{ from: '#6d5efc', to: '#22d3ee' }}
                  status={c.progress >= 100 ? 'success' : 'active'}
                />
              </div>
            );
          })}
        </Space>
      </Card>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={14}>
          <Card title={`成就墙（${unlocked.length}/${achievements.length}）`} style={{ borderRadius: 16, height: '100%' }}>
            <Row gutter={[12, 12]}>
              {achievements.map((a) => {
                const got = unlocked.includes(a.id);
                return (
                  <Col xs={24} sm={12} key={a.id}>
                    <div className={`ach-card${got ? '' : ' locked'}`}>
                      <div className="ach-icon"><StarFilled /></div>
                      <div>
                        <Text strong style={{ display: 'block' }}>
                          {a.name} {got ? '✅' : ''}
                        </Text>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          {a.desc}
                        </Text>
                      </div>
                    </div>
                  </Col>
                );
              })}
            </Row>
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card title="测验记录" style={{ borderRadius: 16, height: '100%' }}>
            <List
              dataSource={quizList}
              locale={{ emptyText: <Empty description="还没有测验记录" /> }}
              renderItem={(item) => (
                <List.Item
                  actions={[
                    <Text key="score" strong style={{ color: item.correct === item.total ? '#22c55e' : '#f59e0b' }}>
                      {item.correct}/{item.total}
                    </Text>,
                  ]}
                >
                  <List.Item.Meta
                    title={<Text>{item.title}</Text>}
                    description={<Text type="secondary" style={{ fontSize: 12 }}>{formatDate(item.at)}</Text>}
                  />
                </List.Item>
              )}
            />
            <div style={{ marginTop: 12 }}>
              <Space align="start">
                <BulbOutlined style={{ color: '#f59e0b', marginTop: 3 }} />
                <Text type="secondary" style={{ fontSize: 13 }}>
                  建议：优先补齐「待学习」知识点，再回到课程里点「开始测验」检验。
                </Text>
              </Space>
            </div>
          </Card>
        </Col>
      </Row>
    </AppShell>
  );
}
