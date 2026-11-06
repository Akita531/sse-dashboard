import { useDashboard } from './useDashboard'

function App() {
  const { sessions, connected } = useDashboard();

  const listSessionTools = sessions.map(session => {
    return <ul key={session.sessionId}>{
      session.tools.map(tool =>
        <li key={tool.toolUseId}>{tool.toolName}: {tool.status} | duration: {String(tool.durationMs)} | Target: {tool.target}</li>
      )}</ul>
    })

  return (
    <>
    <h3>Online: {String(connected)}</h3>

    {listSessionTools}
    </>
  )
}

export default App
