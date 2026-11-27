import { getMainAgentId, type RawHookInput } from "@ccd/shared"
import { createHash, randomUUID } from "node:crypto";
import { database } from "../database/database.ts";

export type AddContextFileCommand = {
    rawInput: RawHookInput
    content: string,
    receivedAt: number
}

export function handleAddContextFileCommand({ rawInput, content, receivedAt }: AddContextFileCommand): void{
    if(!validate(rawInput)){
        return;
    }

    const hash = createHash('sha256').update(content).digest('hex');
    const contextFileIdRow = selectContextFile.get(hash) as { id: string } | undefined;
    let contextFileId = contextFileIdRow?.id;
    if(!contextFileId){
        contextFileId = randomUUID();
        insertContextFile.run(contextFileId, hash, content, rawInput.file_path!);
    }
    insertInstructionLoad.run(randomUUID(), contextFileId, rawInput.agent_id ?? getMainAgentId(rawInput.session_id!), 
        rawInput.file_path!, rawInput.memory_type ?? null, rawInput.load_reason ?? null, receivedAt);
}

function validate(rawInput: RawHookInput): boolean{
    if(!rawInput.session_id){
        console.log("ERROR: session ID is missing when trying to add context file.");
        return false;
    }
    if(!rawInput.file_path){
        console.log("ERROR: file path is missing when trying to add context file.");
        return false;
    }

    return true;
}

const selectContextFile = database.prepare(`
    SELECT id FROM context_file WHERE hash = ?
`);

const insertContextFile = database.prepare(`
    INSERT INTO context_file (id, hash, content, title)
    VALUES(?, ?, ?, ?)
`);

const insertInstructionLoad = database.prepare(`
    INSERT INTO context_file_load (id, context_file_id, agent_id, file_path, memory_type, load_reason, loaded_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
`);