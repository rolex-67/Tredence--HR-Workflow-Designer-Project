import { create } from 'zustand';
import { applyNodeChanges, applyEdgeChanges, addEdge } from '@xyflow/react';
import type { Node, Edge, NodeChange, EdgeChange, Connection } from '@xyflow/react';
import type { NodeData, ValidationError } from '../types/workflow';

type WorkflowNode = Node<NodeData>;
type WorkflowEdge = Edge;

type HistoryEntry = { nodes: WorkflowNode[]; edges: WorkflowEdge[] };

interface WorkflowStore {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  selectedNodeId: string | null;
  validationErrors: ValidationError[];
  searchQuery: string;

  // History for undo/redo
  past: HistoryEntry[];
  future: HistoryEntry[];

  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;

  setNodes: (nodes: WorkflowNode[]) => void;
  setEdges: (edges: WorkflowEdge[]) => void;
  addNode: (node: WorkflowNode) => void;
  updateNodeData: (nodeId: string, data: Partial<NodeData>) => void;
  deleteNode: (nodeId: string) => void;
  selectNode: (nodeId: string | null) => void;
  setSearchQuery: (query: string) => void;
  validateWorkflow: () => ValidationError[];
  exportWorkflow: () => string;
  importWorkflow: (json: string) => void;
  undo: () => void;
  redo: () => void;
  pushHistory: () => void;
  applyAutoLayout: () => void;
}

const edgeStyle = { stroke: '#3b82f6', strokeWidth: 2 };

const initialNodes: WorkflowNode[] = [
  { id: 'start-1', type: 'start', position: { x: 350, y: 60 }, data: { nodeType: 'start', title: 'Onboarding Start', metadata: [] } },
  { id: 'task-1', type: 'task', position: { x: 350, y: 220 }, data: { nodeType: 'task', title: 'Collect Documents', description: 'Gather all onboarding documents from the new hire.', assignee: 'HR Team', dueDate: '', customFields: [] } },
  { id: 'approval-1', type: 'approval', position: { x: 350, y: 390 }, data: { nodeType: 'approval', title: 'Manager Approval', approverRole: 'Manager', autoApproveThreshold: 80 } },
  { id: 'auto-1', type: 'automatedStep', position: { x: 350, y: 560 }, data: { nodeType: 'automatedStep', title: 'Send Welcome Email', actionId: 'send_email', actionParams: {} } },
  { id: 'end-1', type: 'end', position: { x: 350, y: 720 }, data: { nodeType: 'end', title: 'Onboarding Complete', endMessage: 'Employee successfully onboarded.', summaryFlag: true } },
];

const initialEdges: WorkflowEdge[] = [
  { id: 'e1-2', source: 'start-1', target: 'task-1', animated: true, style: edgeStyle },
  { id: 'e2-3', source: 'task-1', target: 'approval-1', animated: true, style: edgeStyle },
  { id: 'e3-4', source: 'approval-1', target: 'auto-1', animated: true, style: edgeStyle },
  { id: 'e4-5', source: 'auto-1', target: 'end-1', animated: true, style: edgeStyle },
];

// Simple dagre-like auto layout using layered positioning
function computeLayout(nodes: WorkflowNode[], edges: WorkflowEdge[]): WorkflowNode[] {
  // Build adjacency list
  const inDegree = new Map<string, number>();
  const adj = new Map<string, string[]>();
  nodes.forEach((n) => { inDegree.set(n.id, 0); adj.set(n.id, []); });
  edges.forEach((e) => {
    adj.get(e.source)?.push(e.target);
    inDegree.set(e.target, (inDegree.get(e.target) || 0) + 1);
  });

  // Kahn's topological sort + layer assignment
  const layers = new Map<string, number>();
  const queue: string[] = [];
  inDegree.forEach((deg, id) => { if (deg === 0) queue.push(id); });

  while (queue.length > 0) {
    const curr = queue.shift()!;
    const currLayer = layers.get(curr) || 0;
    for (const neighbor of adj.get(curr) || []) {
      const newLayer = currLayer + 1;
      if (!layers.has(neighbor) || layers.get(neighbor)! < newLayer) layers.set(neighbor, newLayer);
      inDegree.set(neighbor, (inDegree.get(neighbor) || 1) - 1);
      if (inDegree.get(neighbor) === 0) queue.push(neighbor);
    }
  }

  // Group by layer
  const layerGroups = new Map<number, string[]>();
  nodes.forEach((n) => {
    const layer = layers.get(n.id) ?? 0;
    if (!layerGroups.has(layer)) layerGroups.set(layer, []);
    layerGroups.get(layer)!.push(n.id);
  });

  const nodeWidth = 240;
  const nodeHeight = 120;
  const hGap = 60;
  const vGap = 80;

  const positions = new Map<string, { x: number; y: number }>();
  const sortedLayers = Array.from(layerGroups.keys()).sort((a, b) => a - b);

  sortedLayers.forEach((layer) => {
    const ids = layerGroups.get(layer)!;
    const totalW = ids.length * nodeWidth + (ids.length - 1) * hGap;
    const startX = -totalW / 2 + nodeWidth / 2;
    ids.forEach((id, i) => {
      positions.set(id, { x: startX + i * (nodeWidth + hGap), y: layer * (nodeHeight + vGap) });
    });
  });

  return nodes.map((n) => ({ ...n, position: positions.get(n.id) || n.position }));
}

export const useWorkflowStore = create<WorkflowStore>((set, get) => ({
  nodes: initialNodes,
  edges: initialEdges,
  selectedNodeId: null,
  validationErrors: [],
  searchQuery: '',
  past: [],
  future: [],

  pushHistory: () => {
    const { nodes, edges, past } = get();
    set({ past: [...past.slice(-30), { nodes: [...nodes], edges: [...edges] }], future: [] });
  },

  undo: () => {
    const { past, nodes, edges, future } = get();
    if (past.length === 0) return;
    const prev = past[past.length - 1];
    set({ nodes: prev.nodes, edges: prev.edges, past: past.slice(0, -1), future: [{ nodes, edges }, ...future.slice(0, 29)] });
    get().validateWorkflow();
  },

  redo: () => {
    const { future, nodes, edges, past } = get();
    if (future.length === 0) return;
    const next = future[0];
    set({ nodes: next.nodes, edges: next.edges, future: future.slice(1), past: [...past, { nodes, edges }] });
    get().validateWorkflow();
  },

  onNodesChange: (changes: NodeChange[]) => {
    // Only push history for meaningful changes (not just selection/position)
    const significantChange = changes.some(c => c.type === 'remove' || c.type === 'add');
    if (significantChange) get().pushHistory();
    set({ nodes: applyNodeChanges(changes, get().nodes) as WorkflowNode[] });
    get().validateWorkflow();
  },

  onEdgesChange: (changes: EdgeChange[]) => {
    const significantChange = changes.some(c => c.type === 'remove' || c.type === 'add');
    if (significantChange) get().pushHistory();
    set({ edges: applyEdgeChanges(changes, get().edges) });
    get().validateWorkflow();
  },

  onConnect: (connection: Connection) => {
    get().pushHistory();
    set({ edges: addEdge({ ...connection, animated: true, style: edgeStyle }, get().edges) });
    get().validateWorkflow();
  },

  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),

  addNode: (node) => {
    get().pushHistory();
    set({ nodes: [...get().nodes, node] });
    get().validateWorkflow();
  },

  updateNodeData: (nodeId, data) =>
    set({
      nodes: get().nodes.map((n) =>
        n.id === nodeId ? { ...n, data: { ...n.data, ...data } as NodeData } : n
      ),
    }),

  deleteNode: (nodeId) => {
    get().pushHistory();
    set({
      nodes: get().nodes.filter((n) => n.id !== nodeId),
      edges: get().edges.filter((e) => e.source !== nodeId && e.target !== nodeId),
      selectedNodeId: get().selectedNodeId === nodeId ? null : get().selectedNodeId,
    });
    get().validateWorkflow();
  },

  selectNode: (nodeId) => set({ selectedNodeId: nodeId }),
  setSearchQuery: (query) => set({ searchQuery: query }),

  validateWorkflow: () => {
    const { nodes, edges } = get();
    const errors: ValidationError[] = [];

    const startNodes = nodes.filter((n) => n.data.nodeType === 'start');
    if (startNodes.length === 0) errors.push({ severity: 'error', message: 'Workflow must have a Start node.' });
    if (startNodes.length > 1) errors.push({ severity: 'error', message: 'Only one Start node allowed.' });

    const endNodes = nodes.filter((n) => n.data.nodeType === 'end');
    if (endNodes.length === 0) errors.push({ severity: 'warning', message: 'Workflow needs at least one End node.' });

    nodes.forEach((n) => {
      const connected = edges.some((e) => e.source === n.id || e.target === n.id);
      if (!connected && nodes.length > 1) {
        errors.push({ nodeId: n.id, severity: 'warning', message: `"${n.data.title}" is orphaned (no connections).` });
      }
      if (n.data.nodeType !== 'start' && n.data.nodeType !== 'end') {
        const hasIncoming = edges.some((e) => e.target === n.id);
        const hasOutgoing = edges.some((e) => e.source === n.id);
        if (connected && !hasIncoming) errors.push({ nodeId: n.id, severity: 'warning', message: `"${n.data.title}" has no incoming connections.` });
        if (connected && !hasOutgoing) errors.push({ nodeId: n.id, severity: 'warning', message: `"${n.data.title}" has no outgoing connections.` });
      }
    });

    set({ validationErrors: errors });
    return errors;
  },

  exportWorkflow: () => JSON.stringify({ nodes: get().nodes, edges: get().edges }, null, 2),

  importWorkflow: (json: string) => {
    try {
      const data = JSON.parse(json);
      if (data.nodes && data.edges) {
        get().pushHistory();
        set({ nodes: data.nodes, edges: data.edges, selectedNodeId: null });
        get().validateWorkflow();
      }
    } catch (e) {
      console.error('Failed to parse workflow JSON', e);
    }
  },

  applyAutoLayout: () => {
    get().pushHistory();
    const layouted = computeLayout(get().nodes, get().edges);
    set({ nodes: layouted });
  },
}));
