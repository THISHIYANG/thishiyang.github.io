import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const hashes=[
'9a7f465c5c8bcedd8c86ff2a477032b291b9aad278b9a59a21fc9ba1a2949cc1',
'3cc7fe9ddee1f86faa3e360141e94f17db348d2126d0c9518475d05d6cb456eb',
'f76bbff64b0e1926bd2fa32c734c51fe8fb2d0ebeae827b93cb8e791291cf1d4',
'134d07beeee33f43e8541a2136b2e0424e29b475e6a41353a5213904bba96e0f',
'd14601c845f8f0bfab8a673efc36b685892bd5226cc4b54913be4a5938d6df8e',
'45224c518f5a2b1100beeafbefbe73887e1c0cf23f5c292126df4b5345d879f2',
'4c3c0a50c4faa6ff7adc5c82cc53d93942ee05ff2d4b2e722eb7f54bfbacdd06',
'45e97b8b213f12bcec4bc80062c8ec02d09cb15b72d236866d83c38f2420ef60',
'428e4041e674cf384780c061d1fa7c1752c4c9d03ae636dc530a9af7d444e33b',
'93e2aa8193cef05328dc997aa4bb375274902063a47befbce06d83efb327ad91'];
export const prerender=true;
export function getStaticPaths(){return hashes.map((_,i)=>({params:{clip:String(i+1)}}))}
export function GET({params}){
 const root='source-assets/motion/';
 const files=readdirSync(root).filter(name=>name.startsWith('m'+params.clip+'-')).sort();
 const video=Buffer.concat(files.map(name=>readFileSync(root+name)));
 if(createHash('sha256').update(video).digest('hex')!==hashes[Number(params.clip)-1])throw Error('Incomplete motion clip '+params.clip);
 return new Response(video,{headers:{'Content-Type':'video/mp4'}});
}