import type { DashboardAgent } from "@ccd/shared";

interface AgentTreeProps{ 
    agents: DashboardAgent[], 
    selectedAgentId: string | undefined, 
    onSelect: (agentId: string) => void 
}

export function AgentTree({ agents, selectedAgentId, onSelect } : AgentTreeProps){
    const mainAgent = agents.find(x => x.agentType === 'main');
    return(
    <ul className="list">
            {mainAgent && <AgentNode agent={mainAgent} agents={agents} selectedAgentId={selectedAgentId} onSelect={onSelect}/>}
        </ul>
    )
}

interface AgentNodeProps{ 
    agent: DashboardAgent, 
    agents: DashboardAgent[],
    selectedAgentId: string | undefined, 
    onSelect: (agentId: string) => void 
}

export function AgentNode({ agent, agents, selectedAgentId, onSelect }: AgentNodeProps) {
    const listSubagents = agents
        .filter(x => x.parentId === agent.agentId)
        .map(x => {
            return <AgentNode key={x.agentId} agent={x} agents={agents} selectedAgentId={selectedAgentId} onSelect={onSelect}/>
        })
    
    return(
        <li>
            <div className={`row ${selectedAgentId === agent.agentId ? 'selected' : ''}`} onClick={() => onSelect(agent.agentId) }>
                <span className={`badge ${agent.state}`}>{agent.state}</span>
                <span className="type">{agent.agentType}</span>
                <span className="description">{agent.description}</span>
            </div>

            { listSubagents.length > 0 && <ul className="list">{listSubagents}</ul> }
        </li>
    )
}