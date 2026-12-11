"use client";

import React, { useCallback, type MouseEvent } from 'react';
import { ReactFlow, Background, Controls, type Node, type Edge } from '@xyflow/react';
import '@xyflow/react/dist/style.css';

const initialNodes: Node[] = [
  { id: '1', position: { x: 250, y: 0 }, data: { label: '微积分' } },
  { id: '2', position: { x: 100, y: 150 }, data: { label: '导数' } },
  { id: '3', position: { x: 400, y: 150 }, data: { label: '不定积分' } },
];

const initialEdges: Edge[] = [
  { id: 'e1-2', source: '1', target: '2', animated: true },
  { id: 'e1-3', source: '1', target: '3' },
];

export const DynamicGraph = ({
  onNodeClick,
}: {
  onNodeClick?: (label: string) => void;
}) => {
  const handleNodeClick = useCallback(
    (_event: MouseEvent, node: Node) => {
      onNodeClick?.(node.data.label as string);
    },
    [onNodeClick]
  );

  return (
    <div style={{ width: '100%', height: '500px' }}>
      <ReactFlow nodes={initialNodes} edges={initialEdges} onNodeClick={handleNodeClick} fitView>
        <Background />
        <Controls />
      </ReactFlow>
    </div>
  );
};
