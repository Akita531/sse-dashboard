import type { ToolCall } from "@ccd/shared";
import type { PathReach, ReachNode } from "../models/reachTree";
import { useState } from "react";
import { buildReachTree, totalCount } from "../helpers/reachTreeHelper";

const reachMarks: Record<PathReach, string> = { inside: 'inside', internal: 'internal', outside: 'X' };
interface ReachTreeProps{
    tools: ToolCall[],
    selectedAgentId: string | undefined
}

export function ReachTree({ tools, selectedAgentId }: ReachTreeProps){
    const [closedPaths, setClosedPaths] = useState<Set<string>>(new Set());

    const togglePath = (fullPath: string) => {
        const newPaths = new Set(closedPaths);
        if(newPaths.has(fullPath)){
            newPaths.delete(fullPath);
        } else {
            newPaths.add(fullPath);
        }
        setClosedPaths(newPaths);
    }

    const tree = buildReachTree(tools);
    if(tree.root.children.length === 0 && tree.shellCount === 0){
        return(
            <p className="empty">No file access</p>
        )
    }

    return(
        <>
            <ul className="list">
                <ReachTreeNode node={tree.root} selectedAgentId={selectedAgentId} closedPaths={closedPaths} onToggle={togglePath}/>
            </ul>
            <p className="legend">shell (unverified): {tree.shellCount}</p>
        </>
    )
}

interface ReachTreeNodeProps{
    node: ReachNode,
    selectedAgentId: string | undefined,
    closedPaths: Set<string>,
    onToggle: (fullPath: string) => void
}

function ReachTreeNode({ node, selectedAgentId, closedPaths, onToggle }: ReachTreeNodeProps){
    const hasChildren = node.children.length > 0;
    const isOpen = !closedPaths.has(node.fullPath);
    const isDimmed = selectedAgentId !== undefined && !node.agentIds.has(selectedAgentId);

    const listChildren = node.children.map(x => {
        return <ReachTreeNode key={x.fullPath} node={x} selectedAgentId={selectedAgentId} closedPaths={closedPaths} onToggle={onToggle}/>
    });
    return (
        <li>
            <div className={`tree-row ${node.worst} ${isDimmed ? 'dimmed' : ''}`} title={node.fullPath} onClick={() => hasChildren && onToggle(node.fullPath)}>
                <span className="caret">{hasChildren ? (isOpen ? '▾' : '▸') : ''}</span>
                <span className={`mark ${node.worst}`}>{reachMarks[node.worst]}</span>
                <span className="name">{node.name}</span>
                <span className={`count ${node.worst}`}>{totalCount(node)}</span>
            </div>

            { hasChildren && isOpen && <ul className="list">{listChildren}</ul> }
        </li>
    )
}