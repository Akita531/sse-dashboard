import type { AgentInput, BashInput, EditInput, GlobInput, GrepInput, ReadInput, SkillInput, WriteInput } from "../models/toolInput.ts";

export function normalizeToolTarget(toolName: string | undefined, toolInput: unknown): string {
    if(!toolName){
        return `ERROR: ToolName is missing: ${toolName}`
    }
    
    if(!(typeof toolInput === 'object' && toolInput != null)){
        console.log("ERROR: ToolInput: ");
        console.log(toolInput);
        return "Something is wrong with toolInput, check logs";
    }

    switch(toolName){
        case 'Agent':{
            const input = toolInput as AgentInput
            return input.description
        }
        case 'Bash':{
            const input = toolInput as BashInput;
            return input.command;
        }
        case 'Edit':{
            const input = toolInput as EditInput;
            return input.file_path;
        }
        case 'Read':{
            const input = toolInput as ReadInput;
            return input.file_path;
        }
        case 'Write':{
            const input = toolInput as WriteInput;
            return input.file_path;
        }
        case 'Glob':{
            const input = toolInput as GlobInput;
            return input.pattern;
        }
        case 'Grep':{
            const input = toolInput as GrepInput;
            return input.pattern;
        }
        case 'Skill':{
            const input = toolInput as SkillInput
            return input.skill
        }
        case 'EndConversation':
        case 'EnterPlanMode':
        case 'ExitPlanMode':
        case 'EnterWorktree':
        case 'ExitWorktree':
        case 'ListAgents':
        case 'ListMcpResourcesTool':
        case 'LSP':
        case 'Monitor':
        case 'NotebookEdit':
        case 'Powershell':
        case 'PushNotification':
        case 'ReadMcpResourceTool':
        case 'RemoteTrigger':
        case 'ReportFindings':
        case 'ScheduleWakeup':
        case 'SendFeedback':
        case 'SendMessage':
        case 'SendUserFile':
        case 'ShareOnboardingGuide':
        case 'Artifact':
        case 'AskUserQuestion':
        case 'CronCreate':
        case 'CronDelete':
        case 'CronList':
        case 'SubagentHandback':
        case 'TaskCreate':
        case 'TaskGet':
        case 'TaskList':
        case 'TaskStop':
        case 'TaskUpdate':
        case 'TodoWrite':
        case 'ToolSearch':
        case 'WaitForMcpServers':
        case 'WebFetch':
        case 'WebSearch':
        case 'Workflow':
        default:
            console.log("WARNING: Unhandled tool name ");
            console.log(toolName);
            console.log("\t Unhandled tool input ")
            console.log(toolInput);
            return 'Unknown target'
    }
}