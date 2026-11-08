import type { AgentInput, BashInput, EditInput, GlobInput, GrepInput, ListAgentsInput, ListMcpResourcesInput, PowerShellInput, ReadInput, ReadMcpResourceInput, ReportFindingsInput, SendFeedbackInput, SendMessageInput, SkillInput, WriteInput } from "@ccd/shared";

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
        case 'PowerShell':{
            const input = toolInput as PowerShellInput;
            return input.command;
        }
        case 'ListMcpResourcesTool':{
            const input = toolInput as ListMcpResourcesInput;
            return input.server ?? 'all servers';
        }
        case 'ReadMcpResourceTool':{
            const input = toolInput as ReadMcpResourceInput;
            return `${input.server}: ${input.uri}`;
        }
        case 'ReportFindings':{
            const input = toolInput as ReportFindingsInput;
            return `${input.findings.length} findings`;
        }
        case 'ListAgents':{
            const input = toolInput as ListAgentsInput;
            return input.q ?? '';
        }
        case 'SendFeedback':{
            const input = toolInput as SendFeedbackInput;
            return input.title;
        }
        case 'SendMessage':{
            const input = toolInput as SendMessageInput;
            return `to ${input.to}`;
        }
        case 'EndConversation':
        case 'SubagentHandback':{
            return '';
        }
        case 'EnterPlanMode':
        case 'ExitPlanMode':
        case 'EnterWorktree':
        case 'ExitWorktree':
        case 'LSP':
        case 'Monitor':
        case 'NotebookEdit':
        case 'PushNotification':
        case 'RemoteTrigger':
        case 'ScheduleWakeup':
        case 'SendUserFile':
        case 'ShareOnboardingGuide':
        case 'Artifact':
        case 'AskUserQuestion':
        case 'CronCreate':
        case 'CronDelete':
        case 'CronList':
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