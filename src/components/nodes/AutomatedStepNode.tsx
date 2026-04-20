import React from 'react';
import { Handle, Position } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';
import { Zap, AlertTriangle } from 'lucide-react';
import type { AutomatedStepNodeData } from '../../types/workflow';
import { useWorkflowStore } from '../../store/workflowStore';

export const AutomatedStepNode: React.FC<NodeProps> = ({ id, data, selected }) => {
  const validationErrors = useWorkflowStore(s => s.validationErrors);
  const nodeData = data as unknown as AutomatedStepNodeData;
  const error = validationErrors.find(e => e.nodeId === id);

  return (
    <div style={{
      background: selected ? '#120d1f' : '#0d0917',
      border: `2px solid ${selected ? '#a855f7' : error ? '#f59e0b' : '#4c1d95'}`,
      borderRadius: 14, width: 220,
      boxShadow: selected ? '0 0 0 3px rgba(168,85,247,0.2), 0 8px 24px rgba(0,0,0,0.5)' : '0 4px 16px rgba(0,0,0,0.4)',
      transition: 'all 0.15s',
    }}>
      <Handle type="target" position={Position.Top} style={{ width: 10, height: 10, background: '#a855f7', border: '2px solid #0d0917', top: -6 }} />
      <div style={{ background: 'rgba(168,85,247,0.08)', borderBottom: '1px solid rgba(168,85,247,0.15)', borderRadius: '12px 12px 0 0', padding: '10px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ background: 'rgba(168,85,247,0.2)', borderRadius: 8, padding: '4px 6px', display: 'flex' }}>
            <Zap size={14} color="#a855f7" />
          </div>
          <span style={{ fontSize: 10, fontWeight: 700, color: '#a855f7', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Automated</span>
        </div>
        {error && <AlertTriangle size={13} color="#f59e0b" />}
      </div>
      <div style={{ padding: '10px 12px' }}>
        <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#f1f5f9', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{nodeData.title || 'Untitled'}</p>
        {nodeData.actionId ? (
          <span style={{ display: 'inline-flex', alignItems: 'center', marginTop: 5, background: 'rgba(168,85,247,0.12)', border: '1px solid rgba(168,85,247,0.2)', borderRadius: 6, padding: '2px 7px', fontSize: 11, color: '#c084fc', fontFamily: 'monospace' }}>
            ⚡ {nodeData.actionId}
          </span>
        ) : (
          <p style={{ margin: '4px 0 0', fontSize: 11, color: '#6b21a8' }}>No action selected</p>
        )}
      </div>
      <Handle type="source" position={Position.Bottom} style={{ width: 10, height: 10, background: '#a855f7', border: '2px solid #0d0917', bottom: -6 }} />
    </div>
  );
};
export default AutomatedStepNode;
