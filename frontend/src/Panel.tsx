import type { ReactNode } from "react";

export function Panel({ title, children }: { title: string, children: ReactNode }){
    return(
        <section className="panel">
            <h2>{title}</h2>
            <div className="panel-body">{children}</div>
        </section>
    )
}