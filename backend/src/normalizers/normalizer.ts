import { getMainAgentId, type DashboardEvent } from '@ccd/shared'
import type { RawHookInput } from '@ccd/shared';
import { normalizeToolTarget } from './toolNormalizer.ts';
import { normalizeToolReach } from './reachNormalizer.ts';

export function normalizeHarnessHookToDashboardEvent(rawInput: RawHookInput, receivedAt: number): DashboardEvent | null {
    if(rawInput == null || rawInput == undefined){
        return null;
    }

    const hookEventName = rawInput.hook_event_name;
    const sessionId = rawInput.session_id;
    
    if(!hookEventName || !sessionId){
        return null;
    }
    
    const agent_id = rawInput.agent_id;
    const eventBaseFields = { sessionId, receivedAt, agentId: agent_id ?? getMainAgentId(sessionId) };

    switch(hookEventName){
        case "SessionStart":
            return { ...eventBaseFields, type: 'session_start', cwd: rawInput.cwd ?? "No current working directory recorded" };
        case "SessionEnd": 
            return { ...eventBaseFields, type: 'session_end'};
        case "UserPromptSubmit":
            return { ...eventBaseFields, type: 'prompt', text: rawInput.prompt ?? "No prompt recorded" };
        case "PreToolUse":
            if(!rawInput.tool_use_id){
                return null;
            }
            
            return { ...eventBaseFields, 
                type: 'tool_start', 
                toolUseId: rawInput.tool_use_id ?? "Unknown tool id", 
                toolName: rawInput.tool_name ?? "Unknown tool name", 
                target: normalizeToolTarget(rawInput.tool_name, rawInput.tool_input),
                subagent_type: rawInput.subagent_type,
                description: rawInput.description,
                ...normalizeToolReach(rawInput.tool_name, rawInput.tool_input) };
        case "PostToolUse":
        case "PostToolUseFailure":
            if(!rawInput.tool_use_id){
                return null;
            }
            return { ...eventBaseFields, type: 'tool_end', 
                toolUseId: rawInput.tool_use_id ?? "Unknown tool id", 
                durationMs: rawInput.duration_ms,
                failed: hookEventName === "PostToolUseFailure" };
        case "SubagentStart":
            return { ...eventBaseFields, 
                type: 'subagent_start', 
                agentType: rawInput.agent_type ?? "Unknown agent type"};
        case "SubagentStop":
            return { ...eventBaseFields, type: 'subagent_stop'};
        case "Stop":
        case "StopFailure":
            return { ...eventBaseFields, type: 'stop' };
        case "InstructionsLoaded":
            return { ...eventBaseFields, type: 'instructions_loaded',
                filePath: rawInput.file_path ?? "Unknown file path",
                memoryType: rawInput.memory_type ?? "Unknown scope of the file",
                loadReason: rawInput.load_reason ?? "Unknown load reason",
                triggerFilePath: rawInput.trigger_file_path ?? "Unknown path to the file whose access triggered this load",
                parentFilePath: rawInput.parent_file_path ?? "Unknown path to the parent instruction file that included this instruction" };
        case "UserPromptExpansion":
            return {...eventBaseFields, type: 'user_prompt_expansion',
                expansionType: rawInput.expansion_type,
                commandName: rawInput.command_name, 
                commandSource: rawInput.command_source, 
            }
        default: 
            return null;
    }
}

