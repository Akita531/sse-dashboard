import express from 'express'
import { createSseHub } from './sseMain.ts';
import type { ErrorRequestHandler } from 'express';
import { NormalizeHarnessHookToDashboardEvent } from '@ccd/shared';
import type { RawHook } from '@ccd/shared' 
import { createStore } from './store.ts';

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
    const dashboardEvent = NormalizeHarnessHookToDashboardEvent(req.body as RawHook);
    if(dashboardEvent){
        store.ingestEvent(dashboardEvent);
    }
    console.log("\n============================ ");

    store.sessions.forEach(session => {
        console.log("<<<<<<<<<<<<<<<<<<");
        //console.log(session);
        console.log("<<<<<<<<<<<<<<<<<<");
    });

    console.log("\n============================ ");

    res.status(200).json({});
})

const onError : ErrorRequestHandler = (err, req, res, next) => {
    console.log("\n!!!!!")
    console.log("\nError:")
    console.log(`\n${err.status}\t${err.message}\t${err.message}`)
    console.log("\n!!!!!")

    if(res.headersSent){
        res.status(200).end({})
    }
    else{
        res.status(200).json({})
    }
}

app.use(onError);

app.listen(port, () => {
    console.log(`this ajssjgnk is running on port ${port}`);
});