import type { RawHookInput } from "@ccd/shared";
import { normalizeHarnessHookToDashboardEvent } from "../normalizers/normalizer.ts";
import { handleAddSessionCommand } from "../commands/addSessionCommandHandler.ts";
import { handleUpdateSessionCommand } from "../commands/updateSessionCommandHandler.ts";
import { handleAddHookCommand } from "../commands/addHookCommandHandler.ts";

export function ingestReceivedHook(rawHookInput: RawHookInput, receivedAt: number, ingestEvent: Function){
    const dashboardEvent = normalizeHarnessHookToDashboardEvent(rawHookInput, receivedAt);
        if(dashboardEvent){
            ingestEvent(dashboardEvent);
        }
}

export function saveReceivedHook(rawInput: RawHookInput, receivedAt: number){
    try{
        handleAddHookCommand({ rawInput, receivedAt });
        handleAddSessionCommand({ rawInput, startedAt: receivedAt });
        switch(rawInput.hook_event_name){
            case "SessionEnd":
            case "Stop":
                handleUpdateSessionCommand({ sessionId: rawInput.session_id, endedAt: receivedAt });
                break;
            default:
                console.log(`WARNING: unhandled save for hook ${rawInput.hook_event_name}`);        
        }
    } catch (err) {
        console.log("ERROR: failed to save hook. ", err);
    }
}