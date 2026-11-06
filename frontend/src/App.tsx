import { AgentTree } from './AgentHierarchy';
import { Panel } from './Panel';
import { useDashboard } from './useDashboard'

function App() {
  const { sessions, connected } = useDashboard();

  const latestSession = sessions.at(-1);
  const listSessionTools = latestSession?.tools.map(tool => {
    return <li key={tool.toolUseId}>{tool.toolName}: {tool.status} | duration: {String(tool.durationMs)} | Target: {tool.target}</li>
    })

  return (
    <>
      <div className="app">
        <span>Online: {String(connected)}</span>
        <div className="grid">
          <Panel title="Agents">
            {latestSession && <AgentTree agents={latestSession.agents}/>}
          </Panel>
          <Panel title="Tools">
            <ul>{listSessionTools}</ul>
          </Panel>
        </div>
      </div>
    </>
  )
}

export default App
