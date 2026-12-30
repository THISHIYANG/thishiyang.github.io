import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
export const prerender = true;
export function GET() {
  const media = Buffer.concat(Array.from({ length: 14 }, (_, i) =>
    readFileSync('source-assets/toyduet/video-' + String(i).padStart(2, '0'))
  ));
  if (createHash('sha256').update(media).digest('hex') !== '830c86c9c569e5525bb594473a9fa257e1e4b0520ab6b5960565ccc944e0707f') throw new Error('Incomplete TOYDUET trailer.mp4');
  return new Response(media, { headers: { 'Content-Type': 'video/mp4' } });
}
