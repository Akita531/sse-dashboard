export type BaseDashboardEvent = {
    sessionId: string,
    receivedAt: number,
    agentId: string
}

export type DashboardEvent = BaseDashboardEvent & (
    | { type: 'session_start'; cwd?: string | undefined }
    | { type: 'session_end'; }
    | { type: 'prompt'; text: string }
    | { type: 'stop'; }
    | { type: 'tool_start';  toolUseId: string, toolName: string, target: string }
    | { type: 'tool_end'; toolUseId: string, durationMs?: number | undefined, failed: boolean }
    | { type: 'subagent_start'; agentType: string, agentId: string}
    | { type: 'subagent_stop'; agentId: string}
    | { type: 'instructions'; filePath: string, memoryType: string, loadReason: string, triggerFilePath: string, parentFilePath: string }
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
    //usage?: 
    sharedBy?: number | undefined
}

export type Agent = {
    agentId: string,
    parentId?: string | undefined,
    agentType: string,
    description?: string | undefined,
    state: 'working' | 'idle' | 'done',
    model?: string | undefined,
    contextTokens?: number | undefined,
    outputTokens?: number | undefined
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
    agents: Agent[],
    prompts: Prompt[],
    instructions: string[]
}

export type ServerMessage = 
    | { type: 'snapshot'; sessions: Session[] }
    | { type: 'event'; event: DashboardEvent }