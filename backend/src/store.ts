import { applyEvent, createSession, type DashboardEvent, type ServerMessage, type Session } from "@ccd/shared";

export function createStore(emit: (serverMessage: ServerMessage) => void) {
    const sessions = new Map<string, Session>(); // Like dictionary in C#

    const ingestEvent = (event: DashboardEvent): void => {
        const currentSession = sessions.get(event.sessionId) ?? createSession(event.sessionId);

        const session = applyEvent(currentSession, event);

        sessions.set(session.sessionId, session);

        // Emiting only when session changed after applyEvent lowers the traffic
        if(!(session === currentSession)){
            emit({ type: 'event', event });
        }
    }

    const snapshot = (): ServerMessage => ({ type: 'snapshot', sessions: [...sessions.values()] });
    
    return{
        ingestEvent,
        snapshot,
        sessions
    }
}