import type { FileRelevance, Session } from "@ccd/shared";
import { useAgentSelection } from "../../hooks/useAgentSelection.ts";
import type { AgentSelection } from "../../models/agentSelection.ts";
import { Panel } from "../Panel.tsx";
import { ToolsTable } from "../ToolsTable.tsx";
import { InstructionsContext } from "../InstructionsContext.tsx";
import { AgentTree } from "../AgentHierarchy.tsx";
import { ReachTree } from "../ReachTree.tsx";

type LiveSessionViewProps = { 
  session: Session | undefined,
  relevance?: FileRelevance[] | undefined
}

export function LiveSessionView({ session, relevance }: LiveSessionViewProps) {
    const agentSelection: AgentSelection = useAgentSelection(session);
    const agentRelevance = relevance?.filter(x => x.agentId === agentSelection.agent?.agentId);
    return(
        <div className="grid">
          <Panel title="Agents">
            {session && <AgentTree agents={session.agents} selectedAgentId={agentSelection.agent?.agentId} onSelect={agentSelection.select}/>}
          </Panel>
          <Panel title={`Tools: ${agentSelection.agent?.agentType ?? '-'}`}>
            <ToolsTable tools={agentSelection.tools} />
          </Panel>
          <Panel title={`Instructions Context: ${agentSelection.agent?.agentType ?? '-'}`}>
            <InstructionsContext instructions={agentSelection.instructions} relevance={agentRelevance}/>
          </Panel>
          <Panel title="Reach">
            <ReachTree tools={session?.tools ?? []} selectedAgentId={agentSelection.agent?.agentId}/>
          </Panel>
        </div>
    )
}