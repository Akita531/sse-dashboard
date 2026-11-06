import type { DashboardAgent } from "@ccd/shared";

export function AgentTree({ agents } : { agents: DashboardAgent[] }){
    const mainAgent = agents.find(x => x.agentId === 'main');
    return(
    <ul className="list">
            {mainAgent && <AgentNode agent={mainAgent} agents={agents}/>}
        </ul>
    )
}

export function AgentNode({ agent, agents }: { agent: DashboardAgent, agents: DashboardAgent[] }) {
    const listSubagents = agents
        .filter(x => x.parentId === agent.agentId)
        .map(x => {
            return <AgentNode key={x.agentId} agent={x} agents={agents}/>
        })
    
    return(
        <li>
            <div className="row">
                <span className={`badge ${agent.state}`}>{agent.state}</span>
                <span className="type">{agent.agentType}</span>
                <span className="description">{agent.description}</span>
            </div>

            { listSubagents.length > 0 && <ul className="list">{listSubagents}</ul> }
        </li>
    )
}