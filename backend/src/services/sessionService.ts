import type { Session } from "@ccd/shared";
import { handleGetEndedSessions } from "../queries/getEndedSessionsQueryHandler.ts";
import { handleGetSessionQuery } from "../queries/getSessionQueryHandler.ts";

export function getEndedSessions(){
    return handleGetEndedSessions();
}

export function getSession(sessionId: string): Session | undefined {
    return handleGetSessionQuery({ sessionId });
}