import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
export const prerender = true;
export function GET() {
  const video = Buffer.concat(Array.from({ length: 30 }, (_, i) =>
    readFileSync('source-assets/astra/video-' + String(i).padStart(2, '0'))
  ));
  if (createHash('sha256').update(video).digest('hex') !== 'de3008012a56011133a01ac35299c67a918a7c80fddf892a7befdbc413c86c67') throw new Error('Incomplete Astra Nexus trailer');
  return new Response(video, { headers: { 'Content-Type': 'video/mp4' } });
}
