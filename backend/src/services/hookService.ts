import type { RawHookInput } from "@ccd/shared";
import { normalizeHarnessHookToDashboardEvent } from "../normalizers/normalizer.ts";
import type { Request } from "express-serve-static-core";
import type { ParsedQs } from "qs";

export function ingestReceivedHook(rawHookInput: RawHookInput, ingestEvent: Function){
    const dashboardEvent = normalizeHarnessHookToDashboardEvent(rawHookInput, Date.now());
        if(dashboardEvent){
            ingestEvent(dashboardEvent);
        }
}

export function saveReceivedHook(raw: RawHookInput, receivedAt: number, launchId: string){
}