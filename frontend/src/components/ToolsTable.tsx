import type { DashboardAgent, ToolCall } from "@ccd/shared";

export function ToolsTable({ agent, tools }: { agent: DashboardAgent | undefined, tools: ToolCall[] }){
    if(!agent){
        return(
            <p className="empty">No selected agent</p>
        )
    }
    
    const toolsRows = tools.map(x =><ToolRow key={x.toolUseId} tool={x}/>)
    return(
        <table className="tool-table">
            <caption>{agent.agentType}</caption>
            <thead>
                <tr>
                    <th className="col-tool">Tool</th>
                    <th className="col-status">Status</th>
                    <th className="col-duration">Duration (ms)</th>
                    <th>Target</th>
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
            <td>{tool.toolName}</td>
            <td>{tool.status}</td>
            <td className="duration">{tool.durationMs != undefined && Math.round(tool.durationMs)}</td>
            <td className="target" title={tool.target}>{tool.target}</td>
        </tr>
    )
}