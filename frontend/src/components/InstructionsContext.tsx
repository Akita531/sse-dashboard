import type { FileRelevance, Instruction } from "@ccd/shared";

type InstructionContextProps = { 
  instructions : Instruction[],
  relevance?: FileRelevance[] | undefined
}

export function InstructionsContext({ instructions, relevance } : InstructionContextProps){
    if(instructions.length === 0){
        return (<p className="muted">No instruction files loaded</p>);
    }

    const listInstructions = instructions.map(x => {
        const fileRelevance = relevance?.find(y => y.filePath === x.filePath);
        return(
            <li className="load" key={x.filePath} title={x.filePath}>
                <div className="row">
                    <span className={`badge ${x.memoryType}`}>{x.memoryType}</span>
                    <span className="file">{displayPath(x.filePath)} {`|>`} {x.loadReason}</span>
                    {fileRelevance?.bm25Percent !== undefined && <span className="badge relevance">BM25 {fileRelevance.bm25Percent}%</span>}
                    {fileRelevance?.behaviorPercent !== undefined && <span className="badge relevance">Behavior {fileRelevance.behaviorPercent}%</span>}
                </div>
            </li>
        ) 
    })

    return(
        <ul className="list">
            {listInstructions}
        </ul>
    )
}

const workspaceRootRegex: RegExp = /^\/workspace\//;
const claudeHomeRootRegex: RegExp = /^\/home\/node\/\.claude\//;
function displayPath(filePath: string): string{
    if(workspaceRootRegex.test(filePath)){
        return filePath.replace(workspaceRootRegex, '');
    }
    if(claudeHomeRootRegex.test(filePath)){
        return filePath.replace(claudeHomeRootRegex, '~/.claude/');
    }
    return filePath;
}