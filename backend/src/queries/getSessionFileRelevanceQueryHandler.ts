import { getMainAgentId, type FileRelevance } from "@ccd/shared";
import { handleGetSessionContextFilesQuery, type LoadedContextFile } from "./getSessionContextFilesQueryHandler.ts";
import { database } from "../database/database.ts";
import { splitIntoSections } from "../analysisStuff/section.ts";

export type GetSessionFileRelevanceQuery = {
    sessionId: string,
    contextFiles: LoadedContextFile[]
}

export function handleGetSesssionFileRelevanceQuery({ sessionId, contextFiles }: GetSessionFileRelevanceQuery): FileRelevance[]{
    const scoreRows = selectSectionScores.all(sessionId) as Row[];
    const relevantBySection = new Map(scoreRows.map(x => [`${x.agent_id},${x.file_hash},${x.section_index},${x.method}`, x.relevant === 1]));

    return contextFiles.map(file => {
        return{
            agentId: file.agentId,
            filePath: file.filePath,
            bm25Percent: getPercent('bm25', file, relevantBySection),
            behaviorPercent: getPercent('behavior', file, relevantBySection),
        }
    });
}

const getPercent = (method: string, file: LoadedContextFile, relevantBySection: Map<string, boolean>): number | undefined => {
    const sections = splitIntoSections(file.content);
    const totalWords = sections.reduce((sum, x) => sum + x.wordCount, 0);
    
    let analyzed = false;
    let relevantWords = 0;
    sections.forEach(section => {
        const relevant = relevantBySection.get(`${file.agentId},${file.hash},${section.index},${method}`);
        if(relevant !== undefined){ // only not analyzed will have relevant as undefined
            analyzed = true;
        }
        if(relevant){
            relevantWords += section.wordCount;
        }
    });
    if(!analyzed){
        return undefined;
    }
    return totalWords > 0 ? Math.round(100 * relevantWords / totalWords) : 0;
}

type Row = { agent_id: string, file_hash: string, section_index: number, method: string, relevant: number };

const selectSectionScores = database.prepare(`
    SELECT agent_id, file_hash, section_index, method, relevant FROM section_score
    WHERE session_id = ?
`);