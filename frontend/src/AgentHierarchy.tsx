import type { DashboardAgent } from "@ccd/shared";

export function AgentTree({ agents } : { agents: DashboardAgent[] }){
    const mainAgent = agents.find(x => x.agentId === 'main');
    return(
        <ul>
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
        <li>agentType: {agent.agentType} | description: {agent.description} | state: {agent.state}
            { listSubagents.length > 0 && <ul>{listSubagents}</ul> }
        </li>
    )
}