import { getMainAgentId, type RawHookInput } from "@ccd/shared";
import type { SessionHook } from "../queries/getSessionHooksQueryHandler.ts";
import { getFirstUserText } from "../transcript/transcriptHelpers.ts";
import { parseTranscript } from "../transcript/transcriptParser.ts";
import type { SessionTranscript } from "../queries/getSessionTranscriptsQueryHandler.ts";

export type AgentGoal = {
    agentId: string,
    parentId: string | undefined,
    spawnToolUseId: string | undefined,
    goal: string | undefined
}

export function getMainGoal(sessionId: string, hooks: SessionHook[]): AgentGoal{
    const mainAgentId = getMainAgentId(sessionId);
    const prompts = hooks.filter(x => x.agentId === mainAgentId && x.hookEventName === "UserPromptSubmit")
        .map(x => (JSON.parse(x.payload) as RawHookInput).prompt?.trim() ?? '')
        .filter(x => x !== '' && !x.startsWith('<'));

    return {
        agentId: mainAgentId,
        parentId: undefined, // doesn't exist on main agent
        spawnToolUseId: undefined, // doesn't exist on main agent
        goal: prompts.length > 0 ? prompts.join('\n') : undefined
    }
}

export function getSubagentGoals(sessionId: string, hooks: SessionHook[], transcripts: SessionTranscript[]): AgentGoal[]{
    const spawnHooks = getAgentSpawnHooks(hooks);

    return transcripts.filter(x => x.metadata !== undefined)
        .map(x => {
            const spawnToolUseId = x.metadata?.toolUseId ?? undefined;
            const spawnHook = spawnToolUseId ? spawnHooks.get(spawnToolUseId) : undefined;
            const transcriptGoal = getFirstUserText(parseTranscript(x.content).transcriptLines);
            const hookGoal = spawnHook?.prompt;

            return {
                agentId: x.agentId,
                parentId: spawnHook?.agentId ?? `main_${sessionId}`,
                spawnToolUseId: spawnToolUseId,
                goal: transcriptGoal ?? hookGoal
            }
        })
}

type SpawnHook = { agentId: string, prompt: string | undefined };
function getAgentSpawnHooks(hooks: SessionHook[]): Map<string, SpawnHook>{
    const spawnHooksByToolUseId = new Map<string, SpawnHook>();
    hooks.filter(x => x.hookEventName === "PreToolUse")
        .forEach(x => {
            const rawInput = JSON.parse(x.payload) as RawHookInput;
            if(rawInput.tool_name?.toLowerCase() !== 'agent' || !rawInput.tool_use_id){
                return;
            }
            const prompt = rawInput.tool_input?.prompt;
            spawnHooksByToolUseId.set(rawInput.tool_use_id, { agentId: x.agentId, prompt: typeof prompt === 'string' ? prompt : undefined });
        });
    return spawnHooksByToolUseId;
}