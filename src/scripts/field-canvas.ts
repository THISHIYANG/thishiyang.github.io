import {portfolio} from '../content/portfolio';
import {life} from '../content/life';
import {show as read, books} from './archive-reader';
const pane=document.querySelector<HTMLElement>('[data-field-canvas]')!;
const board=pane.querySelector<HTMLElement>('.deck')!;
const reset=pane.querySelector('button')!;
const cards:HTMLButtonElement[]=[];
const zh=()=>document.documentElement.lang.startsWith('zh');
const captions:(()=>void)[]=[];
const files=document.querySelectorAll<HTMLButtonElement>('[data-portfolio] [data-file]');
const readers=['#game-index','#portfolio-reader','#archive-reader'];
let last:HTMLButtonElement|undefined;
function add(name:string,cn:string,src:string,section:string,tag:string,open:()=>void){
 const b=document.createElement('button');
 b.type='button';b.className='folio';b.dataset.cursor='interactive';
 const img=new Image();img.alt='';img.draggable=false;img.decoding='async';
 img.loading='lazy';img.dataset.src=src;
 const title=document.createElement('strong'),meta=document.createElement('span');
 meta.textContent=section+' / '+tag;
 captions.push(()=>title.textContent=zh()?cn:name);
 b.append(img,title,meta);
 b.onclick=()=>{
   if(block===b){block=undefined;return}
   document.dispatchEvent(new Event('field:close'));
   last=b;open();
 };
 cards.push(b);board.append(b);
}
const practice=(i:number,game?:number)=>()=>{
 document.dispatchEvent(new CustomEvent('field:practice',{detail:i}));
 if(game!==undefined)document.querySelectorAll<HTMLButtonElement>('#game-index [data-game]')[game]?.click();
};
function project(i:number){
 const n=portfolio[i].title;
 add(n,n,'/portfolio/'+['reflection/poster.jpg','londinium/1-01.jpg','origami/04.webp'][i],'Portfolio',['Film','History','Craft'][i],()=>files[i].click());
}
function group(i:number){
 add(life[i].alt,['','插画','动态影像','视觉实验','交互设计','角色设计'][i],life[i].image!,'Practice',['','Drawing','Motion','Visual','AR','Character'][i],practice(i));
}
function game(i:number){
 add(['Pseudo-Human Test','Astra Nexus','TOYDUET'][i],['伪人测试','星群','玩具岛'][i],'/practice/'+['pseudo-hd/1.webp','astra/terminal.webp','toyduet/cover.webp'][i],'Practice','Game',practice(0,i));
}
function study(i:number){
 add(['Back to 2001','Virtual Behaviour','Consumerism & GTA'][i],books[1][i].split('｜')[1],'/read/s'+[0,14,24][i]+'.webp','Archive','Study 0'+(i+1),()=>read(1,i));
}
function log(i:number){
 add(['Unclaimed Memories','Between Nodes','Constellations','Welcome Aboard','Astra Nexus Demo','Emergence'][i],books[2][i].split(/\||｜/).pop()!.trim(),'/media/devlogs/astra-nexus/'+['A-1.png','B-1.jpg','C-1.png','D-2.png','E-1.png','F-1.png'][i],'Archive','Devlog 0'+(i+1),()=>read(2,i));
}
project(0);group(1);
add('P1ONEER & PLAY','P1ONEER & PLAY','/read/p01.webp','Archive','Rules',()=>read(0,0));
project(2);game(1);project(1);group(5);study(0);group(2);game(2);log(0);group(3);study(1);group(4);log(1);game(0);study(2);
for(let i=2;i<books[2].length;i++)log(i);
function translate(){
 captions.forEach(fn=>fn());
 reset.textContent=zh()?'↺ 复位':'↺ RESET';
}
translate();document.addEventListener('thishi:language',translate);
let z=1,block:HTMLButtonElement|undefined;
const key='thishi-wall-21-v1';
let positions:Record<number,number[]>={};
try{positions=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(positions))}catch{}}
function place(b:HTMLElement,x:number,y:number){
 b.style.left=Math.max(0,Math.min(board.clientWidth-b.offsetWidth,x))+'px';
 b.style.top=Math.max(0,Math.min(board.clientHeight-b.offsetHeight,y))+'px';
}
function layout(){
 if(!board.clientWidth)return;
 const w=board.clientWidth,cols=Math.max(2,Math.min(7,Math.floor((w+16)/196))),gap=Math.min(25,w*.036);
 const width=(w-gap*(cols-1))/cols,h=width*86/59;
 board.style.height=(Math.ceil(cards.length/cols)*(h+gap)+h*.33)+'px';
 cards.forEach((b,i)=>{
  const c=i%cols,p=positions[i];
  b.style.width=width+'px';b.style.zIndex=String(p?.[2]||1);z=Math.max(z,p?.[2]||1);
  place(b,p?p[0]*(w-width):c*(width+gap),p?p[1]*(board.clientHeight-h):Math.floor(i/cols)*(h+gap)+[.13,.34,0,.22,.06,.29,.1][c]*h);
 });
}
new ResizeObserver(layout).observe(pane);
reset.onclick=()=>{positions={};save();layout();pane.scrollTop=0};
function sync(){
 if(document.documentElement.dataset.mode==='field'){
  for(const img of board.querySelectorAll<HTMLImageElement>('img[data-src]')){img.src=img.dataset.src!;delete img.dataset.src}
  layout();
 }else document.dispatchEvent(new Event('field:close'));
}
new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['data-mode']});
let drag:{b:HTMLButtonElement,id:number,x:number,y:number,l:number,t:number,scroll:number,start:number,state:string}|undefined;
board.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 block=undefined;
 const b=(e.target as Element).closest<HTMLButtonElement>('.folio');if(!b)return;
 b.setPointerCapture(e.pointerId);
 drag={b,id:e.pointerId,x:e.clientX,y:e.clientY,l:b.offsetLeft,t:b.offsetTop,scroll:pane.scrollTop,start:performance.now(),state:''};
};
board.onpointermove=e=>{
 const d=drag;if(!d||e.pointerId!==d.id)return;
 const dx=e.clientX-d.x,dy=e.clientY-d.y;
 if(!d.state){
  if(Math.hypot(dx,dy)<6)return;
  block=d.b;
  d.state=e.pointerType==='touch'&&performance.now()-d.start<210&&Math.abs(dy)>Math.abs(dx)?'scroll':'move';
  if(d.state==='move'){d.b.classList.add('held');d.b.style.zIndex=String(++z)}
 }
 if(d.state==='scroll'){pane.scrollTop=d.scroll-dy;return}
 const r=pane.getBoundingClientRect();
 if(e.clientY>r.bottom-36)pane.scrollTop+=10;
 if(e.clientY<r.top+36)pane.scrollTop-=10;
 place(d.b,d.l+dx,d.t+dy+pane.scrollTop-d.scroll);
};
function end(e:PointerEvent){
 const d=drag;if(!d||e.pointerId!==d.id)return;
 const b=d.b;
 if(d.state==='move'){
  b.classList.remove('held');
  positions[cards.indexOf(b)]=[b.offsetLeft/(board.clientWidth-b.offsetWidth),b.offsetTop/(board.clientHeight-b.offsetHeight),z];save();
 }
 drag=undefined;setTimeout(()=>block=undefined,0);
}
board.onpointerup=end;board.onpointercancel=end;board.onlostpointercapture=end;
function watchReaders(){
const panels=readers.map(s=>document.querySelector<HTMLElement>(s)!);
const observer=new MutationObserver(()=>{
 if(last&&panels.every(p=>p?.hidden)){last.focus({preventScroll:true});last=undefined}
});
for(const p of panels)if(p)observer.observe(p,{attributes:true,attributeFilter:['hidden']});

}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watchReaders);else queueMicrotask(watchReaders);
