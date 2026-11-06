import { applyMessage, type ServerMessage } from "@ccd/shared";
import { useEffect, useReducer, useState } from "react";

export function useDashboard() {
    const [sessions, dispatch] = useReducer(applyMessage, [])

    const [connected, setConnected] = useState(false);


    useEffect(() => {
        const eventSource = new EventSource('/api/events');
        eventSource.onopen = () => {
            setConnected(true);
        }

        eventSource.onerror = () => {
            if(eventSource.readyState == EventSource.CLOSED){
                setConnected(false);
            }
        }

        eventSource.onmessage = (e) => {
            const message: ServerMessage = JSON.parse(e.data);
            dispatch(message);
        }
        
        return () => eventSource.close();
    }, [])

    return { sessions, connected };
}