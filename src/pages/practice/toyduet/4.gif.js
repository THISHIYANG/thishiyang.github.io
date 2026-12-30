import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
export const prerender = true;
export function GET() {
  const media = Buffer.concat(Array.from({ length: 5 }, (_, i) =>
    readFileSync('source-assets/toyduet/gif4-' + String(i).padStart(2, '0'))
  ));
  if (createHash('sha256').update(media).digest('hex') !== 'f017f59b00001225ac255a94e05a8e8974e88de0c7755e1fdec06600bee4138e') throw new Error('Incomplete TOYDUET 4.gif');
  return new Response(media, { headers: { 'Content-Type': 'image/gif' } });
}
