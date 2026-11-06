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
  subagent_type?: string
  description?: string

  // SessionEnd
  reason?: string

  // InstructionsLoaded
  file_path?: string
  memory_type?: string
  load_reason?: string
  trigger_file_path?: string,
  parent_file_path?: string

  // UserPromptExpansion
  expansion_type: string,
  command_name: string,
  command_args: string,
  command_source: string,
}

export type RawHookInput = CommonFields & AdditionalFields