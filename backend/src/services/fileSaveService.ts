import { getMainAgentId, type RawHookInput } from "@ccd/shared";
import { handleAddContextFileCommand } from "../commands/addContextFileCommandHandler.ts";
import { handleAddAgentCommand } from "../commands/addAgentCommandHandler.ts";
import { handleAddSessionCommand } from "../commands/addSessionCommandHandler.ts";
import { handleAddTranscriptCommand } from "../commands/addTranscriptCommandHandler.ts";
import { database } from "../database/database.ts";
import { analyzeSession } from "./analysisService.ts";

export function saveContextFile(rawInput: RawHookInput | undefined, content: unknown | undefined, receivedAt: number): void{
   if(!rawInput){
        console.log("ERROR: no hook found when trying to save context file.");
        return;
    }
    if(typeof content !== 'string'){
        console.log("ERROR: file content is not string.");
        return;
    }
    try{
        ensureSessionIsStored(rawInput, receivedAt);
        ensureAgentIsStored(rawInput, receivedAt);
        handleAddContextFileCommand({ rawInput, content, receivedAt });
    } catch (err) {
        console.log("ERROR: failed to save context file. ", err);
    }
}

type Subagent = { agentId?: string, meta?: unknown, content?: string };
export function saveTranscripts(rawInput: RawHookInput | undefined, main: unknown, subagents: Subagent[], receivedAt: number): void{
    const sessionId = rawInput?.session_id;
    if(!sessionId){
        console.log("ERROR: no sessionId found when trying to save transcript file.");
        return;
    }
    if(typeof main !== 'string'){
        console.log("ERROR: main transcript is not string.");
        return;
    }
    database.exec('BEGIN');
    try{
        ensureSessionIsStored(rawInput, receivedAt);
        handleAddTranscriptCommand({ sessionId, agentId: getMainAgentId(sessionId), meta: null, content: main, receivedAt });
        
        subagents.forEach(x => {
            handleAddTranscriptCommand({ sessionId, agentId: x.agentId, meta: x.meta, content: x.content, receivedAt });
        });   
        database.exec('COMMIT');
    } catch (err){
        database.exec('ROLLBACK');
        console.log("ERROR: failed to save transcripts. ", err);
    }
    
    analyzeSession(sessionId);
}

function ensureSessionIsStored(rawInput: RawHookInput, receivedAt: number){
    if(!rawInput.session_id){
        return;
    }
    handleAddSessionCommand({ rawInput, startedAt: receivedAt });
}

function ensureAgentIsStored(rawInput: RawHookInput, receivedAt: number){
    if(!rawInput.agent_id){
        return;
    }
    handleAddAgentCommand({ rawInput, createdAt: receivedAt });
}