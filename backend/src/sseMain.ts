import type { Response, Request, RequestHandler } from 'express'


interface SseHub {
    handler(getSnapshot: () => unknown): RequestHandler
}


export function createSseHub(): SseHub {
    const responses = new Set<Response>();

    const handler = (getSnapshot: () => unknown) => (req: Request, res: Response) => {
        //1) headers + flush
        res.setHeader("Content-type", "text/event-stream");
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Connection", "keep-alive");

        res.flushHeaders();

        //2) retry line
        res.write("retry: 2000\n\n");
        //3) snapshot
        res.write(`data: ${JSON.stringify(getSnapshot())}\n\n`)
        
        //4) add to responses
        responses.add(res);

        //5) close case

        req.on('close', () => {
            responses.delete(res);
        })
    }


    return {
        handler,
    }
}

