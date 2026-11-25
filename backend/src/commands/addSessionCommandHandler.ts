import type { RawHookInput } from "@ccd/shared"
import { database } from "../database/database.ts";

export type AddSessionCommand = {
    rawInput: RawHookInput,
    startedAt: number
}

export function handleAddSessionCommand({ rawInput, startedAt }: AddSessionCommand): void{
    const sessionId = rawInput.session_id;
    if(!sessionId){
        console.log("ERROR: no session ID found when trying to add session.");
        return;
    }
    if(selectSession.get(sessionId)){
        return;
    }
    insertSession.run(sessionId, startedAt, rawInput.cwd ?? null);
}

const insertSession = database.prepare(`
    INSERT INTO session(id, started_at, cwd)
    VALUES (?, ?, ?)
`);

const selectSession = database.prepare(`
    SELECT id FROM session WHERE id = ?
`);
