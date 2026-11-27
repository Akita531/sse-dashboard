import { parse } from "yaml";

export type Section = {
    index: number,
    heading: string,
    text: string,
    wordCount: number
}

const headingMatchRegex: RegExp = /^#{1,6}\s+(.*)$/;
const topLevelSectionRegex: RegExp = /^([-*+]|\d+\.)\s+/;
const frontmatterRegex: RegExp = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

export function splitIntoSections(content: string) : Section[]{
    const { frontmatterDescription, body } = splitFrontmatter(content);
    const sections: Section[] = [];

    if(frontmatterDescription){
        sections.push({ index: 0, heading: 'description', text: frontmatterDescription, wordCount: countWords(frontmatterDescription) });
    }

    let heading = '';
    let buffer: string[] = [];
    let inCodeFence = false;

    const storeSection = () => {
        const text = buffer.join('\n').trim();
        if(text !== ''){
            sections.push({ index: sections.length, heading, text, wordCount: countWords(text) });
        }
        buffer = [];
    };

    body.split(/\r?\n/).forEach(line => {
        if(line.trimStart().startsWith('```')){
            inCodeFence = !inCodeFence;
            buffer.push(line);
            return;
        }
        if(inCodeFence){
            buffer.push(line);
            return;
        }
        const headingMatch = headingMatchRegex.exec(line);
        if(headingMatch){
            storeSection();
            heading = headingMatch[1]!.trim();
            return;
        }
        if(topLevelSectionRegex.test(line)){
            storeSection();
        }
        buffer.push(line);
    });

    storeSection();
    return sections;
}

type SplitContent = {
    frontmatter: Record<string, unknown> | undefined,
    frontmatterDescription: string | undefined,
    body: string,
}

export function splitFrontmatter(content: string): SplitContent{
    const match = frontmatterRegex.exec(content);
    if(!match){
        return { frontmatter: undefined, frontmatterDescription: undefined, body: content };
    }
    const parsedFrontmatter = parseFrontmatter(match[1]!);
    const description = typeof parsedFrontmatter?.description === 'string' ? parsedFrontmatter.description.trim() : undefined;
    return { frontmatter: parsedFrontmatter, frontmatterDescription: description, body: content.slice(match[0].length) };
}

function parseFrontmatter(frontmatter: string): Record<string, unknown> | undefined{
    try{
        const parsedFrontmatter = parse(frontmatter);
        return typeof parsedFrontmatter === 'object' && parsedFrontmatter !== null ? parsedFrontmatter as Record<string, unknown> : undefined;
    } catch (err) {
        console.log("ERROR: failed to parse frontmatter. ", err);
        return undefined;
    }
}

function countWords(text: string): number{
    return text.split(/\s+/).filter(Boolean).length;
}