import { database } from "../database/database.ts"

export type GetSessionTranscriptQuery = {
    sessionId: string
}

export type SubagentMetadata = {
    agentType: string | null,
    description: string | null,
    toolUseId: string | null
}

export type SessionTranscript = {
    agentId: string,
    metadata: SubagentMetadata | undefined
    content: string,
    receivedAt: number
}

export function handleGetSessionTranscriptsQuery({ sessionId }: GetSessionTranscriptQuery): SessionTranscript[]{
    const transcriptRows = selectTranscripts.all(sessionId) as Row[];
    const latestByAgent = new Map<string, SessionTranscript>();

    transcriptRows.forEach(x => {
        latestByAgent.set(x.agent_id, {
            agentId: x.agent_id,
            metadata: parseMetadata(x.meta, x.agent_id),
            content: x.content,
            receivedAt: x.received_at
        })
    });
    return [...latestByAgent.values()];
}

function parseMetadata(metadata: string | null, agentId: string): SubagentMetadata | undefined{
    if(!metadata){
        return undefined;
    }
    try{
        return JSON.parse(metadata) as SubagentMetadata;
    } catch (err) {
        console.log(`ERROR: failed to parse meta for agent with id ${agentId}. `, err);
        return undefined;
    }
}

type Row = { agent_id: string, meta: string | null, content: string, received_at: number };
const selectTranscripts = database.prepare(`
    SELECT agent_id, meta, content, received_at FROM transcript
    WHERE session_id = ?
    ORDER BY received_at
`);