import type { TranscriptLine } from "./transcriptParser.ts";

export type UserPrompt = { promptId: string | undefined, text: string, timestamp: string | undefined };
export function getUserPrompts(transcriptLines: TranscriptLine[]): UserPrompt[]{
    return transcriptLines
        .filter(x => x.type === 'user' && !x.isMeta && typeof x.message?.content === 'string')
        .map(x => ({ promptId: x.promptId, text: x.message!.content as string, timestamp: x.timestamp }))
        .filter(x => !x.text.startsWith('<')); // filters out system text, those have <something> format.
}

export type AgentSpawn = { agentId: string, toolUseId: string | undefined, prompt: string | undefined, description: string | undefined };
export function getAgentSpawns(transcriptLines: TranscriptLine[]): AgentSpawn[]{
    return transcriptLines
        .filter(x => typeof x.toolUseResult?.agentId === 'string')
        .map(x => ({
            agentId: x.toolUseResult!.agentId as string,
            toolUseId: getToolUseId(x.message?.content),
            prompt: x.toolUseResult!.prompt as string | undefined,
            description: x.toolUseResult!.description as string | undefined
        }))
}

function getToolUseId(content: unknown): string | undefined{
    if(!Array.isArray(content)){
        return undefined;
    }
    const toolResultData = content.find(x => x?.type === 'tool_result');
    return toolResultData?.tool_use_id;
}

export function getFirstUserText(transcriptLines: TranscriptLine[]): string | undefined{
    const firstText = transcriptLines.find(x => x.type === 'user' && typeof x.message?.content === 'string');
    return firstText?.message?.content as string | undefined;
}