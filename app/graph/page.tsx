'use client';

import { Card, Col, Row, Space, Tag, Typography, message } from 'antd';
import { ShareAltOutlined, BulbOutlined } from '@ant-design/icons';
import { AppShell } from '../components/AppShell';
import { DynamicGraph } from '../components/KnowledgeGraph/DynamicGraph';

const { Title, Text, Paragraph } = Typography;

const nodes = [
  { label: '微积分', status: '已完成', color: 'green' },
  { label: '导数', status: '学习中', color: 'gold' },
  { label: '不定积分', status: '学习中', color: 'gold' },
];

export default function GraphPage() {
  return (
    <AppShell title="知识图谱" subtitle="点节点查看关联知识点，拖动可以重新排布" activeKey="/graph">
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card
            title={
              <Space>
                <ShareAltOutlined style={{ color: 'var(--primary)' }} />
                <span>微积分知识网络</span>
              </Space>
            }
            style={{ borderRadius: 18 }}
          >
            <div style={{ height: 560, borderRadius: 14, overflow: 'hidden', background: 'rgba(139,125,255,.05)' }}>
              <DynamicGraph
                onNodeClick={(label) => message.info(`你点击了「${label}」节点，可以在课程库里找对应课程继续学习`)}
              />
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="节点状态" style={{ borderRadius: 18, marginBottom: 16 }}>
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              {nodes.map((n) => (
                <Space key={n.label} style={{ justifyContent: 'space-between', width: '100%' }}>
                  <Text>{n.label}</Text>
                  <Tag color={n.color}>{n.status}</Tag>
                </Space>
              ))}
            </Space>
          </Card>

          <Card title="怎么看这张图" style={{ borderRadius: 18 }}>
            <Paragraph style={{ color: 'var(--text-2)', lineHeight: 1.9 }}>
              箭头表示 prerequisite 关系：先掌握「微积分」的整体框架，再进入「导数」与「不定积分」。
            </Paragraph>
            <Space align="start">
              <BulbOutlined style={{ color: '#fbbf24', marginTop: 3 }} />
              <Text type="secondary" style={{ fontSize: 13 }}>
                建议按「导数 → 极值 → 不定积分」的顺序推进，测验正确率达到 80% 再进入下一节点。
              </Text>
            </Space>
            <div style={{ marginTop: 16 }}>
              <Title level={5}>推荐路径</Title>
              <Space wrap>
                <Tag color="purple">导数的应用</Tag>
                <Tag>线性代数</Tag>
                <Tag>机器学习基础</Tag>
              </Space>
            </div>
          </Card>
        </Col>
      </Row>
    </AppShell>
  );
}
