import type { RawHookInput } from "@ccd/shared";
import type { SessionHook } from "../queries/getSessionHooksQueryHandler.ts";
import { normalizeToolTarget } from "../normalizers/toolNormalizer.ts";

export type ActivityKind = 'path' | 'command' | 'pattern' | 'skill';
export type Activity = {
    kind: ActivityKind,
    toolName: string,
    value: string
}

const activityKindByToolName: Record<string, ActivityKind> = {
    Read: 'path',
    Write: 'path',
    Edit: 'path',
    Bash: 'command',
    PowerShell: 'command',
    Grep: 'pattern',
    Glob: 'pattern',
    Skill: 'skill'
}

export function getAgentActivities(hooks: SessionHook[]): Map<string, Activity[]>{
    const activitiesByAgent = new Map<string, Activity[]>();
    const seen = new Set<string>();

    hooks.filter(x => x.hookEventName === 'PreToolUse')
        .forEach(x => {
            const rawInput = JSON.parse(x.payload) as RawHookInput;
            const toolName = rawInput.tool_name;
            const kind = toolName ? activityKindByToolName[toolName] : undefined;
            if(!toolName || !kind){
                return;
            }
            const value = normalizeToolTarget(toolName, rawInput.tool_input).trim();
            const key = `${x.agentId},${kind},${value}`;
            if(value === '' || seen.has(key)){
                return;
            }
            seen.add(key);

            const activities = activitiesByAgent.get(x.agentId) ?? [];
            activities.push({ kind, toolName, value });
            activitiesByAgent.set(x.agentId, activities);
        });
        
    return activitiesByAgent;
}