import type { DashboardAgent, ToolCall } from "@ccd/shared";

export interface AgentSelection{
    agent: DashboardAgent | undefined, 
    tools: ToolCall[],
    select: (agentId: string) => void
}