export function normalizeTarget(toolName, toolInput) {
    if (!toolName) {
        return `ERROR: ToolName is missing: ${toolName}`;
    }
    if (!(typeof toolInput === 'object' && toolInput != null)) {
        console.log("ERROR: ToolInput: ");
        console.log(toolInput);
        return "Something is wrong with toolInput, check logs";
    }
    switch (toolName) {
        case 'Agent':
        case 'Artifact':
        case 'AskUserQuestion':
        case 'Bash':
        case 'CronCreate':
        case 'CronDelete':
        case 'CronList':
        case 'Edit': {
            const input = toolInput;
            return input.file_path;
        }
        case 'Read': {
            const input = toolInput;
            return input.file_path;
        }
        case 'Write': {
            const input = toolInput;
            return input.file_path;
        }
        case 'Glob': {
            const input = toolInput;
            return input.pattern;
        }
        case 'Grep': {
            const input = toolInput;
            return input.pattern;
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
        case 'Skill':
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
            console.log("WARNING: Unhandled tool name " + { toolName });
            return 'Unknown target';
    }
}
