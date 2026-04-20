import React, { useState } from 'react';
import { X, Play, AlertCircle, CheckCircle2, AlertTriangle, XCircle, Loader2 } from 'lucide-react';
import { useWorkflowStore } from '../../store/workflowStore';
import { simulateWorkflow } from '../../api/mockApi';
import type { SimulationStep } from '../../types/workflow';

interface Props {
  onClose: () => void;
}

const SimulationPanel: React.FC<Props> = ({ onClose }) => {
  const { nodes, edges, validationErrors } = useWorkflowStore();
  const [isRunning, setIsRunning] = useState(false);
  const [steps, setSteps] = useState<SimulationStep[]>([]);
  const [done, setDone] = useState(false);

  const errors = validationErrors.filter((e) => e.severity === 'error');
  const warnings = validationErrors.filter((e) => e.severity === 'warning');

  const runSimulation = async () => {
    setIsRunning(true);
    setSteps([]);
    setDone(false);
    try {
      const results = await simulateWorkflow({ nodes, edges });
      for (const step of results) {
        await new Promise<void>((r) => setTimeout(r, 300));
        setSteps((prev) => [...prev, step]);
      }
    } finally {
      setIsRunning(false);
      setDone(true);
    }
  };

  const hasFailed = steps.some((s) => s.status === 'error');

  return (
    <div className="fixed inset-0 z-50 flex justify-end" style={{ background: 'rgba(0,0,0,0.6)' }}>
      <div
        id="simulation-panel"
        className="w-96 h-full flex flex-col border-l border-slate-700 shadow-2xl"
        style={{ background: '#0f1117' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
            <Play size={16} className="text-blue-400" />
            Workflow Simulation
          </h2>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-200 p-1 rounded hover:bg-slate-800 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-5">
          {/* Validation */}
          {(errors.length > 0 || warnings.length > 0) && (
            <div className="border border-slate-700 rounded-lg p-4 space-y-2" style={{ background: '#1a1d27' }}>
              <p className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                <AlertCircle size={13} /> Validation
              </p>
              {errors.map((e, i) => (
                <p key={i} className="text-xs text-red-400 flex items-start gap-1.5">
                  <XCircle size={12} className="mt-0.5 shrink-0" />{e.message}
                </p>
              ))}
              {warnings.map((e, i) => (
                <p key={i} className="text-xs text-amber-400 flex items-start gap-1.5">
                  <AlertTriangle size={12} className="mt-0.5 shrink-0" />{e.message}
                </p>
              ))}
            </div>
          )}

          {/* Run Button */}
          <button
            id="run-simulation-btn"
            onClick={runSimulation}
            disabled={isRunning || errors.length > 0}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all"
            style={{
              background: errors.length > 0 ? '#1e2130' : '#2563eb',
              color: errors.length > 0 ? '#4b5563' : '#fff',
              cursor: isRunning || errors.length > 0 ? 'not-allowed' : 'pointer',
            }}
          >
            {isRunning ? (
              <><Loader2 size={15} className="animate-spin" /> Simulating...</>
            ) : (
              <><Play size={15} /> Run Simulation</>
            )}
          </button>

          {/* Timeline */}
          {steps.length > 0 && (
            <div className="relative">
              <div className="absolute left-4 top-0 bottom-0 w-px bg-slate-800" />
              <div className="space-y-4">
                {steps.map((step, i) => (
                  <div key={i} className="flex gap-3 pl-2">
                    <div className="shrink-0 mt-0.5 z-10 rounded-full border-2 p-0.5"
                      style={{ background: '#0f1117', borderColor: step.status === 'success' ? '#22c55e' : step.status === 'warning' ? '#f59e0b' : '#ef4444' }}>
                      {step.status === 'success' && <CheckCircle2 size={14} className="text-green-500" />}
                      {step.status === 'warning' && <AlertTriangle size={14} className="text-amber-500" />}
                      {step.status === 'error' && <XCircle size={14} className="text-red-500" />}
                    </div>
                    <div
                      className="flex-1 rounded-lg p-3 border border-slate-800"
                      style={{ background: '#1a1d27' }}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <span className="text-sm font-medium text-slate-100">{step.title}</span>
                        <span className="text-[10px] text-slate-600 ml-2 shrink-0">
                          {new Date(step.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded"
                          style={{ background: '#2d3748', color: '#94a3b8' }}>
                          {step.nodeType}
                        </span>
                        <span className="text-xs text-slate-400">{step.message}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Final Status */}
          {done && (
            <div
              className="text-center py-4 px-5 rounded-lg border text-sm font-semibold"
              style={{
                background: hasFailed ? 'rgba(239,68,68,0.1)' : 'rgba(34,197,94,0.1)',
                borderColor: hasFailed ? 'rgba(239,68,68,0.3)' : 'rgba(34,197,94,0.3)',
                color: hasFailed ? '#f87171' : '#4ade80',
              }}
            >
              {hasFailed ? '❌ Simulation encountered errors' : '✅ Simulation completed successfully!'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SimulationPanel;
