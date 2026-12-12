'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button, Card, Empty, Input, List, Progress, Space, Tabs, Tag, Typography, message } from 'antd';
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  BulbOutlined,
  CheckCircleFilled,
  CheckCircleOutlined,
  ClockCircleOutlined,
  DeleteOutlined,
  EditOutlined,
  FileTextOutlined,
  PlayCircleOutlined,
  TrophyOutlined,
} from '@ant-design/icons';
import { AppShell } from '../../components/AppShell';
import { useLearningStore } from '../../store/useLearningStore';
import { courseMap } from '@/lib/data/courses';
import { achievementMap } from '@/lib/data/achievements';
import { formatDate } from '@/lib/study-stats';
import { useGoBack } from '@/lib/use-back';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

export default function CourseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const goBack = useGoBack('/courses');

  const rawId = params?.id;
  const id = Array.isArray(rawId) ? rawId[0] : (rawId ?? '');

  const { courses, mastered, notes, quizScores, toggleMastered, addNote, removeNote, unlockAchievement, visitCourse } =
    useLearningStore();

  const meta = courseMap[id];
  const course = courses.find((c) => c.id === id);
  const [draft, setDraft] = useState('');
  const [tab, setTab] = useState('points');

  // 支持 /course/2?tab=notes 直达指定页签
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get('tab');
    if (wanted === 'points' || wanted === 'quiz' || wanted === 'notes') setTab(wanted);
  }, []);

  useEffect(() => {
    if (!meta) return;
    visitCourse(meta.id);
  }, [meta, visitCourse]);

  const courseNotes = useMemo(() => notes.filter((n) => n.courseId === id), [notes, id]);
  const masteredIds = mastered[id] ?? [];
  const quiz = quizScores[id];

  const unlock = (achId: string) => {
    const ach = achievementMap[achId];
    if (!ach) return;
    unlockAchievement(achId);
    message.success(`🏅 解锁成就：${ach.name}`);
  };

  const togglePoint = (pointId: string) => {
    if (!meta) return;
    const wasMastered = masteredIds.includes(pointId);
    toggleMastered(meta.id, pointId, meta.points.length);
    if (!wasMastered) {
      const nextCount = masteredIds.length + 1;
      if (nextCount === 1) unlock('first-step');
      if (nextCount === meta.points.length) unlock('course-finisher');
    }
  };

  const saveNote = () => {
    if (!meta) return;
    if (!draft.trim()) {
      message.warning('先写点内容再保存吧');
      return;
    }
    addNote(meta.id, meta.title, draft.trim());
    setDraft('');
    message.success('笔记已保存');
    if (notes.filter((n) => n.courseId === meta.id).length + 1 >= 3) unlock('note-keeper');
  };

  if (!meta || !course) {
    return (
      <AppShell title="课程详情" activeKey="/courses">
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

  const outlineTab = (
    <div>
      {meta.points.map((p, index) => {
        const done = masteredIds.includes(p.id);
        return (
          <div className="kp-card fade-in" key={p.id}>
            <Space align="start" style={{ justifyContent: 'space-between', width: '100%' }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <span className="kp-index">{index + 1}</span>
                <Text strong style={{ fontSize: 15 }}>
                  {p.title}
                </Text>
                <Paragraph style={{ margin: '10px 0 0', color: 'var(--text-2)', lineHeight: 1.8 }}>{p.summary}</Paragraph>
                {p.formula ? <div className="formula">{p.formula}</div> : null}
                {p.tips ? (
                  <Space align="start" size={6}>
                    <BulbOutlined style={{ color: '#f59e0b', marginTop: 4 }} />
                    <Text type="secondary" style={{ fontSize: 13 }}>
                      {p.tips}
                    </Text>
                  </Space>
                ) : null}
              </div>
              <Button
                type={done ? 'primary' : 'default'}
                icon={done ? <CheckCircleFilled /> : <CheckCircleOutlined />}
                onClick={() => togglePoint(p.id)}
              >
                {done ? '已掌握' : '标记掌握'}
              </Button>
            </Space>
          </div>
        );
      })}
    </div>
  );

  const quizTab = (
    <Card style={{ borderRadius: 16 }}>
      <Space direction="vertical" size="middle" style={{ width: '100%' }}>
        <Space size="middle">
          <TrophyOutlined style={{ fontSize: 28, color: '#f59e0b' }} />
          <div>
            <Title level={5} style={{ margin: 0 }}>
              随堂测验 · {meta.quiz.length} 题
            </Title>
            <Text type="secondary">检验一下知识点掌握情况，答完立刻给出解析</Text>
          </div>
        </Space>
        {quiz ? (
          <Text>
            上次成绩：
            <Text strong style={{ color: quiz.correct === quiz.total ? '#22c55e' : '#f59e0b' }}>
              {quiz.correct} / {quiz.total}
            </Text>{' '}
            · {formatDate(quiz.at)}
          </Text>
        ) : (
          <Text type="secondary">还没有测验记录</Text>
        )}
        <Button type="primary" size="large" onClick={() => router.push(`/quiz/${meta.id}`)}>
          {quiz ? '再测一次' : '开始测验'}
        </Button>
      </Space>
    </Card>
  );

  const notesTab = (
    <Card style={{ borderRadius: 16 }}>
      <Space direction="vertical" size="middle" style={{ width: '100%' }}>
        <TextArea
          rows={4}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="记录你的理解、疑问或者公式推导…"
          maxLength={500}
          showCount
        />
        <div>
          <Button type="primary" icon={<EditOutlined />} onClick={saveNote}>
            保存笔记
          </Button>
        </div>
        <List
          dataSource={courseNotes}
          locale={{ emptyText: <Empty description="这门课还没有笔记" /> }}
          renderItem={(item) => (
            <List.Item
              actions={[
                <Button key="del" type="text" danger icon={<DeleteOutlined />} onClick={() => removeNote(item.id)} />,
              ]}
            >
              <List.Item.Meta
                avatar={<FileTextOutlined style={{ fontSize: 18, color: 'var(--primary)' }} />}
                title={<Text type="secondary" style={{ fontSize: 12 }}>{formatDate(item.createdAt)}</Text>}
                description={<Text>{item.content}</Text>}
              />
            </List.Item>
          )}
        />
      </Space>
    </Card>
  );

  return (
    <AppShell
      title={meta.title}
      subtitle={meta.slogan}
      activeKey="/courses"
      extra={
        <Button type="text" icon={<ArrowLeftOutlined />} onClick={goBack}>
          返回
        </Button>
      }
    >
      <Card style={{ borderRadius: 18, marginBottom: 16 }} className="fade-in">
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <Space wrap>
            <Tag color={meta.level === '简单' ? 'green' : meta.level === '困难' ? 'red' : 'gold'}>{meta.level}</Tag>
            {meta.tags.map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
            <Text type="secondary">
              <ClockCircleOutlined /> 约 {Math.round(meta.duration / 60)} 小时
            </Text>
          </Space>

          <Paragraph style={{ margin: 0, color: 'var(--text-2)', lineHeight: 1.9 }}>{meta.intro}</Paragraph>

          <div>
            <Text strong>学完你将掌握：</Text>
            <ul style={{ margin: '8px 0 0', paddingLeft: 22, lineHeight: 2, color: 'var(--text-2)' }}>
              {meta.objectives.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </div>

          <div>
            <Space style={{ justifyContent: 'space-between', width: '100%', flexWrap: 'wrap' }} size="middle">
              <Text type="secondary">
                已掌握 {masteredIds.length}/{meta.points.length} 个知识点 · 进度 {course.progress}%
              </Text>
              <Button
                type="primary"
                size="large"
                icon={<PlayCircleOutlined />}
                onClick={() => router.push(`/learn/${meta.id}`)}
              >
                {course.progress > 0 ? '继续学习内容' : '开始学习内容'}
                <ArrowRightOutlined />
              </Button>
            </Space>
            <Progress
              percent={course.progress}
              strokeColor={{ from: '#6d5efc', to: '#22d3ee' }}
              status={course.progress >= 100 ? 'success' : 'active'}
            />
          </div>
        </Space>
      </Card>

      <Card style={{ borderRadius: 18 }}>
        <Tabs
          activeKey={tab}
          onChange={setTab}
          items={[
            { key: 'points', label: `知识点概览 (${meta.points.length})`, children: outlineTab },
            { key: 'quiz', label: '随堂测验', children: quizTab },
            { key: 'notes', label: `我的笔记 (${courseNotes.length})`, children: notesTab },
          ]}
        />
      </Card>
    </AppShell>
  );
}
