import type { SessionSummary } from "@ccd/shared";
import { database } from "../database/database.ts";

export function handleGetEndedSessions(): SessionSummary[] {
    const sessions = selectEndedSessions.all() as Row[];
    return sessions.map(x => ({ sessionId: x.id, cwd: x.cwd ?? '',  startedAt: x.started_at, endedAt: x.ended_at }));
}

type Row = { id: string, cwd: string | null, started_at: number, ended_at: number };

const selectEndedSessions = database.prepare(`
    SELECT id, cwd, started_at, ended_at FROM session
    WHERE ended_at IS NOT NULL
    ORDER BY ended_at DESC    
`);