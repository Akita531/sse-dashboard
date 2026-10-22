import express from 'express'
import { createSseHub } from './sseMain.ts';

const app = express();

const port = 3001;

app.use((req, res, next) => {
    console.log(`method: ${req.method}\npath: ${req.path}\n`);
    next();
});

app.use(express.json());

app.get('/api/health', (req, res) => {
    console.log('health checked');
    var now = Date.now();
    res.send(`healthy! ${now}`);
});

var sseHub = createSseHub();
app.get('/api/events', sseHub.handler(() => ({ type: 'snapshot', sessions: [] })))


app.listen(port, () => {
    console.log(`this ajssjgnk is running on port ${port}`);
});