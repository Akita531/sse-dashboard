import type { CommonFields } from "./rawHookInput.ts"

type ToolInput = {
    // Grep
    pattern?: string, // also Glob
    path?: string, // also Glob
    output_mode?: string

    // Bash
    command?: string, // also: PowerShell
    description?: string, // also: PowerShell
    timeout?: number, // also: PowerShell
    run_in_background?: boolean, // also: PowerShell

    // PowerShell
    //...
}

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