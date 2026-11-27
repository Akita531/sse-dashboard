import type { ToolCall } from "@ccd/shared";
import type { PathReach, ReachNode, ReachTree } from "../models/reachTree";

const reachSeverity: Record<PathReach, number> = { inside: 0, internal: 1, outside: 2 };

export function buildReachTree(tools: ToolCall[]): ReachTree{
    const root = createNode('/', '/');
    let shellCount = 0;
    tools.forEach(x => {
        if(x.reach === 'shell'){
            shellCount++;
            return;
        }
        if(!x.path || !x.reach){
            return;
        }
        addPath(root, x.path, x.reach, x.agentId);
    });
    return { root: collapseChains(root), shellCount };
}

function createNode(name: string, fullPath: string): ReachNode{
    return { name, fullPath, children: [], counts: {  inside: 0, internal: 0, outside: 0 }, worst: 'inside', agentIds: new Set() };
}

function addPath(root: ReachNode, filePath: string, reach: PathReach, agentId: string){
    let node = root;
    markNode(node, reach, agentId);
    filePath.split('/').filter(x => x.length > 0).forEach(part => {
        let child = node.children.find(x => x.name === part);
        if(!child){
            const parentPath = node.fullPath === '/' ? '' : node.fullPath;
            child = createNode(part, `${parentPath}/${part}`);
            node.children.push(child);
        }
        markNode(child, reach, agentId);
        node = child;
    });
}

function markNode(node: ReachNode, reach: PathReach, agentId: string){
    node.counts[reach]++;
    node.agentIds.add(agentId);
    if(reachSeverity[reach] > reachSeverity[node.worst]){
        node.worst = reach;
    }
}

function collapseChains(node: ReachNode): ReachNode {
    const children = node.children.map(collapseChains);
    const [onlyChild] = children;
    if(node.fullPath !== '/' && children.length === 1 && onlyChild && totalCount(onlyChild) === totalCount(node)){
        return { ...onlyChild, name: `${node.name}/${onlyChild.name}`};
    }
    return { ...node, children };
}

export function totalCount(node: ReachNode): number{
    return node.counts.inside + node.counts.internal + node.counts.outside;
}