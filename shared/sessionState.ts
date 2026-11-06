import { enableCompileCache } from "module";
import type { DashboardEvent, ServerMessage, Session, ToolCall } from "./dashboardTypes";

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
            {
                const currentTool = session.tools.find(x => x.toolUseId === event.toolUseId);
                if(!currentTool){
                    return session;
                }

                const newSession: Session = { ...session, tools: [...session.tools.map(x => {
                    if(x.toolUseId === currentTool.toolUseId){
                        x.status = !event.failed ? "ok" : "failed"
                        x.durationMs = event.durationMs;
                        return {...x};
                    }
                    return x;
                })] };

                return newSession;
            }

        default:
            return session;

    }
}

export function applyMessage(sessions: Session[], serverMessage: ServerMessage): Session[] {
    switch(serverMessage.type){
        case 'snapshot':
            return serverMessage.sessions;
        case 'event':
            {
                const currentSession = sessions.find(x => x.sessionId === serverMessage.event.sessionId);
                
                // For new session just return a new array with new session
                if(!currentSession){
                    const newSession = createSession(serverMessage.event.sessionId);
                    const session = applyEvent(newSession, serverMessage.event);
                    return [...sessions, session]
                }
                
                const session = applyEvent(currentSession, serverMessage.event);
                return session === currentSession ? sessions : 
                sessions.map(x => {
                    return x.sessionId === session.sessionId ? session : x
                });
            }
        default:
            return sessions;
    }
}