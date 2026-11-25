import type { RawHookInput } from "@ccd/shared";
import { handleAddContextFileCommand } from "../commands/addContextFileCommandHandler.ts";
import { handleAddAgentCommand } from "../commands/addAgentCommandHandler.ts";
import { handleAddSessionCommand } from "../commands/addSessionCommandHandler.ts";

export function saveContextFile(rawInput: RawHookInput | undefined, content: unknown | undefined, receivedAt: number): void{
   if(!rawInput){
        console.log("ERROR: no hook found in context file request");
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