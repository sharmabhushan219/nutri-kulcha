import {createServer} from 'node:http';
import type {IncomingMessage, ServerResponse, Server} from 'node:http';

function handleRequest(
    _request: IncomingMessage,
    response: ServerResponse
): void  {
    response.statusCode = 200;
    response.setHeader(
        'Content-Type',
        'application/json; charset=utf-8'
    );
    response.end(
        JSON.stringify({
            status: 'ok',
            service: 'nutri-kulcha-api',
            message: 'Welcome to the Nutri-Kulcha API',
        })
    )
}

export function createHttpServer(): Server {
    return createServer(handleRequest);
}
