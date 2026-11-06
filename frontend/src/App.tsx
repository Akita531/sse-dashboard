import { AgentTree } from './AgentHierarchy';
import { useDashboard } from './useDashboard'

function App() {
  const { sessions, connected } = useDashboard();

  const latestSession = sessions.at(-1);
  const listSessionTools = latestSession?.tools.map(tool => {
    return <li key={tool.toolUseId}>{tool.toolName}: {tool.status} | duration: {String(tool.durationMs)} | Target: {tool.target}</li>
    })

  return (
    <>
      <h3>Online: {String(connected)}</h3>

      {latestSession && <AgentTree agents={latestSession.agents}/>}
      <ul>{listSessionTools}</ul>
    </>
  )
}

export default App
