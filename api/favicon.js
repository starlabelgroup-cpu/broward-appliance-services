/* Serves /favicon.ico (vercel.json rewrite) — real ICO bytes decoded from
   the base64 embedded in _icondata.js (GitHub write path is text-only).
   PT-826 (2026-12-26): per-host brand — the Pros host gets the Pros ICO. */
import { ICO, PROS_ICO } from './_icondata.js';
export default function handler(req, res) {
  const host = String(req.headers?.host || '');
  const b64 = host.includes('browardappliancepros') ? PROS_ICO : ICO;
  res.statusCode = 200;
  res.setHeader('Content-Type', 'image/x-icon');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.end(Buffer.from(b64, 'base64'));
}
