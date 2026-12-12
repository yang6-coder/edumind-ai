'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button, Card, Col, Divider, Empty, Progress, Row, Space, Tag, Typography, message } from 'antd';
import {
  ArrowLeftOutlined,
  BulbOutlined,
  CheckCircleFilled,
  CheckCircleOutlined,
  FileTextOutlined,
  LeftOutlined,
  PlayCircleOutlined,
  ReadOutlined,
  RightOutlined,
  TrophyOutlined,
  UnorderedListOutlined,
} from '@ant-design/icons';
import { AppShell } from '../../components/AppShell';
import { useLearningStore } from '../../store/useLearningStore';
import { courseMap } from '@/lib/data/courses';
import { achievementMap } from '@/lib/data/achievements';
import { pushActivity, recordStudy, timeStamp } from '@/lib/study-stats';
import { useGoBack } from '@/lib/use-back';

const { Title, Text, Paragraph } = Typography;

/**
 * 学习内容模块：左侧知识点目录，右侧逐节阅读，可标记掌握、计时学习
 */
export default function LearnPage() {
  const params = useParams();
  const router = useRouter();
  const goBack = useGoBack('/dashboard');

  const rawId = params?.id;
  const id = Array.isArray(rawId) ? rawId[0] : (rawId ?? '');

  const { courses, mastered, notes, toggleMastered, recordSession, unlockAchievement } = useLearningStore();
  const meta = courseMap[id];
  const course = courses.find((c) => c.id === id);
  const masteredIds = mastered[id] ?? [];
  const noteCount = notes.filter((n) => n.courseId === id).length;

  const [index, setIndex] = useState(0);
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [running]);

  const clock = `${Math.floor(seconds / 60)
    .toString()
    .padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;

  const unlock = (achId: string) => {
    const ach = achievementMap[achId];
    if (!ach) return;
    unlockAchievement(achId);
    message.success(`🏅 解锁成就：${ach.name}`);
  };

  if (!meta || !course) {
    return (
      <AppShell title="学习内容" activeKey="/courses" extra={<Button type="text" icon={<ArrowLeftOutlined />} onClick={goBack}>返回</Button>}>
        <Card style={{ borderRadius: 18 }}>
          <Empty description="没有找到这门课程" />
          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <Button type="primary" icon={<ArrowLeftOutlined />} onClick={goBack}>
              返回上一页
            </Button>
          </div>
        </Card>
      </AppShell>
    );
  }

  const total = meta.points.length;
  const current = meta.points[Math.min(index, total - 1)];
  const done = masteredIds.includes(current.id);

  const markMastered = () => {
    const wasDone = masteredIds.includes(current.id);
    toggleMastered(meta.id, current.id, total);
    if (!wasDone) {
      const nextCount = masteredIds.length + 1;
      if (nextCount === 1) unlock('first-step');
      if (nextCount === total) unlock('course-finisher');
      message.success(`已掌握「${current.title}」`);
    } else {
      message.info('已取消掌握标记');
    }
  };

  const finishSession = () => {
    const minutes = Math.max(1, Math.round(seconds / 60));
    setRunning(false);
    // 累计：总学时 + 当日记录 + 课程进度（只增不减）
    recordSession(meta.id, minutes, 10, 10);
    recordStudy(minutes);
    pushActivity(`学习了《${meta.title}》 - ${timeStamp()}`);
    if (new Date().getHours() >= 22) unlock('night-owl');
    setSeconds(0);
    message.success(`本次学习 ${clock}，已记录 ${minutes} 分钟，进度 +10%`);
  };

  return (
    <AppShell
      title={`学习内容 · ${meta.title}`}
      subtitle="左侧目录切换知识点，学完记得标记掌握"
      activeKey="/courses"
      extra={
        <Button type="text" icon={<ArrowLeftOutlined />} onClick={goBack}>
          返回
        </Button>
      }
      floating={
        running ? (
          <div className="session-bar">
            <span className="session-dot" />
            <span>学习中 {clock}</span>
            <Button size="small" onClick={() => setRunning(false)}>
              暂停
            </Button>
          </div>
        ) : null
      }
    >
      <Card style={{ borderRadius: 18, marginBottom: 16 }} className="fade-in">
        <Space style={{ justifyContent: 'space-between', width: '100%', flexWrap: 'wrap' }} size="middle">
          <Space wrap>
            <Tag color={meta.level === '简单' ? 'green' : meta.level === '困难' ? 'red' : 'gold'}>{meta.level}</Tag>
            {meta.tags.map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
            <Text type="secondary">
              已掌握 {masteredIds.length}/{total} · 进度 {course.progress}%
            </Text>
          </Space>
          <Space size="middle" wrap>
            <span className={`session-clock${running ? ' running' : ''}`}>{clock}</span>
            {!running ? (
              <Button type="primary" icon={<PlayCircleOutlined />} onClick={() => setRunning(true)}>
                {seconds > 0 ? '继续计时' : '开始学习'}
              </Button>
            ) : (
              <Button onClick={() => setRunning(false)}>暂停</Button>
            )}
            <Button icon={<CheckCircleOutlined />} disabled={seconds === 0} onClick={finishSession}>
              结束并记录
            </Button>
          </Space>
        </Space>
        <Progress
          percent={course.progress}
          strokeColor={{ from: '#6d5efc', to: '#22d3ee' }}
          status={course.progress >= 100 ? 'success' : 'active'}
          style={{ marginTop: 12 }}
        />
        <Divider style={{ margin: '16px 0 12px' }} />
        <Space wrap size="middle">
          <Button icon={<TrophyOutlined />} onClick={() => router.push(`/quiz/${meta.id}`)}>
            随堂测验（{meta.quiz.length} 题）
          </Button>
          <Button icon={<FileTextOutlined />} onClick={() => router.push(`/course/${meta.id}?tab=notes`)}>
            我的笔记（{noteCount} 条）
          </Button>
          <Button type="text" icon={<ReadOutlined />} onClick={() => router.push(`/course/${meta.id}`)}>
            课程详情
          </Button>
        </Space>
      </Card>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={8} xl={7}>
          <Card
            title={
              <Space>
                <UnorderedListOutlined style={{ color: 'var(--primary)' }} />
                <span>知识点目录</span>
              </Space>
            }
            style={{ borderRadius: 18 }}
          >
            <Space direction="vertical" size={6} style={{ width: '100%' }}>
              {meta.points.map((p, i) => {
                const isDone = masteredIds.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    className={`toc-item${i === index ? ' active' : ''}`}
                    onClick={() => setIndex(i)}
                  >
                    <span className="toc-index">{i + 1}</span>
                    <span className="toc-title">{p.title}</span>
                    {isDone ? <CheckCircleFilled style={{ color: 'var(--success)' }} /> : null}
                  </button>
                );
              })}
            </Space>
          </Card>
        </Col>

        <Col xs={24} lg={16} xl={17}>
          <Card style={{ borderRadius: 18 }} className="fade-in">
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              <Space style={{ justifyContent: 'space-between', width: '100%', flexWrap: 'wrap' }}>
                <Title level={4} style={{ margin: 0 }}>
                  <span className="kp-index">{index + 1}</span>
                  {current.title}
                </Title>
                <Button
                  type={done ? 'primary' : 'default'}
                  icon={done ? <CheckCircleFilled /> : <CheckCircleOutlined />}
                  onClick={markMastered}
                >
                  {done ? '已掌握' : '标记掌握'}
                </Button>
              </Space>

              <Paragraph style={{ fontSize: 15, lineHeight: 2, color: 'var(--text-2)', margin: 0 }}>
                {current.summary}
              </Paragraph>

              {current.formula ? <div className="formula">{current.formula}</div> : null}

              {current.tips ? (
                <Space align="start" size={8} style={{ padding: '12px 14px', borderRadius: 12, background: 'var(--card-2)' }}>
                  <BulbOutlined style={{ color: 'var(--warning)', marginTop: 4 }} />
                  <Text type="secondary" style={{ fontSize: 13, lineHeight: 1.8 }}>
                    {current.tips}
                  </Text>
                </Space>
              ) : null}

              <Space style={{ justifyContent: 'space-between', width: '100%' }}>
                <Button
                  icon={<LeftOutlined />}
                  disabled={index === 0}
                  onClick={() => setIndex((i) => Math.max(0, i - 1))}
                >
                  上一节
                </Button>
                <Text type="secondary">
                  {index + 1} / {total}
                </Text>
                {index === total - 1 ? (
                  <Button type="primary" onClick={() => router.push('/courses')}>
                    回到课程库
                  </Button>
                ) : (
                  <Button type="primary" icon={<RightOutlined />} onClick={() => setIndex((i) => Math.min(total - 1, i + 1))}>
                    下一节
                  </Button>
                )}
              </Space>
            </Space>
          </Card>
        </Col>
      </Row>
    </AppShell>
  );
}
