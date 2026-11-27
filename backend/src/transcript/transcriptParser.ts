export type TranscriptLine = {
    type: string,
    isMeta: boolean,
    agentId: string | undefined,
    promptId: string | undefined,
    timestamp: string | undefined,
    message: { role?: string, content?: unknown } | undefined,
    toolUseResult: Record<string, unknown> | undefined
}

export type ParsedTranscript = {
    transcriptLines: TranscriptLine[],
    unhandledLines: number
}

export function parseTranscript(content: string): ParsedTranscript {
    const transcriptLines: TranscriptLine[] = [];
    let unhandledLines = 0;

    content.split('\n').forEach(line => {
        if(line.trim() === ''){
            return;
        }
        try{
            const rawLine = JSON.parse(line);
            if(typeof rawLine?.type !== 'string'){
                unhandledLines++;
                return;
            }
            transcriptLines.push({
                type: rawLine.type,
                isMeta: rawLine.isMeta === true,
                agentId: rawLine.agentId,
                promptId: rawLine.promptId,
                timestamp: rawLine.timestamp,
                message: rawLine.message,
                toolUseResult: rawLine.toolUseResult
            });
        } catch (err) {
            console.log("ERROR: failed to parse a line from transcript. ", err);
            unhandledLines++;
            return;
        }
    });

    return { transcriptLines, unhandledLines };
}