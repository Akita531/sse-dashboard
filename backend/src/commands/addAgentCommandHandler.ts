import { getMainAgentId, type RawHookInput } from "@ccd/shared"
import { database } from "../database/database.ts";

export type AddAgentCommand = {
    rawInput: RawHookInput,
    createdAt: number
}

export function handleAddAgentCommand({ rawInput, createdAt }: AddAgentCommand): void{
    const sessionId = rawInput?.session_id;
    if(!sessionId){
        console.log("ERROR: no session ID found when trying to add agent.");
        return;
    }
    const isMainAgent = !rawInput.agent_id; // Main agent shouldn't have this field at all
    // Every subagent has agent_type
    if(!isMainAgent && !rawInput.agent_type){
        return;
    }
    
    const agentId = rawInput.agent_id ?? getMainAgentId(sessionId);
    if(selectAgent.get(agentId)){
        return;
    }
    insertAgent.run(agentId, sessionId, createdAt, rawInput.agent_type ?? 'main');
}

const selectAgent = database.prepare(`
    SELECT id FROM agent WHERE id = ?
`);

const insertAgent = database.prepare(`
    INSERT INTO agent (id, session_id, created_at, agent_type)
    VALUES (?, ?, ?, ?)
`);
