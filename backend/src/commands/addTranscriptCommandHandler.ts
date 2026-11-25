import { randomUUID } from "node:crypto";
import { database } from "../database/database.ts"

export type AddTranscriptCommand = {
    sessionId: string,
    agentId: string | undefined,
    meta: unknown,
    content: string | undefined,
    receivedAt: number
}

export function handleAddTranscriptCommand({ sessionId, agentId, meta, content, receivedAt }: AddTranscriptCommand): void{
    if(!agentId){
        console.log("ERROR: agentId is not found when trying to add transcript.");
        return;
    }
    if(!content){
        console.log("ERROR: content is not found when trying to add transcript.");
        return;
    }
    insertTranscript.run(randomUUID(), sessionId, agentId, meta ? JSON.stringify(meta) : null, content, receivedAt);
}

const insertTranscript = database.prepare(`
    INSERT INTO transcript (id, session_id, agent_id, meta, content, received_at)
    VALUES (?, ?, ?, ?, ?, ?)
`);