import { useState } from 'react';
import { useDashboard } from '../hooks/useDashboard'
import { LaunchInput } from './Launch';
import { LiveSessionView } from './views/LiveSessionView';
import { HistorySessionsView } from './views/HistorySessionsView';

type View = 'live' | 'history';

function App() {
  const { sessions, connected } = useDashboard();
  const latestSession = sessions.at(-1);
  const [view, setView] = useState<View>('live');
  
  return (
    <>
      <div className="app">
        <span>Online: {String(connected)}</span>
        <LaunchInput/>
        <button className={`tab ${view === 'live' ? 'active' : ''}`} onClick={() => setView('live')}>Live</button>
        <button className={`tab ${view === 'history' ? 'active' : ''}`} onClick={() => setView('history')}>History</button>
        {view === 'live' ? <LiveSessionView session={latestSession} /> : <HistorySessionsView/> }
      </div>
    </>
  )
}

export default App
