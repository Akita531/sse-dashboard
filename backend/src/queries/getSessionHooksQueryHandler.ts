import { database } from "../database/database.ts";

export type GetSessionHooksQuery = {
    sessionId: string
}

export type SessionHook = {
    receivedAt: number,
    hookEventName: string,
    agentId: string,
    payload: string
}

export function handleGetSessionHooksQuery({ sessionId }: GetSessionHooksQuery): SessionHook[]{
    const sessionHooks = selectSessionHooks.all(sessionId) as Row[];
    return sessionHooks.map(x => ({ receivedAt: x.received_at, hookEventName: x.hook_event_name, agentId: x.agent_id, payload: x.payload }));
}


type Row = { received_at: number, hook_event_name: string, agent_id: string, payload: string };
const selectSessionHooks = database.prepare(`
    SELECT received_at, hook_event_name, agent_id, payload FROM hook
    WHERE session_id = ?
    ORDER BY received_at
`);