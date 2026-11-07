import type { DashboardAgent, Instruction, ToolCall } from "@ccd/shared";

export interface AgentSelection{
    agent: DashboardAgent | undefined, 
    tools: ToolCall[],
    instructions: Instruction[],
    select: (agentId: string) => void
}