import type { DashboardAgent, ToolCall } from "@ccd/shared";

export function ToolsTable({ agent, tools }: { agent: DashboardAgent | undefined, tools: ToolCall[] }){
    if(!agent){
        return(
            <p className="empty">No selected agent</p>
        )
    }
    
    const toolsRows = tools.map(x =><ToolRow key={x.toolUseId} tool={x}/>)
    return(
        <table>
            <caption>{agent.agentType}</caption>
            <thead>
                <tr>
                    <th>Status</th>
                    <th>Tool</th>
                    <th>Duration (ms)</th>
                </tr>
            </thead>
            <tbody>
                {toolsRows.length > 0 && toolsRows}
            </tbody>
        </table>
    );
}

export function ToolRow({ tool }: { tool: ToolCall }){
    return(
        <tr>
            <td>{tool.status}</td>
            <td>{tool.toolName}</td>
            <td>{tool.durationMs != undefined && Math.round(tool.durationMs)}</td>
        </tr>
    )
}