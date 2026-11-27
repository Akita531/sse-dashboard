import { getMainAgentId, type RawHookInput } from "@ccd/shared";
import { normalizeHarnessHookToDashboardEvent } from "../normalizers/normalizer.ts";
import { handleAddSessionCommand } from "../commands/addSessionCommandHandler.ts";
import { handleUpdateSessionCommand } from "../commands/updateSessionCommandHandler.ts";
import { handleAddHookCommand } from "../commands/addHookCommandHandler.ts";
import { handleAddAgentCommand } from "../commands/addAgentCommandHandler.ts";
import { handleUpdateAgentCommand } from "../commands/updateAgentCommandHandler.ts";

export function ingestReceivedHook(rawHookInput: RawHookInput, receivedAt: number, ingestEvent: Function){
    const dashboardEvent = normalizeHarnessHookToDashboardEvent(rawHookInput, receivedAt);
        if(dashboardEvent){
            ingestEvent(dashboardEvent);
        }
}

export function saveReceivedHook(rawInput: RawHookInput, receivedAt: number){
    try{
        handleAddSessionCommand({ rawInput, startedAt: receivedAt });
        handleAddAgentCommand({ rawInput, createdAt: receivedAt });
        handleAddHookCommand({ rawInput, receivedAt });

        const agentId = rawInput.agent_id ?? getMainAgentId(rawInput.session_id!);
        switch(rawInput.hook_event_name){
            case "SessionEnd":
                handleUpdateSessionCommand({ sessionId: rawInput.session_id, endedAt: receivedAt });
                handleUpdateAgentCommand({ agentId: agentId, endedAt: receivedAt });
                break;
            case "SubagentStop":
                handleUpdateAgentCommand({ agentId: agentId, endedAt: receivedAt });
                break;
            default:
                //console.log(`WARNING: unhandled save for hook ${rawInput.hook_event_name}`);        
        }
    } catch (err) {
        console.log("ERROR: failed to save hook. ", err);
    }
}