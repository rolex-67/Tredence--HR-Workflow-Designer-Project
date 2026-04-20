import React from 'react';
import { Handle, Position } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';
import { UserCheck, AlertTriangle, Shield } from 'lucide-react';
import type { ApprovalNodeData } from '../../types/workflow';
import { useWorkflowStore } from '../../store/workflowStore';

export const ApprovalNode: React.FC<NodeProps> = ({ id, data, selected }) => {
  const validationErrors = useWorkflowStore(s => s.validationErrors);
  const nodeData = data as unknown as ApprovalNodeData;
  const error = validationErrors.find(e => e.nodeId === id);
  const threshold = nodeData.autoApproveThreshold ?? 80;

  return (
    <div style={{
      background: selected ? '#1a1300' : '#130f00',
      border: `2px solid ${selected ? '#f59e0b' : error ? '#f59e0b' : '#78350f'}`,
      borderRadius: 14, width: 220,
      boxShadow: selected ? '0 0 0 3px rgba(245,158,11,0.2), 0 8px 24px rgba(0,0,0,0.5)' : '0 4px 16px rgba(0,0,0,0.4)',
      transition: 'all 0.15s',
    }}>
      <Handle type="target" position={Position.Top} style={{ width: 10, height: 10, background: '#f59e0b', border: '2px solid #130f00', top: -6 }} />
      <div style={{ background: 'rgba(245,158,11,0.08)', borderBottom: '1px solid rgba(245,158,11,0.15)', borderRadius: '12px 12px 0 0', padding: '10px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ background: 'rgba(245,158,11,0.2)', borderRadius: 8, padding: '4px 6px', display: 'flex' }}>
            <UserCheck size={14} color="#f59e0b" />
          </div>
          <span style={{ fontSize: 10, fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Approval</span>
        </div>
        {error && <AlertTriangle size={13} color="#f59e0b" />}
      </div>
      <div style={{ padding: '10px 12px' }}>
        <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#f1f5f9', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{nodeData.title || 'Untitled'}</p>
        <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 6, padding: '2px 7px', fontSize: 11, color: '#fbbf24' }}>
            <Shield size={10} />{nodeData.approverRole || 'Manager'}
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2 }}>
            <span style={{ fontSize: 10, color: '#78716c' }}>Auto-approve</span>
            <div style={{ width: 48, height: 3, background: '#1c1a0a', borderRadius: 4, overflow: 'hidden' }}>
              <div style={{ width: `${threshold}%`, height: '100%', background: '#f59e0b', borderRadius: 4 }} />
            </div>
          </div>
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} style={{ width: 10, height: 10, background: '#f59e0b', border: '2px solid #130f00', bottom: -6 }} />
    </div>
  );
};
export default ApprovalNode;
