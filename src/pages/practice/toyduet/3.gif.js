import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
export const prerender = true;
export function GET() {
  const media = Buffer.concat(Array.from({ length: 5 }, (_, i) =>
    readFileSync('source-assets/toyduet/gif3-' + String(i).padStart(2, '0'))
  ));
  if (createHash('sha256').update(media).digest('hex') !== '767d6391cad64d79bae1ddae5c70691a7689dbf6416646b9d2448cbdeaa9fdee') throw new Error('Incomplete TOYDUET 3.gif');
  return new Response(media, { headers: { 'Content-Type': 'image/gif' } });
}
