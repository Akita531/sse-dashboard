import type { DashboardAgent, Instruction, Session, ToolCall } from "../models/dashboardTypes.ts";

interface SelectedAgent {
    agent: DashboardAgent | undefined,
    tools: ToolCall[],
    instructions: Instruction[]
}

export function getSelectedAgentAndTools(session: Session | undefined, selectedAgentId: string | null): SelectedAgent{
    if(!session){
        return { agent: undefined, tools: [], instructions: [] }
    }
    const selectedAgent = session.agents.find(x => x.agentId === selectedAgentId) ?? session.agents.find(x => x.agentType === 'main');
    if(!selectedAgent){
        return { agent: undefined, tools: [], instructions: [] }
    }

    const tools = session.tools.filter(x => x.agentId === selectedAgent.agentId);
    const instructions = session.instructions.filter(x => x.agentId === selectedAgent.agentId);
    return { agent: selectedAgent, tools, instructions }
}