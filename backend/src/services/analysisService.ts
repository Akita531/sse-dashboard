import { getMainAgentId, type RawHookInput } from "@ccd/shared";
import { getMainGoal, getSubagentGoals, type AgentGoal } from "../analysisStuff/goals.ts";
import { handleAddAgentCommand } from "../commands/addAgentCommandHandler.ts";
import { handleGetSessionHooksQuery, type SessionHook } from "../queries/getSessionHooksQueryHandler.ts";
import { handleGetSessionTranscriptsQuery, type SessionTranscript } from "../queries/getSessionTranscriptsQueryHandler.ts";
import { handleUpdateAgentCommand } from "../commands/updateAgentCommandHandler.ts";
import { getAgentActivities, type Activity } from "../analysisStuff/activity.ts";
import { combineAgentGoalAndActivities } from "../analysisStuff/agentGoalAndActivitiesHelpers.ts";
import { handleGetSessionContextFilesQuery, type LoadedContextFile } from "../queries/getSessionContextFilesQueryHandler.ts";
import { splitFrontmatter, splitIntoSections, type Section } from "../analysisStuff/section.ts";
import { buildBm25Index, scoreSections, type Bm25Index } from "../analysisStuff/bm25.ts";
import { handleReplaceSectionScoresCommand, type StoredSectionScore } from "../commands/replaceSectionScoresCommandHandler.ts";
import { findBehaviorEvidence } from "../analysisStuff/behavior.ts";

const defaultRelevanceThreshold = 0.3;
export function analyzeSession(sessionId: string): void{
    let hooks: SessionHook[];
    let goals: AgentGoal[];
    let transcripts: SessionTranscript[];
    let contextFiles: LoadedContextFile[];
    try{
        hooks = handleGetSessionHooksQuery({ sessionId });
        transcripts = handleGetSessionTranscriptsQuery({ sessionId });
        goals = [getMainGoal(sessionId, hooks), ...getSubagentGoals(sessionId, hooks, transcripts)];
        contextFiles = handleGetSessionContextFilesQuery({ sessionId })
    } catch (err) {
        console.log(`ERROR: failed to load data for analysis of session with id ${sessionId}. `, err);
        return;
    }

    if(!storeAgentGoals(sessionId, goals, transcripts)){
        return;
    }

    const sectionsByFileHash = new Map(contextFiles.map(x => [x.hash, splitIntoSections(x.content)]));
    const bm25index = buildBm25Index(sectionsByFileHash);
    const activitiesByAgent = getAgentActivities(hooks);
    const bm25Scores: StoredSectionScore[] = [];
    const behaviorScores: StoredSectionScore[] = [];

    goals.filter(x => x.goal).forEach(goal => {
        const agentContextFiles = contextFiles.filter(x => x.agentId === goal.agentId);
        if(agentContextFiles.length === 0){
            return;
        }
        const activities = activitiesByAgent.get(goal.agentId) ?? [];
        bm25Scores.push(...scoreWithBm25(goal, agentContextFiles, activities, bm25index));
        behaviorScores.push(...scoreWithBehavior(goal, agentContextFiles, activities, sectionsByFileHash));
    })

    handleReplaceSectionScoresCommand({ sessionId, method: 'bm25', scores: bm25Scores });
    handleReplaceSectionScoresCommand({ sessionId, method: 'behavior', scores: behaviorScores });
}

function storeAgentGoals(sessionId: string, goals: AgentGoal[], transcripts: SessionTranscript[]): boolean {
    const agentTypes = new Map(transcripts.map(x => [x.agentId, x.metadata?.agentType ?? undefined]));
    const analyzedAt = Date.now();
    
    try{
        goals.forEach(x => {
            ensureAgentIsStored(sessionId, x.agentId, agentTypes.get(x.agentId), analyzedAt);
            handleUpdateAgentCommand({ agentId: x.agentId, parentId: x.parentId, spawnToolUseId: x.spawnToolUseId, goal: x.goal});
        });
        return true;
    } catch (err) { 
        console.log(`ERROR: failed to analyze session with id ${sessionId}. `, err);
        return false;
    }
}

function scoreWithBm25(goal: AgentGoal, contextFiles: LoadedContextFile[], activities: Activity[], bm25Index: Bm25Index): StoredSectionScore[]{
        const contextFileHashes = new Set(contextFiles.filter(file => file.agentId === goal.agentId).map(file => file.hash));
        const combinedGoalAndActivities = combineAgentGoalAndActivities(goal.goal!, activities);
        const sectionScores = scoreSections(bm25Index, combinedGoalAndActivities, contextFileHashes);
        const maxScore = Math.max(0, ...sectionScores.map(y => y.score));

        return sectionScores.map(sectionScore => {
            const normalized = maxScore > 0 ? sectionScore.score / maxScore : 0;
            return {
                agentId: goal.agentId,
                fileHash: sectionScore.fileHash,
                sectionIndex: sectionScore.sectionIndex,
                method: 'bm25',
                score: normalized,
                relevant: normalized >= defaultRelevanceThreshold,
                evidence: sectionScore.matchedTerms.join(', ')
            };
        });
}

function scoreWithBehavior(goal: AgentGoal, contextFiles: LoadedContextFile[], activities: Activity[], sectionsByFileHash: Map<string, Section[]>): StoredSectionScore[]{
    return contextFiles.flatMap(file => {
        const sections = sectionsByFileHash.get(file.hash) ?? [];
        const { frontmatter } = splitFrontmatter(file.content);

        return findBehaviorEvidence(sections, frontmatter, activities).map(x => ({
            agentId: goal.agentId,
            fileHash: file.hash,
            sectionIndex: x.sectionIndex,
            method: 'behavior',
            score: x.evidence.length > 0 ? 1 : 0,
            relevant: x.evidence.length > 0,
            evidence: x.evidence.length > 0 ? x.evidence.join('; ') : undefined
        }))
    })
}

function ensureAgentIsStored(sessionId: string, agentId: string, agentType: string | undefined, createdAt: number): void{
    const isMainAgent = agentId === getMainAgentId(sessionId);
    const rawInput = {
        session_id: sessionId,
        agent_id: isMainAgent ? undefined : agentId,
        agent_type: isMainAgent ? undefined : agentType
    } as RawHookInput;
    handleAddAgentCommand({ rawInput, createdAt });
}