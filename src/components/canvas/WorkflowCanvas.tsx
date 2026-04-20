import React, { useCallback, useRef, useEffect } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useReactFlow,
  BackgroundVariant,
  Panel,
} from '@xyflow/react';
import type { Node } from '@xyflow/react';
import { v4 as uuidv4 } from 'uuid';
import { Layers } from 'lucide-react';
import { useWorkflowStore } from '../../store/workflowStore';
import { nodeTypes } from '../nodes';
import type { NodeType, NodeData } from '../../types/workflow';

const NodeDefaultData: Record<NodeType, Partial<NodeData>> = {
  start: { nodeType: 'start', title: 'New Start', metadata: [] },
  task: { nodeType: 'task', title: 'New Task', description: '', assignee: '', dueDate: '', customFields: [] },
  approval: { nodeType: 'approval', title: 'New Approval', approverRole: 'Manager', autoApproveThreshold: 80 },
  automatedStep: { nodeType: 'automatedStep', title: 'New Automation', actionId: '', actionParams: {} },
  end: { nodeType: 'end', title: 'Workflow End', endMessage: '', summaryFlag: false },
};

const WorkflowCanvas: React.FC = () => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition, fitView } = useReactFlow();
  const {
    nodes, edges, onNodesChange, onEdgesChange, onConnect,
    addNode, selectNode, searchQuery, validationErrors,
  } = useWorkflowStore();

  // Highlight nodes matching search
  const displayNodes = nodes.map((n) => {
    const isMatch = searchQuery
      ? String(n.data.title).toLowerCase().includes(searchQuery.toLowerCase())
      : false;
    const hasError = validationErrors.some(e => e.nodeId === n.id);
    return {
      ...n,
      style: {
        ...n.style,
        opacity: searchQuery && !isMatch ? 0.25 : 1,
        filter: isMatch ? 'drop-shadow(0 0 8px rgba(99,102,241,0.8))' : hasError ? 'drop-shadow(0 0 6px rgba(245,158,11,0.5))' : undefined,
      },
    };
  });

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const type = e.dataTransfer.getData('application/reactflow') as NodeType;
      if (!type || !Object.keys(NodeDefaultData).includes(type)) return;
      const position = screenToFlowPosition({ x: e.clientX, y: e.clientY });
      const newNode: Node<NodeData> = {
        id: `${type}-${uuidv4().slice(0, 6)}`,
        type,
        position,
        data: { ...NodeDefaultData[type] } as NodeData,
      };
      addNode(newNode);
      selectNode(newNode.id);
    },
    [screenToFlowPosition, addNode, selectNode]
  );

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => selectNode(node.id), [selectNode]);
  const onPaneClick = useCallback(() => selectNode(null), [selectNode]);

  // Auto fit view on first load
  useEffect(() => {
    const t = setTimeout(() => fitView({ padding: 0.15 }), 100);
    return () => clearTimeout(t);
  }, [fitView]);

  const nodeCount = nodes.length;
  const edgeCount = edges.length;

  return (
    <div ref={wrapperRef} className="w-full h-full">
      <ReactFlow
        nodes={displayNodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        onDrop={onDrop}
        onDragOver={onDragOver}
        nodeTypes={nodeTypes}
        deleteKeyCode="Backspace"
        style={{ background: '#060910' }}
        defaultEdgeOptions={{ animated: true, style: { stroke: '#3b82f6', strokeWidth: 2 } }}
      >
        <Background color="#1a2438" variant={BackgroundVariant.Dots} gap={22} size={1.5} />
        <Controls
          style={{ background: '#0d1117', border: '1px solid #1a2235', borderRadius: '10px', overflow: 'hidden' }}
        />
        <MiniMap
          nodeColor={(n) => {
            switch (n.type) {
              case 'start': return '#22c55e';
              case 'task': return '#3b82f6';
              case 'approval': return '#f59e0b';
              case 'automatedStep': return '#a855f7';
              case 'end': return '#ef4444';
              default: return '#475569';
            }
          }}
          maskColor="rgba(6,9,16,0.8)"
          style={{ background: '#0d1117', border: '1px solid #1a2235', borderRadius: '10px' }}
        />
        {/* Stats panel */}
        <Panel position="top-right">
          <div
            className="flex items-center gap-3 px-3 py-1.5 rounded-lg text-xs"
            style={{ background: 'rgba(13,17,23,0.85)', border: '1px solid #1a2235', backdropFilter: 'blur(8px)', color: '#475569' }}
          >
            <Layers size={12} />
            <span>{nodeCount} node{nodeCount !== 1 ? 's' : ''}</span>
            <span style={{ color: '#1a2235' }}>·</span>
            <span>{edgeCount} edge{edgeCount !== 1 ? 's' : ''}</span>
          </div>
        </Panel>
      </ReactFlow>
    </div>
  );
};

export default WorkflowCanvas;
