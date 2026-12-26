/* Serves the PNG icon set (vercel.json rewrites):
   /apple-touch-icon.png -> ?size=180, /icon-192.png -> ?size=192,
   /icon-512.png -> ?size=512. Real PNG bytes decoded from _icondata.js.
   PT-826 (2026-12-26): per-host brand — browardappliancepros.com gets
   the Pros shield badge, every other host the Service fridge badge. */
import { PNG180, PNG192, PNG512, PROS_PNG180, PROS_PNG192, PROS_PNG512 } from './_icondata.js';
const SERVICE = { '180': PNG180, '192': PNG192, '512': PNG512 };
const PROS = { '180': PROS_PNG180, '192': PROS_PNG192, '512': PROS_PNG512 };
export default function handler(req, res) {
  const size = String(new URL(req.url, 'http://x').searchParams.get('size') || '192');
  const host = String(req.headers?.host || '');
  const b64 = (host.includes('browardappliancepros') ? PROS : SERVICE)[size];
  if (!b64) { res.statusCode = 404; res.setHeader('Content-Type', 'text/plain'); res.end('icon not found'); return; }
  res.statusCode = 200;
  res.setHeader('Content-Type', 'image/png');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.end(Buffer.from(b64, 'base64'));
}
