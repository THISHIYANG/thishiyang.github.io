import './archive-reader.css';
const drawers = [...document.querySelectorAll<HTMLElement>('[data-archive-drawer]')];
const shelf = document.createElement('aside');
shelf.id='archive-reader';
shelf.hidden=true;
shelf.tabIndex=0;
document.body.append(shelf);
const issues = [
 {number:1,title:['Yoko Ono’s White Chessboard','小野洋子的白色棋盘'],date:'2026-12',keyword:['RULES','规则'],prefix:'/read/p',pages:21}
];
const imageURL=(issue:(typeof issues)[number],i:number)=>issue.prefix+String(i).padStart(2,'0')+'.webp';
const books = [
 issues.map(issue=>issue.title[1]),
 ['Pt.1｜回到2001','Pt.2｜虚拟行为','Pt.3｜消费主义批判与侠盗猎车手'],
 ["GAME DEV LOG 01 | 涌现与回忆 —— 未领取的过去","GAME DEV LOG 02｜调查与涌现 —— 节点之间","GAME DEV LOG 03 | 群星","GAME DEV LOG 04｜欢迎来到群星号","GAME DEV LOG 05 | 《星群 ASTRA NEXUS》 实机演示","GAME DEV LOG 06 | 节点之间，星群涌现"]
];
const labels=['P1ONEER & PLAY','PERSONAL STUDY','GAME DEVLOG'];
let group=0, item=-1, token=0;
const translations=new Map<string,[string,string]>();
function copy(en:string,zh:string){
 const pair:[string,string]=[en,zh];
 translations.set(en,pair);translations.set(zh,pair);
 return pair[Number(document.documentElement.lang.startsWith('zh'))];
}
function el(tag:string,value=''){
 const x=document.createElement(tag);
 x.textContent=value;
 return x;
}
function action(label:string,run:()=>void){
 const b=document.createElement('button');
 b.textContent=label;
 b.onclick=run;
 return b;
}
export function dismissArchive(){
 token++;
 shelf.hidden=true;
 shelf.replaceChildren();
 drawers.forEach(d=>d.setAttribute('aria-expanded','false'));
}
function show(g:number,index=-1){
 dismissArchive();
 const generation=token;
 group=g; item=index;

 const titles=books[g];
 shelf.classList.toggle('magazine',g===0&&index>=0);
 shelf.hidden=false;
 drawers[g].setAttribute('aria-expanded','true');
 const title=labels[g];
 shelf.setAttribute('aria-label',title);
 const bar=el('header');
 bar.append(index<0?el('span','I WILL / ARCHIVE'):action(copy('← CONTENTS','← 返回目录'),()=>show(g)),action(copy('CLOSE ×','关闭 ×'),dismissArchive));
 if(g===0&&index>=0)bar.insertBefore(el('strong','P1ONEER & PLAY   /   Nº '+issues[index].number),bar.lastChild);
 shelf.append(bar);
 const name=g===0?labels[0]:g===1?'回到2000，从模拟人生开始模拟真实':'星群 ASTRA NEXUS';
 if(index<0||g!==0)shelf.append(el('small',g===1?'PERSONAL STUDY / READING GAME STUDIES 001':g===2?'GAME DEVLOG':'THISHI / EDITORIAL SERIES'),el('h2',name));
 if(!g&&index<0)shelf.append(el('p',copy('A visual magazine in two sides. Side A introduces a pioneer in art and culture. Side B revisits their work through play.','一本像唱片一样分为两面的视觉杂志。A 面走近艺术与文化中的先锋人物，B 面从游戏与互动的角度重读他们的作品。')));
 if(!g&&index<0){
  const gallery=el('div');
  gallery.className='issue-gallery';
  issues.forEach((issue,i)=>{
   const tile=action('',()=>show(0,i));
   const cover=new Image();
   cover.src=imageURL(issue,1);cover.alt='';
   const title=el('strong',copy(issue.title[0],issue.title[1]));
   const date=document.createElement('time');
   date.dateTime=issue.date;date.textContent=issue.date.replaceAll('-','.');
   const meta=el('span');
   meta.append(date,el('b',copy(issue.keyword[0],issue.keyword[1])));
   tile.append(cover,title,meta);
   gallery.append(tile);
  });
  shelf.append(gallery);
 }else if(index<0){
  titles.forEach((t,i)=>{
   const b=action((g===2?t.replace(/^GAME /,''):t)+'  →',()=>show(g,i));
   b.className='entry'; shelf.append(b);
  });
 }else{
  if(g)shelf.append(el('h3',titles[index]));
  if(!g){
   const issue=issues[index],last=issue.pages-issue.pages%2;
   const paper=el('div'),nav=el('nav'),counter=el('span');
   paper.className='paper';
   counter.setAttribute('aria-live','polite');
   const prev=action('←',()=>start(-1,true)),next=action('→',()=>start(1,true));
   prev.setAttribute('aria-label','Previous spread / 上一跨页');
   next.setAttribute('aria-label','Next spread / 下一跨页');
   nav.append(prev,counter,next);shelf.append(nav,paper);
   let n=0,dir=0,x=0,progress=0,pointer=-1,busy=false;
   const pages=new Map<number,HTMLImageElement>();
   function page(i:number){
    if(!pages.has(i)){
     const img=new Image();
     img.alt='P1ONEER & PLAY · '+i;
     img.draggable=false;
     img.src=imageURL(issue,i);
     pages.set(i,img);
    }
    return pages.get(i)!;
   }
   function face(i:number,side:string){
    const node=el('div');node.className='leaf '+side;
    if(i&&i<=issue.pages)node.append(page(i));else node.classList.add('empty');
    return node;
   }
   function rest(){
    dir=0;busy=false;pointer=-1;
    paper.replaceChildren(face(n,'left'),face(n+1,'right'));
    counter.textContent=(n===issue.pages?String(n):n?n+'–'+(n+1):'1')+' / '+issue.pages;
    prev.disabled=n===0;next.disabled=n===last;
    for(let i=Math.max(1,n-2);i<=Math.min(issue.pages,n+3);i++)page(i);
   }
   const turn=el('div');turn.className='turn';
   function draw(p:number){
    progress=Math.min(1,Math.max(0,p));
    turn.style.transform='rotateY('+(-180*dir*progress)+'deg)';
    turn.style.setProperty('--shade',String(.26*Math.sin(Math.PI*progress)));
   }
   function settle(commit:boolean){
    if(!dir||busy)return;
    busy=true;pointer=-1;
    const from=progress,to=commit?1:0,begin=performance.now();
    const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.max(135,500*Math.abs(to-from));
    function frame(time:number){
     if(token!==generation)return;
     const t=duration?Math.min(1,Math.max(0,(time-begin)/duration)):1;
     draw(from+(to-from)*(t*t*(3-2*t)));
     if(t<1)requestAnimationFrame(frame);
     else{if(commit)n+=dir*2;rest()}
    }
    frame(begin);
   }
   function start(d:number,auto:boolean){
    if(dir||n+d*2<0||n+d*2>last)return false;
    dir=d;
    const right=d>0;
    turn.className='turn '+(right?'right':'left');
    turn.replaceChildren(face(right?n+1:n,'front'),face(right?n+2:n-1,'back'));
    draw(0);
    paper.replaceChildren(face(right?n:n-2,'left'),face(right?n+3:n+1,'right'),turn);
    if(auto)settle(true);
    return true;
   }
   paper.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    const rect=paper.getBoundingClientRect();
    if(!start(e.clientX<rect.left+rect.width/2?-1:1,false))return;
    pointer=e.pointerId;x=e.clientX;paper.setPointerCapture(pointer);e.preventDefault();
   };
   paper.onpointermove=e=>{
    if(e.pointerId===pointer)draw((x-e.clientX)*dir/(paper.clientWidth*.52));
   };
   paper.onpointerup=e=>{
    if(e.pointerId!==pointer)return;
    const travel=(x-e.clientX)*dir;
    settle(Math.abs(travel)<6||travel>Math.min(72,paper.clientWidth*.13));
   };
   paper.onlostpointercapture=paper.onpointercancel=e=>{if(e.pointerId===pointer)settle(false)};
   rest();
  }else{
   const article=el('article','…'); shelf.append(article);
   const file=g===1?'a'+index:'ABCDEF'[index];
   fetch('/read/'+file+'.html').then(r=>{if(!r.ok)throw Error();return r.text()}).then(html=>{
    if(token!==generation)return;
    article.innerHTML=html;
    article.querySelectorAll('a').forEach(a=>{a.target='_blank';a.rel='noopener noreferrer'});
    shelf.append(action(copy('← CONTENTS','← 返回目录'),()=>show(g)));
    if(index+1<titles.length)shelf.append(action(copy('NEXT →','下一篇 →'),()=>show(g,index+1)));
   }).catch(()=>{article.replaceChildren(action('Retry',()=>show(g,index)))});
  }
 }
 shelf.scrollTop=0;
 shelf.focus({preventScroll:true});
}
drawers.forEach((d,i)=>{
 d.setAttribute('role','button');d.setAttribute('aria-controls',shelf.id);
 d.onclick=()=>show(i);
 d.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(i)}};
});
document.addEventListener('keydown',e=>{
 if(shelf.hidden)return;
 if(e.key==='Escape')dismissArchive();
 if(!group&&item>=0&&['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();shelf.querySelectorAll('nav button')[e.key==='ArrowRight'?1:0]?.dispatchEvent(new MouseEvent('click'));
 }
});
document.addEventListener('pointerdown',e=>{if(!(e.target as Element).closest('#archive-reader,[data-archive-drawer],.language-control'))dismissArchive()});
document.addEventListener('thishi:language',()=>{
 const zh=document.documentElement.lang.startsWith('zh');
 shelf.querySelectorAll('header button,:scope > button,:scope > p,.issue-gallery strong,.issue-gallery b').forEach(node=>{
   const pair=translations.get(node.textContent??'');
   if(pair)node.textContent=pair[Number(zh)];
 });
});
document.addEventListener('thishi:freeze',dismissArchive);
export const readingArchive=()=>!shelf.hidden;


document.addEventListener('field:close',dismissArchive);
export {show,books};
