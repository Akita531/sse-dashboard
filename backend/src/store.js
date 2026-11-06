import { applyEvent, createSession } from "@ccd/shared";
export function createStore(emit) {
    const sessions = new Map(); // Like dictionary in C#
    const ingestEvent = (event) => {
        const currentSession = sessions.get(event.sessionId) ?? createSession(event.sessionId);
        const newSession = applyEvent(currentSession, event);
        sessions.set(newSession.sessionId, newSession);
        emit({ type: 'event', event });
    };
    const snapshot = () => ({ type: 'snapshot', sessions: [...sessions.values()] });
    return {
        ingestEvent,
        snapshot,
        sessions
    };
}
