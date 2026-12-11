'use client';

import { useParams, useRouter } from 'next/navigation';
import {
  Layout, Card, Button, Typography, Progress, Tag, Space, Divider, Empty, message,
} from 'antd';
import {
  ArrowLeftOutlined, ClockCircleOutlined, BulbOutlined, CheckCircleOutlined, BookOutlined,
} from '@ant-design/icons';
import { useLearningStore } from '../../store/useLearningStore';
import { courseDetails } from '../course-data';

const { Header, Content } = Layout;
const { Title, Text, Paragraph } = Typography;

// 难度标签（与学习中心列表保持一致）
const levelMap: Record<string, string> = {
  '1': '中等',
  '2': '简单',
  '3': '困难',
};

export default function CourseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const rawId = params?.id;
  const id = Array.isArray(rawId) ? rawId[0] : rawId ?? '';
  const { courses, updateProgress, addStudyTime } = useLearningStore();

  const course = courses.find((c) => c.id === id);
  const detail = id ? courseDetails[id] : undefined;

  const goBack = () => router.push('/dashboard');

  // 同步更新本地统计（学习天数 / 积分 / 学时 / 最近学习），与学习中心共用同一份 localStorage
  const recordSession = (title: string) => {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem('user_stats');
      if (raw) {
        const s = JSON.parse(raw);
        localStorage.setItem(
          'user_stats',
          JSON.stringify({
            ...s,
            studyDays: (s.studyDays ?? 0) + 1,
            points: (s.points ?? 0) + 10,
            totalHours: Number(((s.totalHours ?? 0) + 0.5).toFixed(1)),
          })
        );
      }
      const now = new Date();
      const stamp = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      const rawActs = localStorage.getItem('recent_activities');
      const acts: string[] = rawActs ? JSON.parse(rawActs) : [];
      localStorage.setItem(
        'recent_activities',
        JSON.stringify([`学习了《${title}》 - ${stamp}`, ...acts].slice(0, 10))
      );
    } catch {
      // 本地存储不可用时忽略，不影响学习
    }
  };

  const finishSection = () => {
    if (!course) return;
    const nextProgress = Math.min(100, course.progress + 10);
    updateProgress(course.id, nextProgress);
    addStudyTime(30);
    recordSession(course.title);
    message.success(
      nextProgress >= 100
        ? `恭喜！《${course.title}》已全部学完`
        : `已完成本节学习，《${course.title}》进度更新为 ${nextProgress}%`
    );
    router.push('/dashboard');
  };

  if (!course || !detail) {
    return (
      <Layout style={{ minHeight: '100vh', background: '#f5f6fa' }}>
        <Content style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Card style={{ borderRadius: 12, textAlign: 'center', padding: 24 }}>
            <Empty description="没有找到这个课程" />
            <Button type="primary" icon={<ArrowLeftOutlined />} onClick={goBack} style={{ marginTop: 16 }}>
              返回学习中心
            </Button>
          </Card>
        </Content>
      </Layout>
    );
  }

  const level = levelMap[course.id] ?? '中等';
  const hours = `${Math.round((course.duration / 60) * 10) / 10}h`;

  return (
    <Layout style={{ minHeight: '100vh', background: '#f5f6fa' }}>
      {/* 顶部：返回 + 课程信息 */}
      <Header
        style={{
          background: '#fff',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
          height: 64,
          lineHeight: '64px',
        }}
      >
        <Space size="middle">
          <Button type="text" icon={<ArrowLeftOutlined />} onClick={goBack}>
            返回学习中心
          </Button>
          <Divider type="vertical" />
          <Space>
            <BookOutlined style={{ color: '#7c3aed' }} />
            <Title level={4} style={{ margin: 0 }}>
              {course.title}
            </Title>
          </Space>
          <Tag color="purple">{level}</Tag>
          <Tag icon={<ClockCircleOutlined />} color="blue">
            {hours}
          </Tag>
        </Space>
        <Space>
          <Text type="secondary">当前进度</Text>
          <Progress
            percent={course.progress}
            size="small"
            style={{ width: 160, marginBottom: 0 }}
            strokeColor={course.progress >= 100 ? '#52c41a' : undefined}
          />
        </Space>
      </Header>

      <Content style={{ padding: '24px 16px 96px' }}>
        <div style={{ maxWidth: 960, margin: '0 auto' }}>
          {/* 课程简介 */}
          <Card
            style={{ borderRadius: 12, marginBottom: 20 }}
            title={
              <Space>
                <BookOutlined style={{ color: '#7c3aed' }} />
                <span>课程简介</span>
              </Space>
            }
          >
            <Paragraph style={{ fontSize: 15, lineHeight: 1.9, marginBottom: 16 }}>{detail.intro}</Paragraph>
            <Text strong>学完你将掌握：</Text>
            <ul style={{ marginTop: 8, marginBottom: 0, paddingLeft: 22, lineHeight: 2 }}>
              {detail.objectives.map((o) => (
                <li key={o}>
                  <Text>{o}</Text>
                </li>
              ))}
            </ul>
          </Card>

          {/* 知识点列表 */}
          <Title level={4} style={{ margin: '0 0 12px 4px' }}>
            核心知识点（{detail.points.length} 个）
          </Title>

          {detail.points.map((p, index) => (
            <Card
              key={p.title}
              style={{ borderRadius: 12, marginBottom: 16 }}
              title={
                <Space>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 24,
                      height: 24,
                      borderRadius: 12,
                      background: '#f0eaff',
                      color: '#7c3aed',
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  >
                    {index + 1}
                  </span>
                  <span>{p.title.replace(/^\d+\.\s*/, '')}</span>
                </Space>
              }
            >
              <Paragraph style={{ fontSize: 14, lineHeight: 1.9, marginBottom: p.formula ? 12 : 8 }}>
                {p.summary}
              </Paragraph>

              {p.formula && (
                <div
                  style={{
                    background: '#fafafa',
                    border: '1px solid #f0f0f0',
                    borderRadius: 8,
                    padding: '10px 14px',
                    marginBottom: 12,
                    fontFamily: 'Menlo, Consolas, monospace',
                    fontSize: 13,
                    color: '#444',
                    overflowX: 'auto',
                  }}
                >
                  {p.formula}
                </div>
              )}

              {p.tips && (
                <Space align="start" size={6}>
                  <BulbOutlined style={{ color: '#faad14', marginTop: 4 }} />
                  <Text type="secondary" style={{ fontSize: 13 }}>
                    {p.tips}
                  </Text>
                </Space>
              )}
            </Card>
          ))}
        </div>
      </Content>

      {/* 底部操作栏 */}
      <div
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          background: '#fff',
          borderTop: '1px solid #f0f0f0',
          padding: '12px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 -2px 8px rgba(0,0,0,0.04)',
        }}
      >
        <Text type="secondary">
          本节已学习 {course.progress}%（每次完成 +10%，累计 {Math.round(course.duration / 60)} 小时课程）
        </Text>
        <Space>
          <Button icon={<ArrowLeftOutlined />} onClick={goBack}>
            返回
          </Button>
          <Button
            type="primary"
            icon={<CheckCircleOutlined />}
            onClick={finishSection}
            disabled={course.progress >= 100}
          >
            {course.progress >= 100 ? '本节已完成' : '完成本节学习（+10%）'}
          </Button>
        </Space>
      </div>
    </Layout>
  );
}
