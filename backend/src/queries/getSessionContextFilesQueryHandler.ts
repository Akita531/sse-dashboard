import { database } from "../database/database.ts"

export type GetSessionContextFilesQuery = {
    sessionId: string
}

export type LoadedContextFile = {
    agentId: string,
    contextFileId: string,
    filePath: string,
    memoryType: string | undefined,
    loadReason: string | undefined,
    loadedAt: number,
    hash: string,
    content: string
}

export function handleGetSessionContextFilesQuery({ sessionId }: GetSessionContextFilesQuery): LoadedContextFile[]{
    const contextFileRows = selectContextFiles.all(sessionId) as Row[];
    const loadedByAgentAndFile = new Map<string, LoadedContextFile>();

    contextFileRows.forEach(x => {
        const key = `${x.agent_id},${x.context_file_id}`;
        if(loadedByAgentAndFile.has(key)){
            return;
        }
        loadedByAgentAndFile.set(key, {
            agentId: x.agent_id,
            contextFileId: x.context_file_id,
            filePath: x.file_path,
            memoryType: x.memory_type ?? undefined,
            loadReason: x.load_reason ?? undefined,
            loadedAt: x.loaded_at,
            hash: x.hash,
            content: x.content
        });
    });

    return [...loadedByAgentAndFile.values()];
}

type Row = {
    agent_id: string,
    context_file_id: string,
    file_path: string,
    memory_type: string | null,
    load_reason: string | null,
    loaded_at: number,
    hash: string,
    content: string
}

const selectContextFiles = database.prepare(`
    SELECT cfl.agent_id, cfl.context_file_id, cfl.file_path, cfl.memory_type, cfl.load_reason, cfl.loaded_at, cf.hash, cf.content
    FROM context_file_load cfl
    JOIN context_file cf ON cf.id = cfl.context_file_id
    JOIN agent a ON a.id = cfl.agent_id
    WHERE a.session_id = ?
`);