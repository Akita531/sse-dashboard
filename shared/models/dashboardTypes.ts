export type BaseDashboardEvent = {
    sessionId: string,
    receivedAt: number,
    agentId: string
}

export type Reach = 'inside' | 'internal' | 'outside' | 'shell';

export type DashboardEvent = BaseDashboardEvent & (
    | { type: 'session_start'; cwd?: string | undefined }
    | { type: 'session_end'; }
    | { type: 'prompt'; text: string }
    | { type: 'stop'; }
    | { type: 'stop_failure'; }
    | { type: 'tool_start';  toolUseId: string, toolName: string, target: string, subagent_type?: string, description?: string, path?: string | undefined, reach?: Reach | undefined }
    | { type: 'tool_end'; toolUseId: string, durationMs?: number | undefined, failed: boolean }
    | { type: 'subagent_start'; agentType: string, agentId: string }
    | { type: 'subagent_stop'; agentId: string}
    | { type: 'instructions_loaded'; filePath: string, memoryType: string, loadReason: string, triggerFilePath: string, parentFilePath: string }
    | { type: 'user_prompt_expansion'; commandName: string, expansionType: string | 'slash_command' | 'mcp_prompt', commandSource: string }
)

export type ToolCall = {
    toolUseId: string,
    toolName: string,
    agentId: string,
    target: string,
    status: 'running' | 'ok' | 'failed' | 'interrupted',
    startedAt: number,
    durationMs?: number | undefined,
    sharedBy?: number | undefined,
    subagent_type?: string, // needed for SubagentStart hook
    description?: string, // needed for SubagentStart hook
    path?: string |undefined,
    reach?: Reach | undefined
}

export type DashboardAgent = {
    agentId: string,
    parentId?: string | undefined,
    agentType: string,
    description?: string | undefined,
    state: 'working' | 'idle' | 'done',
    model?: string | undefined,
    contextTokens?: number | undefined,
    outputTokens?: number | undefined,
    spawnToolUseId?: string | undefined
}

export type Prompt = {
    receivedAt: number,
    text: string,
} 

export type Session = {
    sessionId: string,
    cwd: string,
    status: 'active' | 'inactive',
    tools: ToolCall[],
    agents: DashboardAgent[],
    prompts: Prompt[],
    instructions: Instruction[]
}

export type ServerMessage = 
    | { type: 'snapshot'; sessions: Session[] }
    | { type: 'event'; event: DashboardEvent }

export type Instruction = {
    agentId: string,
    filePath: string,
    memoryType: string,
    loadReason: string,
    loadedAt: number
}

export type SessionSummary = {
    sessionId: string,
    cwd: string,
    startedAt: number,
    endedAt: number
}