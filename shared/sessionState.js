export function createSession(sessionId) {
    const newSession = {
        sessionId: sessionId,
        cwd: "",
        status: "active",
        tools: [],
        agents: [],
        prompts: [],
        instructions: []
    };
    return newSession;
}
export function applyEvent(session, event) {
    switch (event.type) {
        case "tool_start":
            {
                const newTool = {
                    toolUseId: event.toolUseId,
                    toolName: event.toolName,
                    agentId: event.agentId,
                    startedAt: event.receivedAt,
                    target: event.target,
                    status: "running"
                };
                const newSession = { ...session, tools: [...session.tools, newTool] };
                return newSession;
            }
        case "tool_end":
            {
                const currentTool = session.tools.find(x => x.toolUseId === event.toolUseId);
                if (!currentTool) {
                    return session;
                }
                const newSession = { ...session, tools: [...session.tools.map(x => {
                            if (x.toolUseId === currentTool.toolUseId) {
                                x.status = !event.failed ? "ok" : "failed";
                                x.durationMs = event.durationMs;
                                return { ...x };
                            }
                            return x;
                        })] };
                return newSession;
            }
        default:
            return session;
    }
}
export function applyMessage(sessions, serverMessage) {
    switch (serverMessage.type) {
        case 'snapshot':
            return serverMessage.sessions;
        case 'event':
            {
                const currentSession = sessions.find(x => x.sessionId === serverMessage.event.sessionId);
                // For new session just return a new array with new session
                if (!currentSession) {
                    const newSession = createSession(serverMessage.event.sessionId);
                    const session = applyEvent(newSession, serverMessage.event);
                    return [...sessions, session];
                }
                const session = applyEvent(currentSession, serverMessage.event);
                return session === currentSession ? sessions :
                    sessions.map(x => {
                        return x.sessionId === session.sessionId ? session : x;
                    });
            }
        default:
            return sessions;
    }
}
