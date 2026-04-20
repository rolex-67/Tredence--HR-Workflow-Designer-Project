import React from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import TopBar from './components/ui/TopBar';
import NodePalette from './components/canvas/NodePalette';
import WorkflowCanvas from './components/canvas/WorkflowCanvas';
import NodeFormPanel from './components/forms/NodeFormPanel';
import { useWorkflowStore } from './store/workflowStore';

function App() {
  const { validateWorkflow } = useWorkflowStore();

  // Run validation on mount
  React.useEffect(() => {
    validateWorkflow();
  }, [validateWorkflow]);

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-900 text-white overflow-hidden">
      <TopBar />
      <div className="flex flex-row flex-1 overflow-hidden">
        <NodePalette />
        <div className="flex-1 relative">
          <ReactFlowProvider>
            <WorkflowCanvas />
          </ReactFlowProvider>
        </div>
        <NodeFormPanel />
      </div>
    </div>
  );
}

export default App;
