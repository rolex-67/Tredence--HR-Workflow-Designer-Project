import React from 'react';
import { Settings, PlayCircle, ClipboardList, UserCheck, Zap, Flag, Trash2, AlertTriangle, Copy } from 'lucide-react';
import { useWorkflowStore } from '../../store/workflowStore';
import StartNodeForm from './StartNodeForm';
import TaskNodeForm from './TaskNodeForm';
import ApprovalNodeForm from './ApprovalNodeForm';
import AutomatedStepNodeForm from './AutomatedStepNodeForm';
import EndNodeForm from './EndNodeForm';
import { v4 as uuidv4 } from 'uuid';

const NODE_META: Record<string, { label: string; Icon: typeof PlayCircle; color: string; bg: string }> = {
  start:      { label: 'Start Node', Icon: PlayCircle, color: '#22c55e', bg: 'rgba(34,197,94,0.08)' },
  task:       { label: 'Task Node', Icon: ClipboardList, color: '#3b82f6', bg: 'rgba(59,130,246,0.08)' },
  approval:   { label: 'Approval Node', Icon: UserCheck, color: '#f59e0b', bg: 'rgba(245,158,11,0.08)' },
  automatedStep: { label: 'Automated Step', Icon: Zap, color: '#a855f7', bg: 'rgba(168,85,247,0.08)' },
  end:        { label: 'End Node', Icon: Flag, color: '#ef4444', bg: 'rgba(239,68,68,0.08)' },
};

const NodeFormPanel: React.FC = () => {
  const { nodes, selectedNodeId, deleteNode, addNode, selectNode, validationErrors } = useWorkflowStore();
  const selectedNode = nodes.find(n => n.id === selectedNodeId);

  if (!selectedNode) {
    return (
      <div
        id="node-form-panel-empty"
        style={{ width: 280, background: '#060910', borderLeft: '1px solid #111827', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#374151', flexShrink: 0 }}
      >
        <div style={{ width: 52, height: 52, borderRadius: 14, background: '#0d1117', border: '1px solid #1a2235', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
          <Settings size={24} color="#1f2937" />
        </div>
        <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#4b5563' }}>Select a node</p>
        <p style={{ margin: '6px 0 0', fontSize: 12, color: '#374151', textAlign: 'center', maxWidth: 160, lineHeight: 1.5 }}>
          Click any node on the canvas to configure its properties
        </p>
      </div>
    );
  }

  const nodeType = selectedNode.data.nodeType as string;
  const meta = NODE_META[nodeType] || NODE_META.start;
  const { Icon, color, bg, label } = meta;
  const nodeErrors = validationErrors.filter(e => e.nodeId === selectedNode.id);

  const handleDuplicate = () => {
    const newNode = {
      ...selectedNode,
      id: `${nodeType}-${uuidv4().slice(0, 6)}`,
      position: { x: selectedNode.position.x + 40, y: selectedNode.position.y + 40 },
      data: { ...selectedNode.data },
    };
    addNode(newNode);
    selectNode(newNode.id);
  };

  return (
    <div
      id="node-form-panel"
      style={{ width: 280, background: '#060910', borderLeft: '1px solid #111827', display: 'flex', flexDirection: 'column', flexShrink: 0, overflow: 'hidden' }}
    >
      {/* Header */}
      <div style={{ background: bg, borderBottom: '1px solid #111827', padding: '12px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ background: `${color}22`, padding: '6px', borderRadius: 9, display: 'flex' }}>
            <Icon size={15} color={color} />
          </div>
          <div>
            <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: '#e2e8f0' }}>{label}</p>
            <p style={{ margin: 0, fontSize: 10, color: '#4b5563' }}>ID: {selectedNode.id}</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          <button
            onClick={handleDuplicate}
            title="Duplicate node"
            style={{ padding: '5px', borderRadius: 7, background: 'transparent', border: 'none', cursor: 'pointer', color: '#6b7280', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            onMouseEnter={e => (e.currentTarget.style.background = '#111827')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            <Copy size={14} />
          </button>
          <button
            onClick={() => deleteNode(selectedNode.id)}
            title="Delete node"
            style={{ padding: '5px', borderRadius: 7, background: 'transparent', border: 'none', cursor: 'pointer', color: '#6b7280', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.1)'; e.currentTarget.style.color = '#ef4444'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#6b7280'; }}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Validation Errors for this node */}
      {nodeErrors.length > 0 && (
        <div style={{ padding: '8px 14px', background: 'rgba(245,158,11,0.06)', borderBottom: '1px solid rgba(245,158,11,0.15)' }}>
          {nodeErrors.map((err, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 6, marginBottom: i < nodeErrors.length - 1 ? 4 : 0 }}>
              <AlertTriangle size={12} color="#f59e0b" style={{ marginTop: 1, flexShrink: 0 }} />
              <p style={{ margin: 0, fontSize: 11, color: '#d97706', lineHeight: 1.4 }}>{err.message}</p>
            </div>
          ))}
        </div>
      )}

      {/* Form */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 14px' }}>
        {nodeType === 'start' && <StartNodeForm node={selectedNode} />}
        {nodeType === 'task' && <TaskNodeForm node={selectedNode} />}
        {nodeType === 'approval' && <ApprovalNodeForm node={selectedNode} />}
        {nodeType === 'automatedStep' && <AutomatedStepNodeForm node={selectedNode} />}
        {nodeType === 'end' && <EndNodeForm node={selectedNode} />}
      </div>
    </div>
  );
};

export default NodeFormPanel;
