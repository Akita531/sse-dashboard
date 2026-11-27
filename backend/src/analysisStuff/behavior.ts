import path from "node:path";
import type { Activity } from "./activity.ts";
import type { Section } from "./section.ts";

export type BehaviorEvidence = {
    sectionIndex: number,
    evidence: string[]
}

const fileMentionRegex: RegExp = /[\w.\-/\\]*\w\.[a-zA-Z]{1,6}\b/g;
const inlineCodeRegex: RegExp = /`([^`\n]{3,})`/g;
const whitespaceRegex: RegExp = /\s+/g;
const backslashRegex: RegExp = /\\/g;
const leadingDotSlashRegex: RegExp = /^\.\//;
const regexSpecialCharacterRegex: RegExp = /[.*+?^${}()|[\]\\]/g;

export function findBehaviorEvidence(sections: Section[], frontmatter: Record<string, unknown> | undefined, activities: Activity[]): BehaviorEvidence[]{
    const touchedPaths = activities.filter(x => x.kind === 'path').map(x => normalizePath(x.value));
    const commands = activities.filter(x => x.kind === 'command').map(x => normalizeCommand(x.value));
    const skillMentionRegexes = activities.filter(x => x.kind === 'skill').map(x => ({ skill: x.value.toLocaleLowerCase(), regex: buildSkillMentionRegex(x.value) }));
    const pathRuleEvidence = findPathRuleMatches(frontmatter, touchedPaths);

    return sections.map(section => {
        const evidence = [...pathRuleEvidence];
        
        [...section.text.matchAll(fileMentionRegex)].forEach(match => {
            const mentioned = normalizePath(match[0]);
            const touchedPath = touchedPaths.find(x => x === mentioned || x.endsWith(`/${mentioned}`));
            if(touchedPath){
                evidence.push(`file: ${mentioned} (touched ${touchedPath})`);
            }
        });

        [...section.text.matchAll(inlineCodeRegex)].forEach(match => {
            const mentioned = normalizeCommand(match[1]!);
            if(commands.some(x => x.includes(mentioned))){
                evidence.push(`command: ${mentioned}`);
            }
        });

        skillMentionRegexes.forEach(x => {
            if(x.regex.test(section.text)){
                evidence.push(`skill: ${x.skill}`);
            }
        });

        return { sectionIndex: section.index, evidence: [...new Set(evidence)] };
    });
}

function normalizePath(value: string): string{
    return value.replace(backslashRegex, '/').replace(leadingDotSlashRegex, '').toLowerCase();
}

function normalizeCommand(value: string): string{
    return value.replace(whitespaceRegex, ' ').trim().toLowerCase();
}

function findPathRuleMatches(frontmatter: Record<string, unknown> | undefined, touchedPaths: string[]): string[]{
    const rawGlobs = frontmatter?.paths;
    const globs = Array.isArray(rawGlobs) ? rawGlobs.filter(x => typeof x === 'string') : typeof rawGlobs === 'string' ? [rawGlobs] : [];

    return globs.flatMap(glob => {
        const touchedPath = touchedPaths.find(x => path.posix.matchesGlob(x, glob) || path.posix.matchesGlob(x, `**/${glob}`));
        return touchedPath ? [`path rule: ${glob} (touched ${touchedPath})`] : [];
    });
}

function buildSkillMentionRegex(skillName: string): RegExp{
    const escapedSkillName = skillName.replace(regexSpecialCharacterRegex, '\\$&');
    return new RegExp(`(^|[^\\w-])/?${escapedSkillName}([^\\w-]|$)`, 'i');
}