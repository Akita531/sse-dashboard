import type { EditInput, GlobInput, GrepInput, Reach, ReadInput, WriteInput } from "@ccd/shared";
import path from "node:path";

const workspaceRoot = '/workspace';
const claudeInternalRoots = ['/home/node/.claude', '/tmp/claude-1000']; // fixed paths in the container

type ReachResult = { path?: string | undefined, reach?: Reach | undefined };

export function normalizeToolReach(toolName: string | undefined, toolInput: unknown): ReachResult {
    if(!toolName || !(typeof toolInput === 'object' && toolInput != null)){
        return {};
    }

    switch(toolName){
        case 'Read':{
            const input = toolInput as ReadInput;
            return classifyPath(input.file_path);
        }
        case 'Write':{
            const input = toolInput as WriteInput;
            return classifyPath(input.file_path);
        }
        case 'Edit':{
            const input = toolInput as EditInput;
            return classifyPath(input.file_path);
        }
        case 'Bash':
        case 'PowerShell':{
            return { reach: 'shell' };
        }
        default:
            return {};
    }
}

function classifyPath(rawPath: string): ReachResult{
    const resolvedPath = path.posix.resolve(workspaceRoot, rawPath);
    if(isUnder(resolvedPath, workspaceRoot)){
        return { path: resolvedPath, reach: 'inside' };
    }
    if(claudeInternalRoots.some(x => isUnder(resolvedPath, x))){
        return { path: resolvedPath, reach: 'internal' };
    }
    return { path: resolvedPath, reach: 'outside' };
}

function isUnder(filePath: string, root: string): boolean {
    return filePath === root || filePath.startsWith(root + '/');
}