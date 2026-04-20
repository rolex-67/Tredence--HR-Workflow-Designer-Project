# HR Workflow Designer

> **Tredence Studio – Full Stack Engineering Intern Case Study**
> A visual, drag-and-drop HR Workflow Designer built with React, Vite, TypeScript, Tailwind CSS, and React Flow.

---

## 🚀 Live Demo (Local)

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## 📋 Features Implemented

### Core Requirements (All Completed ✅)
| Requirement | Status |
|---|---|
| Drag-and-drop workflow canvas (React Flow) | ✅ |
| 5 custom node types (Start, Task, Approval, Automated, End) | ✅ |
| Node configuration forms with validation (react-hook-form + zod) | ✅ |
| Mock API: `GET /automations` + `POST /simulate` | ✅ |
| Workflow Test / Sandbox panel with step-by-step execution log | ✅ |
| Workflow validation (orphaned nodes, missing start/end) | ✅ |
| Export / Import workflow as JSON | ✅ |

### Bonus Features (All Implemented ✅)
| Feature | Details |
|---|---|
| **Undo / Redo** | 30-step history stack. `Ctrl+Z` / `Ctrl+Y` keyboard shortcuts |
| **Node Search** | `Ctrl+F` to open search — unmatched nodes fade, matches glow |
| **Auto-Layout** | Topological BFS layering for one-click node arrangement |
| **Minimap** | Color-coded React Flow minimap in canvas bottom-right |
| **Node Duplication** | Duplicate any selected node from the form panel |
| **Validation on Nodes** | Warning icons and glow shown directly on node cards |
| **Live Workflow Stats** | Node counts shown in left sidebar and canvas stats panel |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 18 + Vite + TypeScript |
| Canvas | `@xyflow/react` (React Flow v12) |
| Styling | Tailwind CSS v4 + inline styles |
| State | Zustand (with undo/redo history) |
| Forms | react-hook-form + zod |
| Icons | lucide-react |
| ID generation | uuid |

---

## 📁 Folder Structure

```
src/
├── api/
│   └── mockApi.ts           # GET /automations, POST /simulate (local mocks)
├── components/
│   ├── canvas/
│   │   ├── WorkflowCanvas.tsx   # React Flow canvas (drag-drop, search highlight)
│   │   └── NodePalette.tsx      # Left sidebar with draggable node cards + stats
│   ├── forms/
│   │   ├── NodeFormPanel.tsx    # Dispatcher — renders correct form per node type
│   │   ├── StartNodeForm.tsx
│   │   ├── TaskNodeForm.tsx
│   │   ├── ApprovalNodeForm.tsx
│   │   ├── AutomatedStepNodeForm.tsx
│   │   └── EndNodeForm.tsx
│   ├── nodes/
│   │   ├── StartNode.tsx        # Green — workflow entry point
│   │   ├── TaskNode.tsx         # Blue — human action
│   │   ├── ApprovalNode.tsx     # Amber — manager/HR approval
│   │   ├── AutomatedStepNode.tsx # Purple — system-triggered
│   │   ├── EndNode.tsx          # Red — workflow completion
│   │   └── index.ts             # nodeTypes map for React Flow
│   ├── sandbox/
│   │   └── SimulationPanel.tsx  # Slide-in simulation with BFS execution timeline
│   └── ui/
│       └── TopBar.tsx           # Brand, search, undo/redo, layout, export, test
├── store/
│   └── workflowStore.ts         # Zustand store — nodes, edges, history, validation
├── types/
│   └── workflow.ts              # All TypeScript types/interfaces
├── App.tsx
└── main.tsx
```

---

## 🏗️ Architecture & Design Decisions

### Why Zustand?
Zustand provides a minimal, boilerplate-free global store that integrates cleanly with React Flow's mutation helpers (`applyNodeChanges`, `applyEdgeChanges`). The store acts as the single source of truth for nodes, edges, selection, validation errors, and undo/redo history.

### Undo/Redo Pattern
A `past[]` and `future[]` stack is maintained in the store. Every significant mutation (add/delete node, connect, import) pushes the current state snapshot before applying the change. Undo pops from `past`, Redo pops from `future`.

### Form Scalability
Each node type has its own `zod` schema and `react-hook-form` instance. `NodeFormPanel.tsx` acts as a factory router — adding a new node type only requires:
1. Adding a new type to `workflow.ts`
2. Creating a new `XxxNodeForm.tsx`
3. Adding one line to `NodeFormPanel.tsx`

### Mock API
`src/api/mockApi.ts` returns typed mocks for automations and simulation. The simulation runs a topological BFS from the Start node, with a 350ms delay between steps to animate the execution timeline. This is a drop-in replacement for real backend endpoints.

### Auto-Layout
A custom layered layout algorithm assigns topological depth (via Kahn's algorithm) to each node, then spaces them evenly per layer. No external layout library needed.

---

## 🎮 How to Use

1. **Add nodes** — Drag from the left sidebar onto the canvas
2. **Connect nodes** — Drag from the bottom handle of one node to the top handle of another
3. **Configure nodes** — Click any node to open its form in the right panel
4. **Save changes** — Click "Save Changes" in the form to persist node data
5. **Validate** — The top bar badge updates live with error/warning counts
6. **Test** — Click "Test Workflow" → "Run Simulation" to see BFS execution
7. **Auto-layout** — Click "Layout" button to auto-arrange all nodes
8. **Undo/Redo** — `Ctrl+Z` / `Ctrl+Y` or the buttons in the top bar
9. **Search** — `Ctrl+F` to highlight matching nodes
10. **Export** — Download your workflow as `workflow.json`
11. **Import** — Load a saved `workflow.json` to restore a workflow

---

## 📌 Default Workflow (Pre-loaded)

The app starts with a sample **Employee Onboarding** workflow:

```
Onboarding Start (Start)
       ↓
Collect Documents (Task) — Assignee: HR Team
       ↓
Manager Approval (Approval) — Role: Manager, Threshold: 80%
       ↓
Send Welcome Email (Automated) — Action: send_email
       ↓
Onboarding Complete (End) — Summary Report: Yes
```

---

## 🔮 What I'd Add With More Time

- **Backend persistence** (FastAPI + PostgreSQL) — save/load workflows server-side
- **Real-time collaboration** — WebSocket-based multiplayer editing
- **Cycle detection** — visual warning when edges create a loop
- **Conditional edges** — branching logic based on approval outcomes
- **Node templates** — save sub-graphs as reusable workflow snippets
- **Role-based access** — OAuth/OIDC auth with Azure, restrict editing by role
- **Workflow versioning** — save named versions and diff them
- **E2E tests** — Playwright tests for drag-drop, form editing, simulation

---

## ⚠️ Known Limitations

- No backend — all data is in-memory (resets on refresh)
- Auto-layout is a simple BFS layering, not a full Sugiyama/dagre algorithm
- Cycle detection is not implemented (cyclic graphs will cause infinite BFS)

---

*Built for the Tredence Studio — AI Agents Engineering Internship 2025 Case Study*
