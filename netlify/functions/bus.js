// Netlify 함수: /api/bus (경로는 config.path로 지정)
import { busProxy } from '../../lib/bus.js';

export default async (req) => {
  const query = Object.fromEntries(new URL(req.url).searchParams);
  const { status, body } = await busProxy(query);
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
};

export const config = { path: '/api/bus' };
