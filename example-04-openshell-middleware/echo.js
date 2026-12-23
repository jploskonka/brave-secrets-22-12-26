import { createServer } from 'node:http';

createServer((request, response) => {
  const match = /^Bearer (.+)$/i.exec(request.headers.authorization ?? '');
  if (!match) return response.writeHead(401).end();
  if (!['/bearer', '/encoded'].includes(request.url)) return response.writeHead(404).end();

  const key = match[1];
  const token = request.url === '/encoded' ? Buffer.from(key).toString('base64') : key;
  response.setHeader('Content-Type', 'application/json');
  response.end(JSON.stringify({ token }));
}).listen(8080);
