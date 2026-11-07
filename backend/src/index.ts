import express from 'express'
import { createSseHub } from './sseMain.ts';
import type { ErrorRequestHandler } from 'express';
import { normalizeHarnessHookToDashboardEvent } from './normalizers/normalizer.ts';
import type { RawHookInput } from '@ccd/shared' 
import { createStore } from './store.ts';
import type { Request, Response, NextFunction } from 'express';
import { launch } from './launcher.ts';

const app = express();

const port = 3001;

app.use((req, res, next) => {
    next();
});

app.get('/api/health', (req, res) => {
    console.log('health checked');
    var now = Date.now();
    res.send(`healthy! ${now}`);
});

const sseHub = createSseHub();
const store = createStore(sseHub.broadcast);

process.on('SIGINT', () => {
    sseHub.close();
    process.exit(0);
})

app.get('/api/events', sseHub.handler(() => store.snapshot()));

app.post('/hooks', express.json({limit: '50mb', type: () => true}), (req, res) => {
    console.log("\n============================ ");
    const dashboardEvent = normalizeHarnessHookToDashboardEvent(req.body as RawHookInput);
    if(dashboardEvent){
        store.ingestEvent(dashboardEvent);
    }
    console.log(`\nHOOK HAPPENED: ${dashboardEvent?.type}`);
    console.log('launch id:', req.headers['x-launch-id']);
    console.log("\n============================ ");

    res.status(200).json({});
})

app.post('/api/launch', originCheck, express.json(), async (req, res) => {
    const launchResult = await launch(req.body?.cwd);
    if(launchResult.error){
        res.status(launchResult.status!).json({ error: launchResult.error });
    } else{
        res.json({ launchId: launchResult.launchId });
    }
})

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