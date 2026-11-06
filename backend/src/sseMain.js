export function createSseHub() {
    const responses = new Set();
    const handler = (getSnapshot) => (req, res) => {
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
        });
    };
    const broadcast = (message) => {
        const responseMessage = covertToDataFrame(message);
        responses.forEach(response => {
            response.write(responseMessage);
        });
    };
    const covertToDataFrame = (message) => `data: ${JSON.stringify(message)}\n\n`;
    const close = () => {
        responses.forEach(response => {
            response.end();
        });
        responses.clear();
    };
    return {
        handler,
        broadcast,
        close
    };
}
