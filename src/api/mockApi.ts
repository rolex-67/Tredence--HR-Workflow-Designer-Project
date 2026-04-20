import type { Node, Edge } from '@xyflow/react';
import type { NodeData, SimulationStep } from '../types/workflow';

export type AutomationAction = {
  id: string;
  label: string;
  params: string[];
};

export type WorkflowGraph = {
  nodes: Node<NodeData>[];
  edges: Edge[];
};

// GET /automations
export const getAutomations = async (): Promise<AutomationAction[]> => [
  { id: 'send_email', label: 'Send Email', params: ['to', 'subject', 'body'] },
  { id: 'generate_doc', label: 'Generate Document', params: ['template', 'recipient'] },
  { id: 'slack_notify', label: 'Slack Notification', params: ['channel', 'message'] },
  { id: 'create_ticket', label: 'Create JIRA Ticket', params: ['project', 'summary', 'assignee'] },
  { id: 'update_hris', label: 'Update HRIS Record', params: ['employeeId', 'field', 'value'] },
];

const delay = (ms: number) => new Promise<void>((res) => setTimeout(res, ms));

// POST /simulate
export const simulateWorkflow = async (workflow: WorkflowGraph): Promise<SimulationStep[]> => {
  const { nodes, edges } = workflow;
  const steps: SimulationStep[] = [];

  const startNode = nodes.find((n) => n.data.nodeType === 'start');
  if (!startNode) {
    steps.push({
      nodeId: '__validation__',
      nodeType: 'start',
      title: 'Validation',
      status: 'error',
      message: 'No Start node found. Add a Start node to begin.',
      timestamp: new Date().toISOString(),
    });
    return steps;
  }

  // Build adjacency list
  const adj = new Map<string, string[]>();
  nodes.forEach((n) => adj.set(n.id, []));
  edges.forEach((e) => adj.get(e.source)?.push(e.target));

  // BFS from start
  const visited = new Set<string>();
  const queue: string[] = [startNode.id];

  while (queue.length > 0) {
    const currId = queue.shift()!;
    if (visited.has(currId)) continue;
    visited.add(currId);

    const node = nodes.find((n) => n.id === currId);
    if (!node) continue;

    await delay(350);

    steps.push({
      nodeId: node.id,
      nodeType: node.data.nodeType,
      title: String(node.data.title),
      status: 'success',
      message: getStepMessage(node),
      timestamp: new Date().toISOString(),
    });

    for (const neighbor of adj.get(currId) || []) {
      if (!visited.has(neighbor)) queue.push(neighbor);
    }
  }

  // Warn about unreachable nodes
  const unreachable = nodes.filter((n) => !visited.has(n.id));
  for (const n of unreachable) {
    await delay(200);
    steps.push({
      nodeId: n.id,
      nodeType: n.data.nodeType,
      title: String(n.data.title),
      status: 'warning',
      message: `Node "${n.data.title}" was not reachable from Start.`,
      timestamp: new Date().toISOString(),
    });
  }

  return steps;
};

function getStepMessage(node: Node<NodeData>): string {
  switch (node.data.nodeType) {
    case 'start': return `Workflow started at: ${node.data.title}`;
    case 'task': return `Task assigned${node.data.assignee ? ` to ${node.data.assignee}` : ''}.`;
    case 'approval': return `Awaiting approval from ${node.data.approverRole || 'approver'}.`;
    case 'automatedStep': return `Executing action: ${node.data.actionId || 'none'}.`;
    case 'end': return `Workflow complete. ${node.data.endMessage || ''}`;
    default: return 'Step executed.';
  }
}
