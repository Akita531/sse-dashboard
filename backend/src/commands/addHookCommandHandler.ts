import { getMainAgentId, type RawHookInput } from "@ccd/shared";
import { database } from "../database/database.ts";
import { randomUUID } from "node:crypto";

export type AddHookCommand = {
    rawInput: RawHookInput,
    receivedAt: number
}

export function handleAddHookCommand({ rawInput, receivedAt }: AddHookCommand): void{
    if(!rawInput){
        console.log("ERROR: no hook input found when trying to add hook.");
        return;
    }
    const eventName = rawInput.hook_event_name;
    const sessionId = rawInput.session_id;
    if(!validate(eventName, sessionId)){
        return;
    }
    const agentId = rawInput.agent_id ?? getMainAgentId(sessionId!);
    
    insertHook.run(randomUUID(), receivedAt, sessionId!, eventName!, agentId, JSON.stringify(rawInput));
}

function validate(eventName: string | undefined, sessionId: string | undefined): boolean{
    if(!eventName){
        console.log("ERROR: no event name found when trying to add hook.");
        return false;
    }
    if(!sessionId){
        console.log("ERROR: no session ID found when trying to add hook.");
        return false;
    }
    return true;
}

const insertHook = database.prepare(`
    INSERT INTO hook (id, received_at, session_id, hook_event_name, agent_id, payload)
    VALUES (?, ?, ?, ?, ?, ?)`);
