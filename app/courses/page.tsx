'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Card, Col, Empty, Input, Progress, Row, Space, Tag, Typography } from 'antd';
import { ClockCircleOutlined, ReadOutlined, SearchOutlined } from '@ant-design/icons';
import { AppShell } from '../components/AppShell';
import { useLearningStore } from '../store/useLearningStore';
import { courseCatalog } from '@/lib/data/courses';

const { Text, Title } = Typography;

const filters = ['全部', '简单', '中等', '困难', '已完成'];

export default function CoursesPage() {
  const router = useRouter();
  const courses = useLearningStore((s) => s.courses);
  const mastered = useLearningStore((s) => s.mastered);
  const [keyword, setKeyword] = useState('');
  const [filter, setFilter] = useState('全部');

  const list = useMemo(() => {
    const progressOf = (id: string) => courses.find((c) => c.id === id)?.progress ?? 0;
    return courseCatalog
      .filter((c) => {
        const kw = keyword.trim().toLowerCase();
        const hitKw =
          !kw ||
          c.title.toLowerCase().includes(kw) ||
          c.desc.toLowerCase().includes(kw) ||
          c.tags.some((t) => t.toLowerCase().includes(kw));
        if (!hitKw) return false;
        if (filter === '全部') return true;
        if (filter === '已完成') return progressOf(c.id) >= 100;
        return c.level === filter;
      })
      .map((c) => ({ meta: c, progress: progressOf(c.id) }));
  }, [courses, keyword, filter]);

  return (
    <AppShell title="课程库" subtitle={`共 ${courseCatalog.length} 门课程，挑一门开始今天的进度`} activeKey="/courses">
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <Card style={{ borderRadius: 16 }}>
          <Row gutter={[12, 12]} align="middle">
            <Col xs={24} md={10}>
              <Input
                allowClear
                size="large"
                prefix={<SearchOutlined />}
                placeholder="搜索课程名、标签，例如「积分」「AI」"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </Col>
            <Col xs={24} md={14}>
              <div className="chip-row" style={{ justifyContent: 'flex-end' }}>
                {filters.map((f) => (
                  <button
                    key={f}
                    type="button"
                    className={`chip${filter === f ? ' active' : ''}`}
                    onClick={() => setFilter(f)}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </Col>
          </Row>
        </Card>

        {list.length === 0 ? (
          <Card style={{ borderRadius: 16 }}>
            <Empty description="没有匹配的课程，换个关键词试试" />
          </Card>
        ) : (
          <Row gutter={[16, 16]}>
            {list.map(({ meta, progress }) => (
              <Col xs={24} sm={12} xl={8} key={meta.id}>
                <div className="course-card" onClick={() => router.push(`/course/${meta.id}`)}>
                  <Space align="start" style={{ justifyContent: 'space-between', width: '100%' }}>
                    <div className="brand-mark" style={{ width: 44, height: 44, fontSize: 18 }}>
                      {meta.title.slice(0, 1)}
                    </div>
                    <Tag color={meta.level === '简单' ? 'green' : meta.level === '困难' ? 'red' : 'gold'}>
                      {meta.level}
                    </Tag>
                  </Space>

                  <div>
                    <Title level={5} style={{ margin: 0 }}>
                      {meta.title}
                    </Title>
                    <Text type="secondary" style={{ fontSize: 13 }}>
                      {meta.slogan}
                    </Text>
                  </div>

                  <Text type="secondary" style={{ fontSize: 13 }}>
                    {meta.desc}
                  </Text>

                  <Space wrap size={4}>
                    {meta.tags.map((t) => (
                      <Tag key={t}>
                        {t}
                      </Tag>
                    ))}
                  </Space>

                  <div>
                    <Progress
                      percent={progress}
                      size="small"
                      strokeColor={{ from: '#6d5efc', to: '#22d3ee' }}
                      status={progress >= 100 ? 'success' : 'active'}
                    />
                    <Space style={{ justifyContent: 'space-between', width: '100%', marginTop: 6 }}>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        <ClockCircleOutlined /> {Math.round(meta.duration / 60)} 小时 · 已掌握{' '}
                        {(mastered[meta.id] ?? []).length}/{meta.points.length}
                      </Text>
                      <Button
                        size="small"
                        type={progress > 0 ? 'default' : 'primary'}
                        icon={<ReadOutlined />}
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/course/${meta.id}`);
                        }}
                      >
                        {progress >= 100 ? '复习' : progress > 0 ? '继续' : '开始'}
                      </Button>
                    </Space>
                  </div>
                </div>
              </Col>
            ))}
          </Row>
        )}
      </Space>
    </AppShell>
  );
}
