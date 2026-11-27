import type { Section } from "./section.ts";
import { tokenize } from "./tokenize.ts";

const frequencyGainsFlattenerSpeed = 1.2;
const lengthCorrectionStrength = 0.75;

export type IndexedSection = {
    fileHash: string,
    sectionIndex: number,
    termFrequencies: Map<string, number>,
    lengthNorm: number
}

export type Bm25Index = {
    sections: IndexedSection[],
    inverseDocumentFrequencies: Map<string, number>,
}

export type Bm25SectionScore = {
    fileHash: string,
    sectionIndex: number,
    score: number,
    matchedTerms: string[]
}

export function buildBm25Index(sectionsByFileHash: Map<string, Section[]>): Bm25Index{
    const tokenizedSections: { fileHash: string, sectionIndex: number, tokens: string[] }[] = [];
    sectionsByFileHash.forEach((fileSections, fileHash) => {
        fileSections.forEach(x => tokenizedSections.push({ fileHash, sectionIndex: x.index, tokens: tokenize(x.text) }));
    });

    if(tokenizedSections.length === 0){
        return { sections: [], inverseDocumentFrequencies: new Map() };
    }
    const averageLength = tokenizedSections.reduce((sum, x) => sum + x.tokens.length, 0) / tokenizedSections.length;
    const sections = tokenizedSections.map(x => ({
        fileHash: x.fileHash,
        sectionIndex: x.sectionIndex,
        termFrequencies: countTerms(x.tokens),
        lengthNorm: 1 - lengthCorrectionStrength + lengthCorrectionStrength * x.tokens.length / averageLength
    }));

    const documentFrequencies = countTerms(sections.flatMap(x => [...x.termFrequencies.keys()]));
    const inverseDocumentFrequencies = new Map<string, number>();
    documentFrequencies.forEach((documentFrequency, term) => inverseDocumentFrequencies.set(term, Math.log(1 + (sections.length - documentFrequency + 0.5) / (documentFrequency + 0.5))));

    return { sections, inverseDocumentFrequencies };

}

export function scoreSections(index: Bm25Index, queryText: string, scoredFileHashes: Set<string>): Bm25SectionScore[]{
    const queryTerms = [...new Set(tokenize(queryText))];

    return index.sections.filter(x => scoredFileHashes.has(x.fileHash))
        .map(x => {
            const matchedTerms = queryTerms.filter(term => x.termFrequencies.has(term));
            const score = matchedTerms.reduce((sum, term) => {
                const frequency = x.termFrequencies.get(term)!;
                const inverseDocumentFrequency = index.inverseDocumentFrequencies.get(term)!;
                return sum + inverseDocumentFrequency * frequency * (frequencyGainsFlattenerSpeed + 1) / (frequency + frequencyGainsFlattenerSpeed * x.lengthNorm);
            }, 0);
            
            return { fileHash: x.fileHash, sectionIndex: x.sectionIndex, score, matchedTerms };
        });
}

export function countTerms(tokens: string[]): Map<string, number>{
    const counts = new Map<string, number>();
    tokens.forEach(x => counts.set(x, (counts.get(x) ?? 0) + 1));
    return counts;
}