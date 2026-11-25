import type { SessionSummary, Session } from "@ccd/shared";
import { useEffect, useState } from "react";
import { Panel } from "../Panel";
import { LiveSessionView } from "./LiveSessionView";
import { SessionList } from "./SessionList";

export function HistorySessionsView() {
    const [summaries, setSummaries] = useState<SessionSummary[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [session, setSession] = useState<Session | undefined>(undefined);

    useEffect(() => {
        let ignore = false;
        fetch('/api/sessions')
            .then(res => res.json())
            .then((data: SessionSummary[]) => {
                if(!ignore){
                    setSummaries(data);
                }
            })
            .catch(err => console.log("ERROR: failed to load sessions. ", err));

        return () => { ignore = true; };
    }, []);

    useEffect(() => {
        if(!selectedId){
            return;
        }
        let ignore = false;
        fetch(`/api/sessions/${encodeURIComponent(selectedId)}`)
            .then(res => res.ok ? res.json() : undefined)
            .then((data: Session | undefined) => {
                if(!ignore) {
                    setSession(data);
                }
            })
            .catch(err => console.log(`ERROR: failed to load session with id ${selectedId}. `, err));
        
            return () => { ignore = true; };
    }, [selectedId]);

    return(
        <div className='history'>
            <Panel title="Sessions">
                <SessionList summaries={summaries} selectedId={selectedId} onSelect={setSelectedId} />
            </Panel>
            <LiveSessionView key={selectedId ?? 'none'} session={session}/>
        </div>
    )
}