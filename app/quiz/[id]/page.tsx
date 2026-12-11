'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button, Card, Empty, Progress, Space, Tag, Typography, message } from 'antd';
import {
  ArrowLeftOutlined,
  CheckCircleFilled,
  CloseCircleOutlined,
  ReloadOutlined,
  TrophyOutlined,
} from '@ant-design/icons';
import { AppShell } from '../../components/AppShell';
import { useLearningStore } from '../../store/useLearningStore';
import { courseMap } from '@/lib/data/courses';
import { achievementMap } from '@/lib/data/achievements';
import { pushActivity, recordStudy, timeStamp } from '@/lib/study-stats';

const { Title, Text, Paragraph } = Typography;

const KEYS = ['A', 'B', 'C', 'D'];

export default function QuizPage() {
  const params = useParams();
  const router = useRouter();
  const rawId = params?.id;
  const id = Array.isArray(rawId) ? rawId[0] : (rawId ?? '');

  const meta = courseMap[id];
  const { saveQuizScore, unlockAchievement, addStudyTime } = useLearningStore();

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  if (!meta) {
    return (
      <AppShell title="随堂测验" activeKey="/courses">
        <Card style={{ borderRadius: 16 }}>
          <Empty description="没有找到这门课程的测验" />
          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <Button type="primary" icon={<ArrowLeftOutlined />} onClick={() => router.push('/courses')}>
              返回课程库
            </Button>
          </div>
        </Card>
      </AppShell>
    );
  }

  const total = meta.quiz.length;
  const answeredCount = Object.keys(answers).length;

  const submit = () => {
    if (answeredCount < total) {
      message.warning(`还有 ${total - answeredCount} 题没有作答`);
      return;
    }
    const correct = meta.quiz.filter((q) => answers[q.id] === q.answer).length;
    setScore(correct);
    setSubmitted(true);
    saveQuizScore(meta.id, correct, total);
    addStudyTime(10);
    recordStudy(10, 15);
    pushActivity(`完成了《${meta.title}》随堂测验 - ${timeStamp()}`);
    if (correct === total) {
      const ach = achievementMap['quiz-master'];
      unlockAchievement('quiz-master');
      message.success(`🏅 全部答对，解锁成就：${ach.name}`);
    } else {
      message.info(`本次得分 ${correct}/${total}，可以看看解析再试一次`);
    }
  };

  const restart = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <AppShell
      title={`随堂测验 · ${meta.title}`}
      subtitle={submitted ? '看看解析，把错题弄懂就真的掌握了' : '选完所有题目后提交，立刻查看解析'}
      activeKey="/courses"
      extra={
        <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => router.push(`/course/${meta.id}`)}>
          返回课程
        </Button>
      }
    >
      {submitted ? (
        <Card style={{ borderRadius: 18, marginBottom: 16 }} className="fade-in">
          <Space direction="vertical" size="middle" style={{ width: '100%' }}>
            <Space size="middle" align="center">
              <TrophyOutlined style={{ fontSize: 34, color: score === total ? '#f59e0b' : '#8b93a7' }} />
              <div>
                <Title level={3} style={{ margin: 0 }}>
                  {score} / {total}
                </Title>
                <Text type="secondary">
                  {score === total ? '满分！这门课的知识点你已经拿下了' : '还有提升空间，回看解析再来一次'}
                </Text>
              </div>
            </Space>
            <Progress
              percent={Math.round((score / total) * 100)}
              strokeColor={score === total ? '#22c55e' : { from: '#6d5efc', to: '#22d3ee' }}
            />
            <Space>
              <Button icon={<ReloadOutlined />} onClick={restart}>
                再测一次
              </Button>
              <Button type="primary" onClick={() => router.push(`/course/${meta.id}`)}>
                回到课程
              </Button>
            </Space>
          </Space>
        </Card>
      ) : (
        <Card style={{ borderRadius: 18, marginBottom: 16 }}>
          <Space style={{ justifyContent: 'space-between', width: '100%' }}>
            <Text type="secondary">
              共 {total} 题 · 已作答 {answeredCount} 题
            </Text>
            <Tag color={answeredCount === total ? 'green' : 'default'}>
              {answeredCount === total ? '可以提交了' : '继续作答'}
            </Tag>
          </Space>
          <Progress percent={Math.round((answeredCount / total) * 100)} showInfo={false} style={{ maxWidth: 320 }} />
        </Card>
      )}

      {meta.quiz.map((q, index) => {
        const picked = answers[q.id];
        const isRight = submitted && picked === q.answer;
        const isWrong = submitted && picked !== q.answer;
        return (
          <Card
            key={q.id}
            style={{ borderRadius: 18, marginBottom: 14 }}
            title={
              <Space>
                <span className="kp-index">{index + 1}</span>
                <Text strong>{q.question}</Text>
                {isRight ? <Tag color="green">正确</Tag> : null}
                {isWrong ? <Tag color="red">错误</Tag> : null}
              </Space>
            }
          >
            <div>
              {q.options.map((opt, i) => {
                const selected = picked === i;
                let cls = 'option-row';
                if (submitted) {
                  if (i === q.answer) cls += ' correct';
                  else if (selected) cls += ' wrong';
                } else if (selected) {
                  cls += ' selected';
                }
                return (
                  <button
                    key={i}
                    type="button"
                    className={cls}
                    disabled={submitted}
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: i }))}
                  >
                    <span className="option-key">{KEYS[i]}</span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            {submitted ? (
              <div style={{ marginTop: 8, padding: '12px 14px', borderRadius: 12, background: 'var(--card-2)' }}>
                <Space align="start">
                  {isRight ? (
                    <CheckCircleFilled style={{ color: '#22c55e', marginTop: 4 }} />
                  ) : (
                    <CloseCircleOutlined style={{ color: '#ef4444', marginTop: 4 }} />
                  )}
                  <div>
                    <Text strong>解析：</Text>
                    <Paragraph style={{ margin: 0, color: 'var(--text-2)' }}>{q.explain}</Paragraph>
                  </div>
                </Space>
              </div>
            ) : null}
          </Card>
        );
      })}

      {!submitted ? (
        <div style={{ textAlign: 'center', marginTop: 8 }}>
          <Button type="primary" size="large" onClick={submit}>
            提交答案
          </Button>
        </div>
      ) : null}
    </AppShell>
  );
}
