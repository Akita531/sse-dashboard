import type { CommonFields } from "./rawHookInput.ts"

export type ToolSearchInput = CommonFields & {
    query: string,
    max_results: number
}

export type ReadInput = CommonFields & {
    file_path: string,
    offset?: number | undefined,
    limit?: number | undefined
}

export type EditInput = CommonFields & {
    file_path: string,
    old_string: string,
    new_string: string,
    replace_all: boolean
}

export type WriteInput = CommonFields & {
    file_path: string,
    content: string
}

export type GlobInput = CommonFields & {
    pattern: string,
    path: string
}

export type GrepInput = CommonFields & {
    pattern: string,
    path?: string | undefined,
    glob?: string | undefined,
    output_mode: string,
    "-i": boolean,
    multiline: boolean 
}

export type BashInput = CommonFields & {
    command: string,
    run_in_background: boolean,
    description?: string | undefined,
    timeout?: number | undefined,
}

export type SkillInput = CommonFields & {
    skill: string
}

export type AgentInput = CommonFields & {
    prompt: string,
    description: string,
    subagent_type: string,
    model?: string | undefined
}

export type PowerShellInput = CommonFields & {
    command: string,
    description?: string | undefined,
    timeout?: number | undefined,
    run_in_background?: boolean | undefined
}

export type ListMcpResourcesInput = CommonFields & {
    server?: string | undefined
}

export type ReadMcpResourceInput = CommonFields & {
    server: string,
    uri: string
}

export type ReportFindingsInput = CommonFields & {
    findings: unknown[],
    level?: string | undefined
}

export type ListAgentsInput = CommonFields & {
    q?: string | undefined,
    channel?: string | undefined
}

export type SendFeedbackInput = CommonFields & {
    type: string,
    title: string,
    details: string
}

export type SendMessageInput = CommonFields & {
    to: string,
    message: string
}