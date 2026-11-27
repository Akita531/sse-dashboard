export type FileRelevance = {
    agentId: string,
    filePath: string,
    bm25Percent: number | undefined,
    behaviorPercent: number | undefined
}