import React from 'react';
import { Handle, Position } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';
import { ClipboardList, AlertTriangle, Calendar, User } from 'lucide-react';
import type { TaskNodeData } from '../../types/workflow';
import { useWorkflowStore } from '../../store/workflowStore';

export const TaskNode: React.FC<NodeProps> = ({ id, data, selected }) => {
  const validationErrors = useWorkflowStore(s => s.validationErrors);
  const nodeData = data as unknown as TaskNodeData;
  const error = validationErrors.find(e => e.nodeId === id);

  return (
    <div style={{
      background: selected ? '#0c1629' : '#09111f',
      border: `2px solid ${selected ? '#3b82f6' : error ? '#f59e0b' : '#1e3a5f'}`,
      borderRadius: 14,
      width: 220,
      boxShadow: selected ? '0 0 0 3px rgba(59,130,246,0.2), 0 8px 24px rgba(0,0,0,0.5)' : '0 4px 16px rgba(0,0,0,0.4)',
      transition: 'all 0.15s',
    }}>
      <Handle type="target" position={Position.Top} style={{ width: 10, height: 10, background: '#3b82f6', border: '2px solid #09111f', top: -6 }} />
      <div style={{ background: 'rgba(59,130,246,0.08)', borderBottom: '1px solid rgba(59,130,246,0.15)', borderRadius: '12px 12px 0 0', padding: '10px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ background: 'rgba(59,130,246,0.2)', borderRadius: 8, padding: '4px 6px', display: 'flex' }}>
            <ClipboardList size={14} color="#3b82f6" />
          </div>
          <span style={{ fontSize: 10, fontWeight: 700, color: '#3b82f6', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Task</span>
        </div>
        {error && (
          <div title={error.message} style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'rgba(245,158,11,0.15)', borderRadius: 6, padding: '2px 6px' }}>
            <AlertTriangle size={11} color="#f59e0b" />
          </div>
        )}
      </div>
      <div style={{ padding: '10px 12px' }}>
        <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#f1f5f9', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{nodeData.title || 'Untitled'}</p>
        <div style={{ marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          {nodeData.assignee && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: 6, padding: '2px 7px', fontSize: 11, color: '#93c5fd' }}>
              <User size={10} />{nodeData.assignee}
            </span>
          )}
          {nodeData.dueDate && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'rgba(100,116,139,0.1)', border: '1px solid rgba(100,116,139,0.2)', borderRadius: 6, padding: '2px 7px', fontSize: 11, color: '#64748b' }}>
              <Calendar size={10} />{nodeData.dueDate}
            </span>
          )}
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} style={{ width: 10, height: 10, background: '#3b82f6', border: '2px solid #09111f', bottom: -6 }} />
    </div>
  );
};
export default TaskNode;
