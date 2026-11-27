import type { Reach } from "@ccd/shared";

export type PathReach = Exclude<Reach, 'shell'>;

export interface ReachNode {
    name: string,
    fullPath: string,
    children: ReachNode[],
    counts: Record<PathReach, number>,
    worst: PathReach,
    agentIds: Set<string>
}

export interface ReachTree{
    root: ReachNode,
    shellCount: number
}