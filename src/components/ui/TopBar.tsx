import React, { useState, useRef, useEffect } from 'react';
import {
  Play, Download, Upload, CheckCircle, AlertTriangle,
  Undo2, Redo2, LayoutDashboard, Search, X, XCircle
} from 'lucide-react';
import { useWorkflowStore } from '../../store/workflowStore';
import SimulationPanel from '../sandbox/SimulationPanel';

const TopBar: React.FC = () => {
  const {
    validationErrors, exportWorkflow, importWorkflow,
    undo, redo, past, future,
    applyAutoLayout, setSearchQuery, searchQuery, nodes,
  } = useWorkflowStore();

  const [showSim, setShowSim] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const errors = validationErrors.filter(e => e.severity === 'error').length;
  const warnings = validationErrors.filter(e => e.severity === 'warning').length;

  const handleExport = () => {
    const blob = new Blob([exportWorkflow()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'workflow.json';
    a.click();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => importWorkflow(ev.target?.result as string);
    reader.readAsText(file);
    e.target.value = '';
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const ctrl = e.ctrlKey || e.metaKey;
      if (ctrl && e.key === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
      if (ctrl && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) { e.preventDefault(); redo(); }
      if (ctrl && e.key === 'f') { e.preventDefault(); setShowSearch(true); setTimeout(() => searchRef.current?.focus(), 50); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [undo, redo]);

  const matchCount = searchQuery
    ? nodes.filter(n => String(n.data.title).toLowerCase().includes(searchQuery.toLowerCase())).length
    : 0;

  return (
    <>
      <div
        id="top-bar"
        style={{ background: '#080b10', borderBottom: '1px solid #1a2235', zIndex: 20 }}
        className="h-14 flex items-center justify-between px-4 shrink-0 shadow-lg"
      >
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' }}>
            <Play size={16} className="text-white ml-0.5" />
          </div>
          <div>
            <h1 className="font-bold text-sm text-white leading-none">HR Workflow Designer</h1>
            <p className="text-[10px] leading-none mt-0.5" style={{ color: '#475569' }}>Visual Workflow Builder</p>
          </div>
        </div>

        {/* Center: Search */}
        <div className="flex-1 flex justify-center px-8">
          {showSearch ? (
            <div className="flex items-center gap-2 w-full max-w-xs">
              <div className="flex-1 flex items-center gap-2 rounded-lg px-3 py-1.5" style={{ background: '#1a2235', border: '1px solid #2d3d55' }}>
                <Search size={13} style={{ color: '#475569' }} />
                <input
                  ref={searchRef}
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search nodes..."
                  className="bg-transparent outline-none text-sm text-slate-200 w-full placeholder-slate-600"
                />
                {searchQuery && (
                  <span className="text-[10px] text-slate-500">{matchCount} found</span>
                )}
              </div>
              <button
                onClick={() => { setShowSearch(false); setSearchQuery(''); }}
                className="text-slate-600 hover:text-slate-300 p-1"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <button
              onClick={() => { setShowSearch(true); setTimeout(() => searchRef.current?.focus(), 50); }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs transition-colors"
              style={{ color: '#475569', background: '#111520', border: '1px solid #1a2235' }}
            >
              <Search size={13} />
              Search nodes
              <kbd className="ml-1 text-[10px] px-1 rounded" style={{ background: '#1a2235', color: '#334155' }}>Ctrl+F</kbd>
            </button>
          )}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {/* Validation Badge */}
          <div
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium"
            style={{
              background: errors > 0 ? 'rgba(239,68,68,0.1)' : warnings > 0 ? 'rgba(245,158,11,0.1)' : 'rgba(34,197,94,0.1)',
              border: `1px solid ${errors > 0 ? 'rgba(239,68,68,0.3)' : warnings > 0 ? 'rgba(245,158,11,0.3)' : 'rgba(34,197,94,0.3)'}`,
              color: errors > 0 ? '#f87171' : warnings > 0 ? '#fbbf24' : '#4ade80',
            }}
          >
            {errors > 0 ? <XCircle size={13} /> : warnings > 0 ? <AlertTriangle size={13} /> : <CheckCircle size={13} />}
            {errors > 0 ? `${errors} Error${errors > 1 ? 's' : ''}` : warnings > 0 ? `${warnings} Warning${warnings > 1 ? 's' : ''}` : 'Valid'}
          </div>

          {/* Divider */}
          <div className="w-px h-6 mx-1" style={{ background: '#1a2235' }} />

          {/* Undo / Redo */}
          <button
            id="undo-btn"
            onClick={undo}
            disabled={past.length === 0}
            title="Undo (Ctrl+Z)"
            className="p-2 rounded-lg transition-colors disabled:opacity-30"
            style={{ color: past.length > 0 ? '#94a3b8' : '#334155', background: 'transparent' }}
            onMouseEnter={e => (e.currentTarget.style.background = '#1a2235')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            <Undo2 size={16} />
          </button>
          <button
            id="redo-btn"
            onClick={redo}
            disabled={future.length === 0}
            title="Redo (Ctrl+Y)"
            className="p-2 rounded-lg transition-colors disabled:opacity-30"
            style={{ color: future.length > 0 ? '#94a3b8' : '#334155', background: 'transparent' }}
            onMouseEnter={e => (e.currentTarget.style.background = '#1a2235')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            <Redo2 size={16} />
          </button>

          {/* Auto Layout */}
          <button
            id="auto-layout-btn"
            onClick={applyAutoLayout}
            title="Auto-arrange nodes"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-colors"
            style={{ color: '#94a3b8', background: '#111520', border: '1px solid #1a2235' }}
            onMouseEnter={e => { e.currentTarget.style.background = '#1a2235'; e.currentTarget.style.color = '#e2e8f0'; }}
            onMouseLeave={e => { e.currentTarget.style.background = '#111520'; e.currentTarget.style.color = '#94a3b8'; }}
          >
            <LayoutDashboard size={14} />
            Layout
          </button>

          {/* Export */}
          <button
            id="export-btn"
            onClick={handleExport}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-colors"
            style={{ color: '#94a3b8', background: '#111520', border: '1px solid #1a2235' }}
            onMouseEnter={e => { e.currentTarget.style.background = '#1a2235'; e.currentTarget.style.color = '#e2e8f0'; }}
            onMouseLeave={e => { e.currentTarget.style.background = '#111520'; e.currentTarget.style.color = '#94a3b8'; }}
          >
            <Download size={14} />
            Export
          </button>

          {/* Import */}
          <button
            id="import-btn"
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-colors"
            style={{ color: '#94a3b8', background: '#111520', border: '1px solid #1a2235' }}
            onMouseEnter={e => { e.currentTarget.style.background = '#1a2235'; e.currentTarget.style.color = '#e2e8f0'; }}
            onMouseLeave={e => { e.currentTarget.style.background = '#111520'; e.currentTarget.style.color = '#94a3b8'; }}
          >
            <Upload size={14} />
            Import
          </button>
          <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={handleImport} />

          {/* Test Workflow */}
          <button
            id="test-workflow-btn"
            onClick={() => setShowSim(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white transition-all"
            style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)', boxShadow: '0 2px 12px rgba(99,102,241,0.4)' }}
            onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 4px 20px rgba(99,102,241,0.6)')}
            onMouseLeave={e => (e.currentTarget.style.boxShadow = '0 2px 12px rgba(99,102,241,0.4)')}
          >
            <Play size={14} />
            Test Workflow
          </button>
        </div>
      </div>

      {showSim && <SimulationPanel onClose={() => setShowSim(false)} />}
    </>
  );
};

export default TopBar;
