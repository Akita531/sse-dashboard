import type { Instruction } from "@ccd/shared";

export function InstructionsContext({ instructions } : { instructions : Instruction[]}){
    if(instructions.length === 0){
        return (<p className="muted">No instruction files loaded</p>);
    }

    const fileName = (path: string) => path.split(/[\\/]/).pop() ?? path;

    const listInstructions = instructions.map(x => {
        return(
            <li className="load" key={x.filePath} title={x.filePath}>
                <div className="row">
                    <span className={`badge ${x.memoryType}`}>{x.memoryType}</span>
                    <span className="file">{fileName(x.filePath)}</span>
                    <span> {`|>`} {x.loadReason}</span>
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