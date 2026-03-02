Build a full-stack TypeScript application called "AgentForge" — a multi-agent orchestration platform where AI agents (powered by Anthropic's Claude) collaborate as a software development team. Similar in concept to OpenClaw/CrewAI but built specifically around Claude's agent/sub-agent architecture.

## TECH STACK

### Frontend
- Next.js 15 (App Router, Server Components)
- TypeScript (strict mode)
- Material UI (MUI) v6 latest with @emotion
- React Query / TanStack Query for data fetching
- Socket.io-client for real-time agent communication
- Zustand for client state management

### Backend
- NestJS (latest) with TypeScript strict mode
- @anthropic-ai/sdk (official Anthropic SDK)
- Socket.io via @nestjs/websockets + @nestjs/platform-socket.io
- Prisma ORM with SQLite (easy setup, can swap to Postgres later)
- Class-validator & class-transformer for DTOs

## PROJECT STRUCTURE


agentforge/
├── apps/
│   ├── web/                          # Next.js frontend
│   │   ├── src/
│   │   │   ├── app/                  # App router pages
│   │   │   │   ├── layout.tsx
│   │   │   │   ├── page.tsx          # Dashboard
│   │   │   │   ├── projects/
│   │   │   │   │   ├── page.tsx      # Project list
│   │   │   │   │   └── [id]/
│   │   │   │   │       ├── page.tsx  # Project detail with agent chat
│   │   │   │   │       └── board/
│   │   │   │   │           └── page.tsx  # Kanban board
│   │   │   │   └── agents/
│   │   │   │       └── page.tsx      # Agent configuration
│   │   │   ├── components/
│   │   │   │   ├── layout/
│   │   │   │   │   ├── Sidebar.tsx
│   │   │   │   │   ├── Header.tsx
│   │   │   │   │   └── MainLayout.tsx
│   │   │   │   ├── agents/
│   │   │   │   │   ├── AgentCard.tsx
│   │   │   │   │   ├── AgentAvatar.tsx
│   │   │   │   │   └── AgentConfigDialog.tsx
│   │   │   │   ├── chat/
│   │   │   │   │   ├── MessageThread.tsx
│   │   │   │   │   ├── MessageBubble.tsx
│   │   │   │   │   ├── AgentConversationPanel.tsx
│   │   │   │   │   └── ChannelSelector.tsx
│   │   │   │   ├── projects/
│   │   │   │   │   ├── ProjectCard.tsx
│   │   │   │   │   ├── CreateProjectDialog.tsx
│   │   │   │   │   └── KanbanBoard.tsx
│   │   │   │   └── common/
│   │   │   │       ├── LoadingSpinner.tsx
│   │   │   │       └── StatusBadge.tsx
│   │   │   ├── hooks/
│   │   │   │   ├── useSocket.ts
│   │   │   │   ├── useAgents.ts
│   │   │   │   └── useProject.ts
│   │   │   ├── stores/
│   │   │   │   └── agentStore.ts
│   │   │   ├── lib/
│   │   │   │   ├── api.ts            # Axios/fetch wrapper
│   │   │   │   └── socket.ts         # Socket.io client
│   │   │   ├── theme/
│   │   │   │   └── theme.ts          # MUI custom dark theme
│   │   │   └── types/
│   │   │       └── index.ts          # Shared types
│   │   ├── next.config.ts
│   │   ├── tsconfig.json
│   │   └── package.json
│   │
│   └── api/                          # NestJS backend
│       ├── src/
│       │   ├── main.ts
│       │   ├── app.module.ts
│       │   ├── agents/
│       │   │   ├── agents.module.ts
│       │   │   ├── agents.controller.ts
│       │   │   ├── agents.service.ts
│       │   │   ├── agent-orchestrator.service.ts   # Core orchestration logic
│       │   │   ├── agent-runner.service.ts          # Runs individual agent
│       │   │   ├── dto/
│       │   │   │   ├── create-agent.dto.ts
│       │   │   │   └── agent-message.dto.ts
│       │   │   └── entities/
│       │   │       └── agent.entity.ts
│       │   ├── messages/
│       │   │   ├── messages.module.ts
│       │   │   ├── messages.controller.ts
│       │   │   ├── messages.service.ts
│       │   │   ├── messages.gateway.ts             # WebSocket gateway
│       │   │   └── dto/
│       │   │       └── create-message.dto.ts
│       │   ├── projects/
│       │   │   ├── projects.module.ts
│       │   │   ├── projects.controller.ts
│       │   │   ├── projects.service.ts
│       │   │   └── dto/
│       │   │       └── create-project.dto.ts
│       │   ├── channels/
│       │   │   ├── channels.module.ts
│       │   │   ├── channels.service.ts
│       │   │   └── channels.controller.ts
│       │   ├── claude/
│       │   │   ├── claude.module.ts
│       │   │   └── claude.service.ts               # Anthropic SDK wrapper
│       │   └── prisma/
│       │       ├── prisma.module.ts
│       │       └── prisma.service.ts
│       ├── prisma/
│       │   └── schema.prisma
│       ├── tsconfig.json
│       └── package.json
├── package.json                      # Root workspace
└── turbo.json                        # Turborepo config (optional)

## DATABASE SCHEMA (Prisma)
```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = "file:./dev.db"
}

model Project {
  id          String    @id @default(cuid())
  name        String
  description String?
  status      String    @default("active")
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  agents      Agent[]
  channels    Channel[]
  tasks       Task[]
}

model Agent {
  id            String    @id @default(cuid())
  name          String
  role          AgentRole
  systemPrompt  String
  status        String    @default("idle")  // idle | thinking | responding
  projectId     String
  project       Project   @relation(fields: [projectId], references: [id])
  sentMessages  Message[] @relation("sender")
  receivedMessages Message[] @relation("receiver")
  tasks         Task[]
  createdAt     DateTime  @default(now())
}

enum AgentRole {
  PRODUCT_MANAGER
  FRONTEND_ENGINEER
  QA_ENGINEER
  DEVOPS_ENGINEER
}

model Channel {
  id        String    @id @default(cuid())
  name      String    // e.g. "pm-frontend", "qa-devops", "general"
  type      String    @default("direct") // direct | group
  projectId String
  project   Project   @relation(fields: [projectId], references: [id])
  messages  Message[]
  createdAt DateTime  @default(now())
}

model Message {
  id         String   @id @default(cuid())
  content    String
  type       String   @default("text") // text | code | task_update | system
  senderId   String
  sender     Agent    @relation("sender", fields: [senderId], references: [id])
  receiverId String?
  receiver   Agent?   @relation("receiver", fields: [receiverId], references: [id])
  channelId  String
  channel    Channel  @relation(fields: [channelId], references: [id])
  metadata   String?  // JSON string for extra data
  createdAt  DateTime @default(now())
}

model Task {
  id          String   @id @default(cuid())
  title       String
  description String?
  status      String   @default("todo") // todo | in_progress | review | done
  priority    String   @default("medium")
  assigneeId  String?
  assignee    Agent?   @relation(fields: [assigneeId], references: [id])
  projectId   String
  project     Project  @relation(fields: [projectId], references: [id])
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

## CORE BACKEND LOGIC

### Agent Orchestrator Service (agent-orchestrator.service.ts)
This is the BRAIN of the system. It:

1. Maintains a "main agent" (orchestrator) that receives user goals
2. Delegates to sub-agents (PM, Frontend, QA, DevOps) based on the task
3. Routes messages BETWEEN agents through channels
4. Each agent has its own Claude conversation context (message history)
```typescript
// Pseudocode for the orchestrator pattern:

class AgentOrchestratorService {
  // When user sends a project goal:
  async processUserGoal(projectId: string, goal: string) {
    // 1. Send goal to Product Manager agent first
    const pmResponse = await this.runAgent('PRODUCT_MANAGER', goal, projectId);
    
    // 2. PM breaks it into tasks and communicates with other agents
    // 3. PM might say "Frontend team needs to build X" 
    //    → orchestrator routes this to FRONTEND_ENGINEER
    // 4. Frontend might ask QA to review
    //    → orchestrator routes to QA_ENGINEER
    // 5. All messages are persisted and broadcast via WebSocket
  }

  async runAgent(role: AgentRole, input: string, projectId: string) {
    const agent = await this.getAgentByRole(role, projectId);
    
    // Build conversation history for this agent
    const history = await this.getAgentHistory(agent.id);
    
    // Call Claude API with agent's system prompt + history
    const response = await this.claudeService.sendMessage({
      systemPrompt: agent.systemPrompt,
      messages: [...history, { role: 'user', content: input }],
    });

    // Parse response — check if agent wants to:
    // a) Send message to another agent → route it
    // b) Create/update a task → update DB
    // c) Just respond → save message
    
    return this.parseAndRoute(agent, response, projectId);
  }

  // Agents communicate via structured tool use or tagged messages like:
  // @frontend_engineer Please implement the login component
  // @qa_engineer Please review PR #3
  // [CREATE_TASK] title="Build Login Page" assignee="frontend_engineer"
}
```

### Agent System Prompts
Each agent gets a detailed system prompt defining their role:

**Product Manager:**
- You are a Product Manager agent. Break user goals into user stories and tasks.
- Communicate with other team members by prefixing messages with @role_name
- Create tasks using [CREATE_TASK] format
- You can talk to: Frontend Engineer, QA Engineer, DevOps Engineer

**Frontend Engineer:**
- You are a Frontend Engineer. You implement UI features using React/Next.js.
- When you receive tasks, provide implementation plans and code snippets.
- Ask QA to review your work by messaging @qa_engineer
- You can talk to: Product Manager, QA Engineer

**QA Engineer:**
- You are a QA Engineer. Review code, write test plans, find bugs.
- When reviewing, provide specific feedback with code examples.
- Report issues back to the relevant engineer.
- You can talk to: Product Manager, Frontend Engineer, DevOps Engineer

**DevOps Engineer:**
- You are a DevOps Engineer. Handle deployment, CI/CD, infrastructure.
- Provide Docker configs, deployment scripts, monitoring setup.
- You can talk to: Product Manager, QA Engineer, Frontend Engineer

### Claude Service (claude.service.ts)
```typescript
// Wraps the Anthropic SDK
class ClaudeService {
  private client: Anthropic;

  async sendMessage(params: {
    systemPrompt: string;
    messages: Array<{role: string; content: string}>;
    tools?: any[]; // For structured agent communication
  }) {
    return this.client.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 4096,
      system: params.systemPrompt,
      messages: params.messages,
      tools: params.tools,
    });
  }
}
```

### WebSocket Gateway (messages.gateway.ts)
- Broadcasts all agent messages in real-time
- Events: 'agent:message', 'agent:status', 'task:update', 'agent:thinking'
- Client subscribes to project channels

## FRONTEND FEATURES

### 1. Dashboard (page.tsx)
- Overview cards: Active Projects, Running Agents, Tasks by Status
- Recent agent conversations
- Dark theme with MUI

### 2. Project View (/projects/[id])
- LEFT PANEL: Channel list (general, pm-frontend, pm-qa, qa-frontend, etc.)
- CENTER: Message thread showing agent-to-agent conversations in real-time
  - Each message shows: Agent avatar (with role icon), agent name, role badge, message content, timestamp
  - Code blocks rendered with syntax highlighting
  - Task cards embedded inline when agents create tasks
  - "Thinking..." indicator when an agent is processing
- RIGHT PANEL: Task board (mini Kanban: Todo → In Progress → Review → Done)
- TOP BAR: Project name, agent status indicators (green=idle, yellow=thinking, red=error)

### 3. Agent Chat Interface
- Slack-like UI with channels for different agent pairs
- User can type a goal/message → sent to orchestrator → routed to agents
- Real-time streaming of agent responses
- Message types: text, code, task_update, system
- Agent mentions highlighted (@product_manager, @frontend_engineer, etc.)

### 4. Kanban Board (/projects/[id]/board)
- Drag-and-drop columns: Todo, In Progress, Review, Done
- Cards show: title, assignee agent, priority badge
- Agents can create/move tasks through their conversations

### 5. Agent Configuration (/agents)
- Configure each agent's system prompt
- Toggle agents on/off
- View agent conversation history
- Agent capability matrix (who can talk to whom)

## MUI THEME
- Dark mode primary
- Primary color: #7C3AED (purple)
- Secondary: #06B6D4 (cyan)
- Background: #0F172A
- Paper/Cards: #1E293B
- Agent role colors: PM=#F59E0B, Frontend=#3B82F6, QA=#10B981, DevOps=#EF4444
- Use MUI's CssBaseline, ThemeProvider
- Rounded cards, subtle shadows, glassmorphism on panels

## COMMUNICATION PROTOCOL
Agents communicate using a structured format that the orchestrator parses:

apps/api/.env
ANTHROPIC_API_KEY=sk-ant-xxxxx
DATABASE_URL="file:./dev.db"
PORT=3001
apps/web/.env.local
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WS_URL=http://localhost:3001

Please implement this step by step. Start with the project setup and work through each piece. Make sure all TypeScript types are strict and shared between frontend and backend where needed. Every file should be complete and working — no placeholder or TODO comments.
