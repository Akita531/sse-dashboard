import type { Session } from "@ccd/shared";
import { useAgentSelection } from "../../hooks/useAgentSelection.ts";
import type { AgentSelection } from "../../models/agentSelection.ts";
import { Panel } from "../Panel.tsx";
import { ToolsTable } from "../ToolsTable.tsx";
import { InstructionsContext } from "../InstructionsContext.tsx";
import { AgentTree } from "../AgentHierarchy.tsx";

export function LiveSessionView({ session }: { session: Session | undefined }) {
    const agentSelection: AgentSelection = useAgentSelection(session);
    return(
        <div className="grid">
          <Panel title="Agents">
            {session && <AgentTree agents={session.agents} selectedAgentId={agentSelection.agent?.agentId} onSelect={agentSelection.select}/>}
          </Panel>
          <Panel title={`Tools: ${agentSelection.agent?.agentType ?? '-'}`}>
            <ToolsTable tools={agentSelection.tools} />
          </Panel>
          <Panel title={`Instructions Context: ${agentSelection.agent?.agentType ?? '-'}`}>
            <InstructionsContext instructions={agentSelection.instructions} />
          </Panel>
        </div>
    )
}