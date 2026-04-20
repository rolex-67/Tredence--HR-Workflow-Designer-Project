export type NodeType = 'start' | 'task' | 'approval' | 'automatedStep' | 'end';

export type BaseNodeData = {
  nodeType: NodeType;
  title: string;
  [key: string]: unknown;
};

export type StartNodeData = BaseNodeData & {
  nodeType: 'start';
  metadata: { key: string; value: string }[];
};

export type TaskNodeData = BaseNodeData & {
  nodeType: 'task';
  description: string;
  assignee: string;
  dueDate: string;
  customFields: { key: string; value: string }[];
};

export type ApprovalNodeData = BaseNodeData & {
  nodeType: 'approval';
  approverRole: 'Manager' | 'HRBP' | 'Director' | 'Custom';
  autoApproveThreshold: number;
};

export type AutomatedStepNodeData = BaseNodeData & {
  nodeType: 'automatedStep';
  actionId: string;
  actionParams: Record<string, string>;
};

export type EndNodeData = BaseNodeData & {
  nodeType: 'end';
  endMessage: string;
  summaryFlag: boolean;
};

export type NodeData =
  | StartNodeData
  | TaskNodeData
  | ApprovalNodeData
  | AutomatedStepNodeData
  | EndNodeData;

export type ValidationError = {
  nodeId?: string;
  message: string;
  severity: 'error' | 'warning';
};

export type SimulationStep = {
  nodeId: string;
  nodeType: NodeType;
  title: string;
  status: 'success' | 'warning' | 'error';
  message: string;
  timestamp: string;
};
