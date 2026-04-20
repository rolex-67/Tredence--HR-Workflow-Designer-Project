import React from 'react';
import { Handle, Position } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';
import { Flag, CheckSquare, AlertTriangle } from 'lucide-react';
import type { EndNodeData } from '../../types/workflow';
import { useWorkflowStore } from '../../store/workflowStore';

export const EndNode: React.FC<NodeProps> = ({ id, data, selected }) => {
  const validationErrors = useWorkflowStore(s => s.validationErrors);
  const nodeData = data as unknown as EndNodeData;
  const error = validationErrors.find(e => e.nodeId === id);

  return (
    <div style={{
      background: selected ? '#180a0a' : '#120808',
      border: `2px solid ${selected ? '#ef4444' : error ? '#f59e0b' : '#7f1d1d'}`,
      borderRadius: 14, width: 220,
      boxShadow: selected ? '0 0 0 3px rgba(239,68,68,0.2), 0 8px 24px rgba(0,0,0,0.5)' : '0 4px 16px rgba(0,0,0,0.4)',
      transition: 'all 0.15s',
    }}>
      <Handle type="target" position={Position.Top} style={{ width: 10, height: 10, background: '#ef4444', border: '2px solid #120808', top: -6 }} />
      <div style={{ background: 'rgba(239,68,68,0.08)', borderBottom: '1px solid rgba(239,68,68,0.15)', borderRadius: '12px 12px 0 0', padding: '10px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ background: 'rgba(239,68,68,0.2)', borderRadius: 8, padding: '4px 6px', display: 'flex' }}>
            <Flag size={14} color="#ef4444" />
          </div>
          <span style={{ fontSize: 10, fontWeight: 700, color: '#ef4444', textTransform: 'uppercase', letterSpacing: '0.08em' }}>End</span>
        </div>
        {error && <AlertTriangle size={13} color="#f59e0b" />}
      </div>
      <div style={{ padding: '10px 12px' }}>
        <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#f1f5f9', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{nodeData.title || 'Untitled'}</p>
        {nodeData.endMessage && (
          <p style={{ margin: '4px 0 0', fontSize: 11, color: '#6b7280', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{nodeData.endMessage}</p>
        )}
        {nodeData.summaryFlag && (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 5, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 6, padding: '2px 7px', fontSize: 11, color: '#fca5a5' }}>
            <CheckSquare size={10} /> Summary Report
          </span>
        )}
      </div>
    </div>
  );
};
export default EndNode;
