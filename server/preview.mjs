import app,{startWorker} from './server.mjs';
app.listen(8190, process.env.REDBOX_JUDGE==='1'?'0.0.0.0':'127.0.0.1',startWorker);
