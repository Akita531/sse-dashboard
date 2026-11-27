import { getMainAgentId } from "./helpers/agentIdHelper.ts";
import type { DashboardEvent, ServerMessage, Session, ToolCall, DashboardAgent, Prompt, Instruction } from "./models/dashboardTypes.ts";

export function createSession(sessionId: string): Session {
    const newAgent: DashboardAgent = {
        agentId: getMainAgentId(sessionId),
        agentType: 'main',
        state: 'idle'
    }
    const newSession: Session = { 
        sessionId: sessionId,
        cwd: "",
        status: "active",
        tools: [],
        agents: [newAgent],
        prompts: [],
        instructions: []
     }
    return newSession;
}

export function applyEvent(session: Session, event: DashboardEvent): Session {
    switch(event.type){
        case "tool_start":{
                const newTool: ToolCall = {
                    toolUseId: event.toolUseId,
                    toolName: event.toolName,
                    agentId: event.agentId,
                    startedAt: event.receivedAt,
                    target: event.target,
                    status: "running",
                    subagent_type: event.subagent_type,
                    description: event.description,
                    path: event.path,
                    reach: event.reach
                }; 
                const newSession: Session = { ...session, tools: [...session.tools, newTool] };

                return newSession;
            }
        case "tool_end":{
                const currentTool = session.tools.find(x => x.toolUseId === event.toolUseId);
                if(!currentTool){
                    console.log(`ERROR: Tool with id ${event.toolUseId} not found`);
                    return session;
                }

                const newSession: Session = { ...session, tools: session.tools.map(x => {
                    if(x.toolUseId === currentTool.toolUseId){
                        return { ...x, 
                            status: !event.failed ? "ok" : "failed",
                            durationMs: event.durationMs
                        }
                    }
                    return x;
                })};

                return newSession;
            }
        case "prompt": {
            const newPrompt: Prompt = {
                receivedAt: Date.now(),
                text: event.text
            }

            return { 
                ...session, 
                prompts: [
                    ...session.prompts, newPrompt
                ]
            }
        }
        case "stop": 
        case "stop_failure": {
            const mainAgent = session.agents.find(x => x.agentId === event.agentId && x.agentType === 'main');
            if(!mainAgent){
                console.log(`ERROR: Main agent with id ${event.agentId} not found`);
                return session;
            }

            return {...session,
                agents: session.agents.map(x => {
                        if(x.agentId === event.agentId){
                            return { ...x, state: 'idle' };
                        }
                        return x;
                    })
            };
        }
        case "subagent_start": {
            const spawnerToolCall = findSpawnerToolCall(session);
            if(!spawnerToolCall){
                console.log(`WARNING: Subagent was spawned but no Agent toolcall was found for it. Continuing without parentId for subagent ${event.agentId}`)
            }
            const newAgent: DashboardAgent = {
                agentId: event.agentId,
                agentType: event.agentType,
                state: "working",
                parentId: spawnerToolCall?.agentId ?? getMainAgentId(session.sessionId),
                description: spawnerToolCall?.description ?? 'No description',
                spawnToolUseId: spawnerToolCall?.toolUseId
            }

            return {...session,
                agents: [
                    ...session.agents,
                    newAgent
                ]
            }
        }
        case "subagent_stop": {
            const currentAgent = session.agents.find(x => x.agentId == event.agentId);
            if(!currentAgent){
                console.log(`ERROR: Agent with id ${event.agentId} not found`);
                return session;
            }

            return {...session,
                agents: session.agents.map(x => {
                    if(x.agentId === currentAgent.agentId){
                        return { ...x, state: 'done' };
                    }
                    return x;
                })
            };
        }
        case "session_end": {
            return {...session, 
                tools: session.tools.map(x => {
                    if(x.status === 'running'){
                        return { ...x, status: 'interrupted' };
                    }
                    return x;
                }),
                agents: session.agents.map(x => {
                    return { ...x, state: 'done' };
                }),
            }
        }
        case "instructions_loaded": {
            console.log('filePath: ',event.filePath);
            console.log('memoryType: ',event.memoryType);
            const loaded = session.instructions.find(x => x.agentId === event.agentId && x.filePath === event.filePath);
            if(loaded){
                return session;
            }

            const newInstruction: Instruction = {
                agentId: event.agentId,
                filePath: event.filePath,
                memoryType: event.memoryType,
                loadReason: event.loadReason,
                loadedAt: event.receivedAt
            }

            return { ...session,
                instructions: [...session.instructions, newInstruction]
            }
        }

        default:
            return session;
    }
}

function findSpawnerToolCall(session: Session): ToolCall | undefined {
    const claimedToolCalls = session.agents.map(x => x.spawnToolUseId);
    const toolCall = session.tools.findLast(x => x.toolName.toLowerCase() === 'agent' 
        && !claimedToolCalls.includes(x.toolUseId))

    return toolCall;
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