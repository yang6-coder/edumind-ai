'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Button,
  Card,
  Empty,
  Input,
  List,
  Progress,
  Space,
  Tabs,
  Tag,
  Typography,
  message,
} from 'antd';
import {
  ArrowLeftOutlined,
  BulbOutlined,
  CheckCircleFilled,
  CheckCircleOutlined,
  ClockCircleOutlined,
  DeleteOutlined,
  EditOutlined,
  FileTextOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  TrophyOutlined,
} from '@ant-design/icons';
import { AppShell } from '../../components/AppShell';
import { useLearningStore } from '../../store/useLearningStore';
import { courseMap } from '@/lib/data/courses';
import { achievementMap } from '@/lib/data/achievements';
import { formatDate, pushActivity, recordStudy, timeStamp } from '@/lib/study-stats';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

export default function CourseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const rawId = params?.id;
  const id = Array.isArray(rawId) ? rawId[0] : (rawId ?? '');

  const { courses, mastered, notes, quizScores, toggleMastered, updateProgress, addNote, removeNote, addStudyTime, unlockAchievement, visitCourse } =
    useLearningStore();

  const meta = courseMap[id];
  const course = courses.find((c) => c.id === id);
  const [draft, setDraft] = useState('');
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [running]);

  const clock = `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${(seconds % 60)
    .toString()
    .padStart(2, '0')}`;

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

  // 结束本次学习：记录真实学习时长，并推进 10% 进度
  const finishSession = () => {
    if (!meta || !course) return;
    const minutes = Math.max(1, Math.round(seconds / 60));
    setRunning(false);
    addStudyTime(minutes);
    updateProgress(meta.id, Math.min(100, course.progress + 10));
    recordStudy(minutes);
    pushActivity(`学习了《${meta.title}》 - ${timeStamp()}`);
    if (new Date().getHours() >= 22) unlock('night-owl');
    setSeconds(0);
    message.success(`本次学习 ${clock}，已记录 ${minutes} 分钟，进度 +10%`);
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
        <Card style={{ borderRadius: 16 }}>
          <Empty description="没有找到这门课程" />
          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <Button type="primary" icon={<ArrowLeftOutlined />} onClick={() => router.push('/courses')}>
              返回课程库
            </Button>
          </div>
        </Card>
      </AppShell>
    );
  }

  const pointsTab = (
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
                <Paragraph style={{ margin: '10px 0 0', color: 'var(--text-2)', lineHeight: 1.8 }}>
                  {p.summary}
                </Paragraph>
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
            上次成绩：<Text strong style={{ color: quiz.correct === quiz.total ? '#22c55e' : '#f59e0b' }}>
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
                <Button
                  key="del"
                  type="text"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => removeNote(item.id)}
                />,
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
        <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => router.push('/courses')}>
          返回课程库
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
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <Space wrap>
            <Tag color={meta.level === '简单' ? 'green' : meta.level === '困难' ? 'red' : 'gold'}>
              {meta.level}
            </Tag>
            {meta.tags.map((t) => (
              <Tag key={t}>
                {t}
              </Tag>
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
            <Space style={{ justifyContent: 'space-between', width: '100%' }}>
              <Text type="secondary">
                已掌握 {masteredIds.length}/{meta.points.length} 个知识点 · 进度 {course.progress}%
              </Text>

            </Space>
            <Progress
              percent={course.progress}
              strokeColor={{ from: '#6d5efc', to: '#22d3ee' }}
              status={course.progress >= 100 ? 'success' : 'active'}
            />
          </div>
        </Space>
      </Card>

      <Card style={{ borderRadius: 18, marginBottom: 16 }} className="fade-in">
        <Space style={{ justifyContent: 'space-between', width: '100%', flexWrap: 'wrap' }} size="middle">
          <Space direction="vertical" size={2}>
            <Text strong style={{ fontSize: 15 }}>
              学习会话
            </Text>
            <Text type="secondary" style={{ fontSize: 12.5 }}>
              {running
                ? '正在计时，结束后按实际时长记录并推进进度'
                : '点「开始学习」开始计时，结束后自动记录时长并推进 10% 进度'}
            </Text>
          </Space>
          <Space size="middle" wrap>
            <span className={`session-clock${running ? ' running' : ''}`}>{clock}</span>
            {!running ? (
              <Button
                type="primary"
                size="large"
                icon={<PlayCircleOutlined />}
                onClick={() => setRunning(true)}
              >
                {seconds > 0 ? '继续计时' : course.progress > 0 ? '继续学习' : '开始学习'}
              </Button>
            ) : (
              <Button size="large" icon={<PauseCircleOutlined />} onClick={() => setRunning(false)}>
                暂停
              </Button>
            )}
            <Button size="large" icon={<CheckCircleOutlined />} disabled={seconds === 0} onClick={finishSession}>
              结束并记录
            </Button>
          </Space>
        </Space>
      </Card>

      <Card style={{ borderRadius: 18 }}>
        <Tabs
          items={[
            { key: 'points', label: `知识点 (${meta.points.length})`, children: pointsTab },
            { key: 'quiz', label: '随堂测验', children: quizTab },
            { key: 'notes', label: `我的笔记 (${courseNotes.length})`, children: notesTab },
          ]}
        />
      </Card>
    </AppShell>
  );
}
