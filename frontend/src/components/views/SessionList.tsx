import type { SessionSummary } from "@ccd/shared"

type SessionListProps = {
    summaries: SessionSummary[],
    selectedId: string | null,
    onSelect: (sessionId: string) => void
}

export function SessionList({ summaries, selectedId, onSelect }: SessionListProps) {
    if(summaries.length === 0){
        return (<p className="muted">No ended sessions</p>);
    }

    const folderName = (path: string) => path.split(/[\\/]/).pop() || 'unknown folder';
    
    const listSessions = summaries.map(x => {
        return(
            <li key={x.sessionId} title={x.sessionId}
            className={`row ${x.sessionId === selectedId ? 'selected' : ''}`}
            onClick={() => onSelect(x.sessionId)}>
                <span className="time">{new Date(x.endedAt).toLocaleString()}</span>
                <span className="target">{folderName(x.cwd)}</span>
                <span className="dur">{x.endedAt - x.startedAt}</span>
            </li>
        )
    });
    
    return(
        <ul className="list">
            {listSessions}
        </ul>
    )
}