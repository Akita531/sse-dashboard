import type { ToolCall } from "@ccd/shared";
import { useState } from "react";

type ToolGroup = {
    toolName: string,
    calls: ToolCall[],
    ok: number,
    failed: number,
    interrupted: number,
    running: number,
    totalMs: number
}

export function ToolsTable({ tools }: { tools: ToolCall[] }){
    const [openTools, setOpenTools] = useState<Set<string>>(new Set());

    const toggleTools = (toolName: string) => {
        const newTools = new Set(openTools);
        if(newTools.has(toolName)) {
            newTools.delete(toolName);
        } else {
            newTools.add(toolName);
        }
        setOpenTools(newTools);
    }

    if(!tools){
        return(
            <p className="empty">No tools invoked</p>
        )
    }

    const buildToolGroups = (toolCalls: ToolCall[]): ToolGroup[] => {
        const groups = new Map<string, ToolGroup>();
        toolCalls.forEach(x => {
            let group = groups.get(x.toolName);
            if(!group){
                group = { toolName: x.toolName, calls: [], ok: 0, failed: 0, interrupted: 0, running: 0, totalMs: 0 };
                groups.set(x.toolName, group);
            }
            group.calls.push(x);
            switch(x.status){
                case 'failed':
                    group.failed++;
                    break;
                case 'interrupted':
                    group.interrupted++;
                    break;
                case 'ok':
                    group.ok++;
                    break;
                case 'running':
                    group.running++;
                    break;
                default:
                    console.log(`WARNING: Unhandled tool call status in grouping. ${x.toolName}: ${x.status}`);
            }
        })

        return[...groups.values()];
    }
    const toolGroups = buildToolGroups(tools);
    
    const toolsRow = (tool: ToolCall) => <ToolRow key={tool.toolUseId} tool={tool}/>
    return(
        <table className="tool-table">
            <thead>
                <tr>
                    <th className="col-tool">Tool</th>
                    <th className="col-status">Status</th>
                    <th className="col-duration">Duration (ms)</th>
                    <th>Target</th>
                </tr>
            </thead>
            {toolGroups.map(x => {
                const isOpen = openTools.has(x.toolName);
                return(
                    <tbody key={x.toolName}>
                        <tr className="group-row" onClick={() => toggleTools(x.toolName)}>
                            <td>{isOpen ? '▾' : '▸'} {x.toolName}</td>
                            <td>
                                <div>{x.calls.length} calls</div>
                                <div>{x.failed} failed</div>
                                <div>{x.interrupted} interrupted</div>
                                <div>{x.running} running</div>
                                <div>{x.ok} ok</div>
                            </td>
                            <td>
                                {Math.round(x.totalMs)}
                            </td>
                        </tr>
                        {isOpen && x.calls.map(x => toolsRow(x))}
                    </tbody>
                );
            })}
            
        </table>
    );
}

export function ToolRow({ tool }: { tool: ToolCall }){
    return(
        <tr>
            <td>{tool.toolName}</td>
            <td>{tool.status}</td>
            <td className="duration">{tool.durationMs != undefined && Math.round(tool.durationMs)}</td>
            <td className="target" title={tool.target}>{tool.target}</td>
        </tr>
    )
}