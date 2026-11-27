import { database } from "../database/database.ts"

export type UpdateAgentCommand = {
    agentId: string | undefined,
    endedAt?: number | undefined,
    parentId?: string | undefined,
    spawnToolUseId?: string | undefined,
    goal?: string | undefined
}

export function handleUpdateAgentCommand({ agentId, endedAt, parentId, spawnToolUseId, goal }: UpdateAgentCommand): void{
    if(!agentId){
        console.log(`ERROR: agent id not found when updating agent.`);
        return;
    }
    if(endedAt){
        updateAgentEndDate.run(endedAt, agentId);
    }
    if(goal){
        updateAgentGoal.run(parentId ?? null, spawnToolUseId ?? null, goal, agentId);
    }
}

const updateAgentEndDate = database.prepare(`
    UPDATE agent SET ended_at = ? WHERE id = ? AND ended_at IS NULL
`);

const updateAgentGoal = database.prepare(`
    UPDATE agent SET parent_id = ?, spawn_tool_use_id = ?, goal = ?
    WHERE id = ?
`);