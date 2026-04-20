import React from 'react';
import { PlayCircle, ClipboardList, UserCheck, Zap, Flag, GripVertical } from 'lucide-react';
import { useWorkflowStore } from '../../store/workflowStore';
import type { NodeType } from '../../types/workflow';

const PALETTE = [
  { type: 'start' as NodeType, label: 'Start Node', desc: 'Workflow entry point', Icon: PlayCircle, color: '#22c55e', bg: 'rgba(34,197,94,0.08)', border: 'rgba(34,197,94,0.2)' },
  { type: 'task' as NodeType, label: 'Task Node', desc: 'Human task or action', Icon: ClipboardList, color: '#3b82f6', bg: 'rgba(59,130,246,0.08)', border: 'rgba(59,130,246,0.2)' },
  { type: 'approval' as NodeType, label: 'Approval Node', desc: 'Manager / HR approval', Icon: UserCheck, color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.2)' },
  { type: 'automatedStep' as NodeType, label: 'Automated Step', desc: 'System-triggered action', Icon: Zap, color: '#a855f7', bg: 'rgba(168,85,247,0.08)', border: 'rgba(168,85,247,0.2)' },
  { type: 'end' as NodeType, label: 'End Node', desc: 'Workflow completion', Icon: Flag, color: '#ef4444', bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.2)' },
];

const NodePalette: React.FC = () => {
  const nodes = useWorkflowStore(s => s.nodes);

  const countByType = (type: NodeType) => nodes.filter(n => n.data.nodeType === type).length;

  const onDragStart = (e: React.DragEvent, type: string) => {
    e.dataTransfer.setData('application/reactflow', type);
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div style={{ width: 220, background: '#060910', borderRight: '1px solid #111827', display: 'flex', flexDirection: 'column', flexShrink: 0, overflowY: 'auto' }}>
      <div style={{ padding: '16px 14px 10px' }}>
        <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: '#374151', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Components</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '0 10px 16px' }}>
        {PALETTE.map(({ type, label, desc, Icon, color, bg, border }) => {
          const count = countByType(type);
          return (
            <div
              id={`palette-${type}`}
              key={type}
              draggable
              onDragStart={(e) => onDragStart(e, type)}
              style={{
                background: bg,
                border: `1px solid ${border}`,
                borderRadius: 12,
                padding: '10px 12px',
                cursor: 'grab',
                userSelect: 'none',
                transition: 'transform 0.1s, box-shadow 0.1s',
                position: 'relative',
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)';
                (e.currentTarget as HTMLElement).style.boxShadow = `0 6px 20px rgba(0,0,0,0.4)`;
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
                (e.currentTarget as HTMLElement).style.boxShadow = 'none';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <div style={{ background: `${color}22`, padding: '5px', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={14} color={color} />
                </div>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#e2e8f0', flex: 1 }}>{label}</span>
                {count > 0 && (
                  <span style={{ fontSize: 10, fontWeight: 700, color, background: `${color}22`, borderRadius: 99, padding: '1px 6px', minWidth: 18, textAlign: 'center' }}>{count}</span>
                )}
              </div>
              <p style={{ margin: 0, fontSize: 11, color: '#4b5563', paddingLeft: 34 }}>{desc}</p>
              <GripVertical size={12} color="#1f2937" style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)' }} />
            </div>
          );
        })}
      </div>

      <div style={{ margin: '0 10px 16px', padding: '10px 12px', background: '#080c15', border: '1px dashed #1a2235', borderRadius: 12 }}>
        <p style={{ margin: 0, fontSize: 11, color: '#374151', textAlign: 'center', lineHeight: 1.5 }}>
          Drag components onto the canvas to build your workflow
        </p>
      </div>

      {/* Workflow Stats */}
      <div style={{ margin: '0 10px 16px', padding: '10px 12px', background: '#080c15', border: '1px solid #111827', borderRadius: 12 }}>
        <p style={{ margin: '0 0 8px', fontSize: 10, fontWeight: 700, color: '#374151', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Workflow Stats</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {PALETTE.map(({ type, label, Icon, color }) => {
            const count = countByType(type);
            if (count === 0) return null;
            return (
              <div key={type} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Icon size={11} color={color} />
                <span style={{ fontSize: 11, color: '#6b7280', flex: 1 }}>{label}</span>
                <span style={{ fontSize: 11, fontWeight: 600, color }}>{count}</span>
              </div>
            );
          })}
          {nodes.length === 0 && <p style={{ margin: 0, fontSize: 11, color: '#374151' }}>No nodes yet</p>}
        </div>
      </div>
    </div>
  );
};

export default NodePalette;
