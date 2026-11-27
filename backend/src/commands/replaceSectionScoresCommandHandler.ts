import { randomUUID } from "node:crypto";
import { database } from "../database/database.ts";

export type ScoringMethod = 'bm25' | 'behavior';

export type StoredSectionScore = {
    agentId: string,
    fileHash: string,
    sectionIndex: number,
    method: ScoringMethod,
    score: number,
    relevant: boolean,
    evidence: string | undefined
}

export type  ReplaceSectionScoresCommand = {
    sessionId: string,
    method: ScoringMethod,
    scores: StoredSectionScore[]
}

export function handleReplaceSectionScoresCommand({ sessionId, method, scores }: ReplaceSectionScoresCommand): void{
    if(!sessionId){
        console.log("ERROR: no session ID found when trying to replace section scores.");
        return;
    }

    database.exec('BEGIN');
    try{
        deleteSectionScores.run(sessionId, method);
        scores.forEach(x => {
            insertSectionScore.run(randomUUID(), sessionId, x.agentId, x.fileHash, x.sectionIndex, method, x.score, x.relevant ? 1 : 0, x.evidence ?? null);
        });
        database.exec('COMMIT');
    } catch (err){
        database.exec('ROLLBACK');
        console.log(`ERROR: failed to replace section scores for session with id ${sessionId}. `, err);
    }
}

const deleteSectionScores = database.prepare(`
    DELETE FROM section_score WHERE session_id = ? AND method = ?
`);

const insertSectionScore = database.prepare(`
    INSERT INTO section_score (id, session_id, agent_id, file_hash, section_index, method, score, relevant, evidence)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);