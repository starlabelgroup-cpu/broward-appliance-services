/* Serves the header logo badges (vercel.json rewrites):
   /brand/service-badge.png and /brand/pros-badge.png.
   Real PNG bytes decoded from _icondata.js — the GitHub write path
   is text-only, so brand images ship as embedded data, never as
   binary files (PT-826, 2026-12-26). */
import { PNG512, PROS_PNG512 } from './_icondata.js';
export default function handler(req, res) {
  const brand = String(new URL(req.url, 'http://x').searchParams.get('brand') || 'service');
  const b64 = brand === 'pros' ? PROS_PNG512 : PNG512;
  res.statusCode = 200;
  res.setHeader('Content-Type', 'image/png');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.end(Buffer.from(b64, 'base64'));
}
