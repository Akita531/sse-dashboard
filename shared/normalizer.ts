import type { DashboardEvent } from './dashboardTypes'

export function NormalizeHarnessHookToDashboardEvent(rawInput: RawHook): DashboardEvent | null {
    if(rawInput == null || rawInput == undefined){
        return null;
    }

    //console.log(JSON.stringify(rawInput, null, 5));

    const hookEventName = rawInput.hook_event_name;
    const sessionId = rawInput.session_id;
    const agent_id = rawInput.agent_id;

    console.log("hookEventName: "+ hookEventName);
    console.log("tool_use_id: "+ rawInput.tool_use_id);
    
    if(!hookEventName || !sessionId){
        return null;
    }
    
    const eventBaseFields = { sessionId, receivedAt: Date.now(), agentId: agent_id ?? 'main' };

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
                tool: rawInput.tool_name ?? "Unknown tool name", 
                target: "Something. Will be added later." };
        case "PostToolUse":
        case "PostToolUseFailure":
            if(!rawInput.tool_use_id){
                return null;
            }
            return { ...eventBaseFields, type: 'tool_end', 
                toolUseId: rawInput.tool_use_id ?? "Unknown tool id", 
                durationMs: rawInput.duration_ms };
        case "SubagentStart":
            return { ...eventBaseFields, 
                type: 'subagent_start', 
                agentType: rawInput.agent_type ?? "Unknown agent type"};
        case "SubagentStop":
            return { ...eventBaseFields, type: 'subagent_stop'};
        case "Stop":
            return { ...eventBaseFields, type: 'stop' };
        case "InstructionsLoaded":
            return { ...eventBaseFields, type: 'instructions',
                filePath: rawInput.file_path ?? "Unknown file path",
                memoryType: rawInput.memory_type ?? "Unknown scope of the file",
                loadReason: rawInput.load_reason ?? "Unknown load reason",
                triggerFilePath: rawInput.trigger_file_path ?? "Unknown path to the file whose access triggered this load",
                parentFilePath: rawInput.parent_file_path ?? "Unknown path to the parent instruction file that included this instruction" };
        default: 
            return null;
    }
}

type ToolInput = {
    // ToolSearch
    query?: string,
    max_results?: number,

    // Grep
    pattern?: string, // also Glob
    path?: string, // also Glob
    output_mode?: string

    // Write
    file_path?: string, // also: Edit, Read
    content?: string,

    // Edit
    old_string?: string,
    new_string?: string,
    replace_all?: boolean

    // Read
    offset?: number // optional line number to start reading from
    limit?: number // optional number of lines to read


    // Bash
    command?: string, // also: PowerShell
    description?: string, // also: PowerShell
    timeout?: number, // also: PowerShell
    run_in_background?: boolean, // also: PowerShell

    // PowerShell
    //...
}

// Claude code sends its data in snake case so the fields here are snake case
export interface CommonFields {
  hook_event_name?: string
  session_id?: string
  transcript_path?: string
  cwd?: string
  permission_mode?: string
  // when the event comes from a subagent
  agent_id?: string      
  agent_type?: string
}

// Event-specific extras, all optional, merged into one bag
export interface AdditionalFields {
  // SessionStart
  source?: string
  model?: string

  // UserPromptSubmit
  prompt?: string

  // PreToolUse / PostToolUse / PostToolUseFailure
  tool_name?: string
  tool_use_id?: string
  tool_input?: Record<string, unknown>
  duration_ms?: number
  error?: string
  is_interrupt?: boolean

  // SubagentStop / Stop
  agent_transcript_path?: string
  stop_hook_active?: boolean

  // SessionEnd
  reason?: string

  // InstructionsLoaded
  file_path?: string
  memory_type?: string
  load_reason?: string
  trigger_file_path?: string,
  parent_file_path?: string
}

export type RawHook = CommonFields & AdditionalFields