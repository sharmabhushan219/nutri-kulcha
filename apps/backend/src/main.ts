import {createAppServer } from './core/http/server.js';

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1';

const server = createAppServer();

server.listen(PORT, HOST, ()=>{
    console.log(`Server is running at http://${HOST}:${PORT}`);
})