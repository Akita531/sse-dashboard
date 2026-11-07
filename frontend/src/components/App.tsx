import { AgentTree } from '../components/AgentHierarchy';
import { Panel } from '../components/Panel';
import { useAgentSelection } from '../hooks/useAgentSelection';
import { useDashboard } from '../hooks/useDashboard'
import type { AgentSelection } from '../models/agentSelection';
import { InstructionsContext } from './InstructionsContext';
import { LaunchInput } from './Launch';
import { ToolsTable } from './ToolsTable';

function App() {
  const { sessions, connected } = useDashboard();
  const latestSession = sessions.at(-1);
  const agentSelection: AgentSelection = useAgentSelection(latestSession);
  
  return (
    <>
      <div className="app">
        <span>Online: {String(connected)}</span>
        <LaunchInput/>
        <div className="grid">
          <Panel title="Agents">
            {latestSession && <AgentTree agents={latestSession.agents} selectedAgentId={agentSelection.agent?.agentId} onSelect={agentSelection.select}/>}
          </Panel>
          <Panel title={`Tools: ${agentSelection.agent?.agentType ?? '-'}`}>
            <ToolsTable tools={agentSelection.tools} />
          </Panel>
          <Panel title={`Instructions Context: ${agentSelection.agent?.agentType ?? '-'}`}>
            <InstructionsContext instructions={agentSelection.instructions} />
          </Panel>
        </div>
      </div>
    </>
  )
}

export default App
