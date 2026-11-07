import type { LaunchResult } from "@ccd/shared";
import { useState, type SubmitEvent } from "react";

export function LaunchInput(){
    const [launchPath, setLaunchPath] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [launchId, setLaunchId] = useState<string | null>(null);

    async function submit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault(); // prevent reload, maybe rewrite with newer react version?
        setBusy(true);
        setError(null);
        setLaunchId(null);

        try {
            const result = await fetch('/api/launch', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ launchPath }),
            });
            const body = (await result.json().catch(() => {
                console.log("ERROR: Failed to parse body of launch response.");
            })) as LaunchResult;

            if (!result.ok) {
                setError(body.error ?? `ERROR: Launch failed (HTTP ${result.status})`);
                return;
            }

            if(!body.launchId){
                console.log("WARNING: Launch was successful but launchId is missing")
            }
            setLaunchId(body.launchId ?? null);
        } catch {
            setError('Backend is not reachable');
        } finally {
            setBusy(false);
        }
    }

    return(
        <form className="launch-form" onSubmit={submit}>
            <input
                className="launch-input" 
                value={launchPath} 
                onChange={(event) => setLaunchPath(event.target.value)} 
                placeholder="C:\path\to\project"
                size={100}
                disabled={busy}
            />
            <button 
                className="launch-button"
                type="submit"
                disabled={busy || launchPath.trim() === ''}
            >Launch</button>
            <p
                className={`launch-status ${error ? 'error' : ''}`} title={error ?? undefined}
            >{error ?? (launchId ? `Sandbox started (${launchId.slice(0, 10)})` : '')}
            </p>
        </form>
    )
}