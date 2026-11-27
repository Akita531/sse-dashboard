import type { FileRelevance, Session } from "@ccd/shared";
import { handleGetEndedSessions } from "../queries/getEndedSessionsQueryHandler.ts";
import { handleGetSessionQuery } from "../queries/getSessionQueryHandler.ts";
import { handleGetSesssionFileRelevanceQuery } from "../queries/getSessionFileRelevanceQueryHandler.ts";
import { handleGetSessionContextFilesQuery } from "../queries/getSessionContextFilesQueryHandler.ts";

export function getEndedSessions(){
    return handleGetEndedSessions();
}

export function getSession(sessionId: string): Session | undefined {
    return handleGetSessionQuery({ sessionId });
}

export function getSessionFileRelevance(sessionId: string): FileRelevance[]{
    const contextFiles = handleGetSessionContextFilesQuery({ sessionId });
    return handleGetSesssionFileRelevanceQuery({ sessionId, contextFiles });
}