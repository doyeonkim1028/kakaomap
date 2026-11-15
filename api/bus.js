// Vercel 서버리스 함수: /api/bus
import { busProxy } from '../lib/bus.js';

export default async function handler(req, res) {
  const { status, body } = await busProxy(req.query || {});
  res.setHeader('Cache-Control', 'no-store');
  res.status(status).json(body);
}
