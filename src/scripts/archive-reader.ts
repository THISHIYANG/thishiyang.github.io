import './archive-reader.css';
const drawers = [...document.querySelectorAll<HTMLElement>('[data-archive-drawer]')];
const shelf = document.createElement('aside');
shelf.id='archive-reader';
shelf.hidden=true;
shelf.tabIndex=0;
document.body.append(shelf);
const books = [
 ['P1ONEER & PLAY No. 1 ｜ 小野洋子的白色棋盘'],
 ['Pt.1｜回到2001','Pt.2｜虚拟行为','Pt.3｜消费主义批判与侠盗猎车手'],
 ["GAME DEV LOG 01 | 涌现与回忆 —— 未领取的过去","GAME DEV LOG 02｜调查与涌现 —— 节点之间","GAME DEV LOG 03 | 群星","GAME DEV LOG 04｜欢迎来到群星号","GAME DEV LOG 05 | 《星群 ASTRA NEXUS》 实机演示","GAME DEV LOG 06 | 节点之间，星群涌现"]
];
const labels=['P1ONEER','PERSONAL STUDY','GAME DEVLOG'];
let group=0, item=-1, page=1, startX=0, token=0;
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
 shelf.hidden=false;
 drawers[g].setAttribute('aria-expanded','true');
 const title=labels[g];
 shelf.setAttribute('aria-label',title);
 const bar=el('header');
 bar.append(index<0?el('span','I WILL / ARCHIVE'):action(copy('← CONTENTS','← 返回目录'),()=>show(g)),action(copy('CLOSE ×','关闭 ×'),dismissArchive));
 shelf.append(bar);
 const name=g===0?'P1ONEER':g===1?'回到2000，从模拟人生开始模拟真实':'星群 ASTRA NEXUS';
 shelf.append(el('small',g===1?'PERSONAL STUDY / READING GAME STUDIES 001':g===2?'GAME DEVLOG':'THISHI / EDITORIAL SERIES'),el('h2',name));
 if(!g)shelf.append(el('p',copy('A visual magazine in two sides. Side A introduces a pioneer in art and culture. Side B revisits their work through play.','一本像唱片一样分为两面的视觉杂志。A 面走近艺术与文化中的先锋人物，B 面从游戏与互动的角度重读他们的作品。')));
 if(index<0){
  titles.forEach((t,i)=>{
   const b=action((g===2?t.replace(/^GAME /,''):t)+'  →',()=>show(g,i));
   b.className='entry'; shelf.append(b);
  });
 }else{
  shelf.append(el('h3',titles[index]));
  if(!g){
   page=1;
   const paper=el('div'),nav=el('nav'),counter=el('span');
   paper.className='paper';
   const prev=action('←',()=>flip(-1)),next=action('→',()=>flip(1));
   prev.setAttribute('aria-label','Previous page');next.setAttribute('aria-label','Next page');
   function flip(dir:number){
    if(page+dir<1||page+dir>21)return;
    page+=dir;
    const old=paper.querySelector('img');
    const pic=new Image();
    pic.alt='P1ONEER · '+page;
    pic.src='/read/p'+String(page).padStart(2,'0')+'.webp';
    paper.replaceChildren(pic);
    if(old&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
     paper.append(old);
     old.style.cssText='position:absolute;inset:0;transform-origin:'+(dir>0?'right':'left')+' center';
     old.animate([{transform:'rotateY(0deg)'},{transform:'rotateY('+(-dir*92)+'deg)',filter:'brightness(.65)'}],{duration:420,easing:'ease-in-out',fill:'forwards'}).onfinish=()=>old.remove();
    }
    counter.textContent=page+' / 21';
    prev.disabled=page===1;next.disabled=page===21;
   }
   paper.onpointerdown=e=>{startX=e.clientX;paper.setPointerCapture(e.pointerId);e.preventDefault()};
   paper.onpointerup=e=>flip(Math.abs(e.clientX-startX)>25?Math.sign(e.clientX-startX):1);
   nav.append(prev,counter,next);shelf.append(nav,paper);flip(0);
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
 if(!group&&item===0&&['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();shelf.querySelectorAll('nav button')[e.key==='ArrowRight'?1:0]?.dispatchEvent(new MouseEvent('click'));
 }
});
document.addEventListener('pointerdown',e=>{if(!(e.target as Element).closest('#archive-reader,[data-archive-drawer],.language-control'))dismissArchive()});
document.addEventListener('thishi:language',()=>{
 const zh=document.documentElement.lang.startsWith('zh');
 shelf.querySelectorAll('header button,:scope > button,:scope > p').forEach(node=>{
   const pair=translations.get(node.textContent??'');
   if(pair)node.textContent=pair[Number(zh)];
 });
});
document.addEventListener('thishi:freeze',dismissArchive);
export const readingArchive=()=>!shelf.hidden;

