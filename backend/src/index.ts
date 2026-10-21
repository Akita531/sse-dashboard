import express from 'express'

const app = express();

const port = 3000;

app.use((req, res, next) => {
    console.log(`method: ${req.method}\npath: ${req.path}\n`);
    //res.send(`method: ${req.method}\n path: ${req.path}\n`)
    next();
});

app.use(express.json());

app.get('/api/health', (req, res) => {
    console.log('health checked');
    var now = Date.now();
    res.send(`healthy! ${now}`);
});

app.post('/api/echo', (req, res) => {
    var body = req.body;
    console.log(`\n${body}`);
    res.json(req.body);
})


app.get('/api/clock', (req, res)  => {
    console.log("Preparing to add headers...");
    res.append('Content-Type', 'text/event-stream');
    res.append('Cache-Control', 'no-cache');
    res.append('Connection', 'keep-alive');

    console.log("Headers addded :)")
    console.log(`Are headers sent? ${res.headersSent}`);
    res.flushHeaders();
    console.log(`Are headers sent? ${res.headersSent}`);

    
    const sendTime = () => {
        var timeData = {
            currentTime: new Date().toISOString()
        }
        res.write(`data: ${ JSON.stringify(timeData) }\n\n`);
    }

    sendTime();

    const intervalId = setInterval(sendTime, 1000);

    req.on('close', () => {
        clearInterval(intervalId);
        console.log("client disconnected");
        res.end();
    })

})


app.listen(port, () => {
    console.log(`this ajssjgnk is running on port ${port}`);
});