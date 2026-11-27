import express from 'express'
import { createSseHub } from './sseMain.ts';
import type { ErrorRequestHandler } from 'express';
import type { RawHookInput } from '@ccd/shared' 
import { createStore } from './store.ts';
import type { Request, Response, NextFunction } from 'express';
import { launch } from './launcher.ts';
import { ingestReceivedHook, saveReceivedHook } from './services/hookService.ts';
import { getEndedSessions, getSession, getSessionFileRelevance } from './services/sessionService.ts';
import { saveContextFile, saveTranscripts } from './services/fileSaveService.ts';

const app = express();

const port = 3001;

app.get('/api/health', (req, res) => {
    var now = Date.now();
    res.send(`healthy! ${now}`);
});

const sseHub = createSseHub();
const store = createStore(sseHub.broadcast);

process.on('SIGINT', () => {
    sseHub.close();
    process.exit(0);
});

app.get('/api/events', sseHub.handler(() => store.snapshot()));

app.get('/api/sessions', (req, res) => res.json(getEndedSessions()));

app.post('/api/contextfile', express.json({limit: '50mb'}), (req, res) => {
    saveContextFile(req.body.hook as RawHookInput, req.body.content, Date.now());
    res.status(200).json({});
});

app.get('/api/sessions/:id/relevance', (req, res) => res.json(getSessionFileRelevance(req.params.id)));

app.post('/api/transcripts', express.json({limit: '100mb'}), (req, res) => {
    const { hook, main, subagents } = req.body ?? {};
    console.log(`Transcripts for ${hook?.session_id}: main ${main?.length ?? 0} chars, ${subagents?.length ?? 0} subagents`);
    saveTranscripts(hook as RawHookInput | undefined, main, subagents, Date.now());
    res.status(200).json({});
});

app.post('/hooks', express.json({limit: '50mb', type: () => true}), (req, res) => {
    const rawInput = req.body as RawHookInput;
    if(!rawInput){
        console.log("ERROR: no request body found in hook endpoint.");
    }
    const receivedAt = Date.now();
    saveReceivedHook(rawInput, receivedAt);
    ingestReceivedHook(rawInput, receivedAt, store.ingestEvent);

    res.status(200).json({});
});

app.get('/api/sessions/:id', (req, res) => {
    const session = getSession(req.params.id);
    if(!session){
        res.status(404).json({ error: `Session with id ${req.params.id} not found.` });
        return;
    }
    res.json(session);
});

app.post('/api/launch', originCheck, express.json(), async (req, res) => {
    const launchResult = await launch(req.body?.launchPath);
    if(launchResult.error){
        res.status(launchResult.status!).json({ error: launchResult.error });
    } else{
        res.json({ launchId: launchResult.launchId });
    }
});

function originCheck(req: Request, res: Response, next: NextFunction): void {
    const origin = req.headers.origin;
    const allowedOrigin = 'http://127.0.0.1:3011';
    if (origin !== undefined && origin !== allowedOrigin) {
        res.status(403).json({ error: 'Forbidden origin' });
        return;
    }
    next();
}

const onError : ErrorRequestHandler = (err, req, res, next) => {
    console.log("\n!!!!!");
    console.log("\nError:");
    console.log(`\n${err.status}\t${err.message}`);
    console.log("\n!!!!!");

    if(res.headersSent){
        res.status(200).end({});
    }
    else if(req.path.startsWith('/hooks')){
        res.status(200).json({});
    }
    else{
         res.status(err.status).json({ error: err.error });
    }
}

app.use(onError);

app.listen(port, () => {
    console.log(`this ajssjgnk is running on port ${port}`);
});