import { database } from "../database/database.ts"

export type UpdateAgentCommand = {
    agentId: string | undefined,
    endedAt: number
}

export function handleUpdateAgentCommand({ agentId, endedAt }: UpdateAgentCommand): void{
    if(!agentId){
        console.log(`ERROR: agent id not found when updating agent.`);
        return;
    }
    updateAgent.run(endedAt, agentId);
}

const updateAgent = database.prepare(`
    UPDATE agent SET ended_at = ? WHERE id = ? AND ended_at IS NULL
`);