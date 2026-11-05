import type { DashboardEvent, Session, ToolCall } from "./dashboardTypes";

export function createSession(sessionId: string): Session {
    const newSession: Session = { 
        sessionId: sessionId,
        cwd: "",
        status: "active",
        tools: [],
        agents: [],
        prompts: [],
        instructions: []
     }
    return newSession;
}

export function applyEvent(session: Session, event: DashboardEvent): Session {
    switch(event.type){
        case "tool_start":
            {
                const newTool: ToolCall = {
                    toolUseId: event.toolUseId,
                    tool: event.tool,
                    agentId: event.agentId,
                    startedAt: event.receivedAt,
                    target: event.target,
                    status: "running"
                }; 
                const newSession: Session = { ...session, tools: [...session.tools, newTool] };

                return newSession;
            }
        case "tool_end":
        default:
            return session;

    }
}