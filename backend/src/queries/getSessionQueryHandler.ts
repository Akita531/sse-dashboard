import { applyEvent, createSession, type RawHookInput, type Session } from "@ccd/shared";
import { database } from "../database/database.ts";
import { normalizeHarnessHookToDashboardEvent } from "../normalizers/normalizer.ts";

export type GetSessionQuery = {
    sessionId: string;
}

export function handleGetSessionQuery({ sessionId }: GetSessionQuery): Session | undefined{
    const hooks = selectSessionHooks.all(sessionId) as Row[];
    if(hooks.length === 0){
        return undefined;
    }

    let session = createSession(sessionId);
    hooks.forEach(x => {
        const rawInput = JSON.parse(x.payload) as RawHookInput;
        const event = normalizeHarnessHookToDashboardEvent(rawInput, x.received_at);
        if(event){
            session = applyEvent(session, event);
        }
    });

    return session;
}

type Row = { payload: string, received_at: number };

const selectSessionHooks = database.prepare(`
    SELECT payload, received_at FROM hook
    WHERE session_id = ?
    ORDER BY received_at    
`)