import React from 'react';
import { Handle, Position } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';
import { PlayCircle, AlertTriangle } from 'lucide-react';
import type { StartNodeData } from '../../types/workflow';
import { useWorkflowStore } from '../../store/workflowStore';

export const StartNode: React.FC<NodeProps> = ({ id, data, selected }) => {
  const validationErrors = useWorkflowStore(s => s.validationErrors);
  const nodeData = data as unknown as StartNodeData;
  const error = validationErrors.find(e => e.nodeId === id);

  return (
    <div style={{
      background: selected ? '#0d1f0f' : '#0a1a0c',
      border: `2px solid ${selected ? '#22c55e' : error ? '#f59e0b' : '#166534'}`,
      borderRadius: 14,
      width: 220,
      boxShadow: selected
        ? '0 0 0 3px rgba(34,197,94,0.2), 0 8px 24px rgba(0,0,0,0.5)'
        : '0 4px 16px rgba(0,0,0,0.4)',
      transition: 'all 0.15s',
    }}>
      <div style={{ background: 'rgba(34,197,94,0.08)', borderBottom: '1px solid rgba(34,197,94,0.15)', borderRadius: '12px 12px 0 0', padding: '10px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ background: 'rgba(34,197,94,0.2)', borderRadius: 8, padding: '4px 6px', display: 'flex' }}>
            <PlayCircle size={14} color="#22c55e" />
          </div>
          <span style={{ fontSize: 10, fontWeight: 700, color: '#22c55e', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Start</span>
        </div>
        {error && (
          <div title={error.message} style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'rgba(245,158,11,0.15)', borderRadius: 6, padding: '2px 6px' }}>
            <AlertTriangle size={11} color="#f59e0b" />
            <span style={{ fontSize: 10, color: '#f59e0b' }}>Warning</span>
          </div>
        )}
      </div>
      <div style={{ padding: '10px 12px' }}>
        <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#f1f5f9', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{nodeData.title || 'Untitled'}</p>
        {nodeData.metadata && nodeData.metadata.length > 0 && (
          <p style={{ margin: '4px 0 0', fontSize: 11, color: '#475569' }}>{nodeData.metadata.length} metadata field{nodeData.metadata.length !== 1 ? 's' : ''}</p>
        )}
      </div>
      <Handle type="source" position={Position.Bottom} style={{ width: 10, height: 10, background: '#22c55e', border: '2px solid #0a1a0c', bottom: -6 }} />
    </div>
  );
};
export default StartNode;
