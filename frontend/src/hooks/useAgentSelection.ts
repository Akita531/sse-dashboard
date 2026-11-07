import { getSelectedAgentAndTools, type Session } from "@ccd/shared";
import { useState } from "react";
import type { AgentSelection } from "../models/agentSelection";

export function useAgentSelection(session: Session | undefined) : AgentSelection {
    const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);

    const agentAndTools = getSelectedAgentAndTools(session, selectedAgentId);
    return { ...agentAndTools, select: setSelectedAgentId }
}