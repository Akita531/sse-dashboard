import { database } from "../database/database.ts";

export type UpdateSessionCommand = {
    sessionId: string | undefined,
    endedAt: number
}

export function handleUpdateSessionCommand({ sessionId, endedAt }: UpdateSessionCommand): void {
    if(!sessionId){
        console.log("ERROR: no session ID found when trying to end session.");
        return;
    }
    updateSession.run(endedAt, sessionId);
}

const updateSession = database.prepare(`
    UPDATE session SET ended_at = ? WHERE id = ?`);