// 로컬 실행용 서버: `node server.js` 후 http://localhost:3000
// 배포(Netlify/Vercel)와 같은 /api/bus를 제공하고, 키는 .env에서 읽는다.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { busProxy } from './lib/bus.js';

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json' };
// 브라우저에 내려줄 수 있는 파일만 허용 (.env 등은 절대 서빙하지 않음)
const PUBLIC = new Set(['/index.html']);

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === '/api/bus') {
    const { status, body } = await busProxy(Object.fromEntries(url.searchParams));
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify(body));
  }

  const path = url.pathname === '/' ? '/index.html' : normalize(url.pathname).replace(/\\/g, '/');
  if (!PUBLIC.has(path)) {
    res.writeHead(404);
    return res.end('Not found');
  }
  try {
    const data = await readFile(join(ROOT, path));
    res.writeHead(200, { 'Content-Type': TYPES[extname(path)] || 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end('Not found');
  }
});

// 포트가 이미 쓰이고 있으면 다음 번호로 넘어가며 빈 포트를 찾는다
function listen(port, triesLeft = 20) {
  server.once('error', (err) => {
    if (err.code === 'EADDRINUSE' && triesLeft > 0) {
      console.log(`${port}번 포트가 사용 중이라 ${port + 1}번으로 시도해요...`);
      listen(port + 1, triesLeft - 1);
    } else {
      throw err;
    }
  });
  server.listen(port);
}
server.once('listening', () => console.log(`\n  열기: http://localhost:${server.address().port}\n`));
listen(PORT);
