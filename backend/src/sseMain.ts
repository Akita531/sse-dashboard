import { type Response, type Request, type RequestHandler } from 'express'

interface SseHub {
    handler(getSnapshot: () => unknown): RequestHandler
    broadcast(message: unknown): void
    close(): void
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
        res.write(covertToDataFrame(getSnapshot()));
        
        //4) add to responses
        responses.add(res);

        //5) close case
        req.on('close', () => {
            responses.delete(res);
        })
    }

    const broadcast = (message: unknown): void => {
        const responseMessage = covertToDataFrame(message);
        responses.forEach(response => {
            response.write(responseMessage);
        });
    }

    const covertToDataFrame = (message: unknown) => `data: ${JSON.stringify(message)}\n\n`;

    const close = (): void => {
        responses.forEach(response => {
            response.end();
        })
        responses.clear();
    }

    return {
        handler,
        broadcast,
        close
    }
}