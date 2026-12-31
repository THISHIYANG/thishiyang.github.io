import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
const dir='public/portfolio/reflection';
mkdirSync(dir,{recursive:true});
// Reassemble the uncompressed media archives. Accept only flat media names.
for(const [prefix,count] of [['r',75],['x',7],['y',3]]){
 const data=Buffer.concat(Array.from({length:count},(_,n)=>readFileSync('media/reflection/'+prefix+String(n).padStart(3,'0'))));
 for(let i=0;i<data.length && data[i];){
  const name=data.toString('ascii',i,i+100).split('\0')[0].replace(/^\.\//,'');
  const size=parseInt(data.toString('ascii',i+124,i+136),8);
  i+=512;
  if(!Number.isFinite(size)||i+size>data.length)throw Error('Incomplete media');
  if(name){
   if(!/^[a-z0-9]+\.(webp|jpg|mp4)$/.test(name))throw Error(name);
   writeFileSync(dir+'/'+name,data.subarray(i,i+size));
  }
  i+=Math.ceil(size/512)*512;
 }
}