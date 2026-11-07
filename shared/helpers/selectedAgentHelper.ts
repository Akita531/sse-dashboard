import type { DashboardAgent, Session, ToolCall } from "../models/dashboardTypes.ts";

export function getSelectedAgentAndTools(session: Session | undefined, selectedAgentId: string | null): { agent: DashboardAgent | undefined, tools: ToolCall[] }{
    if(!session){
        return { agent: undefined, tools: [] }
    }
    const selectedAgent = session.agents.find(x => x.agentId === selectedAgentId) ?? session.agents.find(x => x.agentId === 'main');
    if(!selectedAgent){
        return { agent: undefined, tools: [] }
    }

    const tools = session.tools.filter(x => x.agentId === selectedAgent.agentId);
    return { agent: selectedAgent, tools: tools }
}