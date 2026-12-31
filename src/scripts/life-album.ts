import { onSwipe } from './touch-swipe';
import type { LifePhoto } from '../content/life';
const album = document.querySelector<HTMLElement>('[data-life-album]');
if (album) {
  const photos: LifePhoto[] = JSON.parse(album.dataset.photos!);
  const cards = [...album.querySelectorAll<HTMLButtonElement>('[data-life-photo]')];
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const mod = (n:number) => (n % photos.length + photos.length) % photos.length;
  let current = 0;
  const panel=document.querySelector<HTMLElement>('#game-index')!;
  document.body.append(panel);
  const index=panel.querySelector('ol')!, articles=panel.querySelectorAll('article');
  const entries=panel.querySelectorAll<HTMLButtonElement>('[data-game]');
  let active=0;
  const back=panel.querySelector<HTMLButtonElement>('[data-back]')!;
  const viewer=panel.querySelector('dialog')!;
  function project(on:boolean){
    index.hidden=on;
    articles.forEach((item,i)=>{
      item.hidden=!on||active!==i;
      if(item.hidden){item.querySelector('video')?.pause();item.querySelector('details')?.removeAttribute('open')}
    });back.hidden=!on;
    panel.querySelector<HTMLElement>('[data-label]')!.hidden=on;
    panel.scrollTop=0;
  }
  entries.forEach((entry,i)=>entry.onclick=()=>{active=i;project(true);back.focus({preventScroll:true})});
  back.onclick=()=>{project(false);entries[active].focus({preventScroll:true})};
  panel.querySelectorAll<HTMLButtonElement>('article button,[data-illustration] button,[data-extra] button').forEach(btn=>btn.onclick=()=>{
    const src=btn.querySelector('img')!,img=viewer.querySelector('img')!;
    img.src=src.src;img.alt=src.alt;viewer.showModal();
  });
  viewer.onclick=()=>viewer.close();
  const illustration=panel.querySelector<HTMLElement>('[data-illustration]')!;
  const motion=panel.querySelector<HTMLElement>('[data-motion]')!;
  const extra=panel.querySelectorAll<HTMLElement>('[data-extra]');
  const clips=motion.querySelectorAll('video');
  clips.forEach(clip=>clip.addEventListener('play',()=>clips.forEach(other=>{if(other!==clip)other.pause()})));
  function closeGame(){
    if(panel.hidden)return;
    viewer.close();panel.hidden=true;project(false);
    clips.forEach(clip=>clip.pause());
    motion.hidden=illustration.hidden=true;extra.forEach(el=>el.hidden=true);
  }
  document.addEventListener('field:practice',e=>showShelf((e as CustomEvent<number>).detail));
  document.addEventListener('field:close',closeGame);
  function showShelf(i:number){
    closeGame();
    const label=photos[i].alt.toUpperCase();
    panel.setAttribute('aria-label',label);
    panel.querySelector<HTMLElement>('[data-label]')!.textContent='HAPPY (PRACTICE) / '+label;
    index.hidden=i!==0;illustration.hidden=i!==1;motion.hidden=i!==2;extra.forEach((el,n)=>el.hidden=i!==n+3);
    if(i===2)clips.forEach(clip=>{
      if(!clip.hasAttribute('src')){clip.preload='metadata';clip.src=clip.dataset.clip!+'#t=0.1'}
    });
    panel.hidden=false;panel.scrollTop=0;panel.focus({preventScroll:true});
  }
  panel.querySelector<HTMLButtonElement>('[data-close]')!.onclick=()=>{closeGame();cards.find(c=>c.dataset.offset==='0')?.focus({preventScroll:true})};
  document.addEventListener('pointerdown',e=>{if(!(e.target as Element).closest('#game-index,[data-life-album],.language-control'))closeGame()});
  document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;
    if(viewer.open){e.stopImmediatePropagation();e.preventDefault();viewer.close()}
    else if(!panel.hidden&&!back.hidden){e.stopImmediatePropagation();back.click()}
    else closeGame()
  },true);
  document.addEventListener('thishi:language',()=>{
    const zh=document.documentElement.lang.startsWith('zh');
    const close=panel.querySelector<HTMLButtonElement>('[data-close]')!;
    close.textContent=zh?'关闭 ×':'CLOSE ×';
    close.setAttribute('aria-label',zh?'关闭窗口':'Close panel');
    back.textContent=zh?'← 游戏':'← GAME';
  });
  for(const evt of ['thishi:freeze','thishi:scene-ready'])document.addEventListener(evt,closeGame);
  let moving = false;
  let queued = 0;
  let queuedFocus = false;
  let totalWheel = 0;
  let lastEvent = 0;
  let finishTimer: ReturnType<typeof setTimeout>;
  const indices = new Map(cards.map((card,i)=>[card,current+i-4]));
  function content(card:HTMLButtonElement, index:number) {
    const photo=photos[mod(index)];
    card.dataset.photoId=photo.id;
    card.querySelector('.life-photo-number')!.textContent=photo.id+" "+photo.alt;
    card.setAttribute('aria-label',photo.alt || `Photo ${photo.id}`);
    const img=card.querySelector('img')!;
    img.hidden=!photo.image;img.alt=photo.alt;
    if(photo.image) img.src=photo.image;else img.removeAttribute('src');
  }
  function paint() {
    cards.forEach(card=>{
      const offset=indices.get(card)!-current;
      const depth=Math.abs(offset);
      const visible=offset>=-2 && offset<=3;
      card.dataset.offset=String(offset);
      card.style.transform=reduced.matches ? `translateY(${offset*30}px) scale(${depth ? .78 : 1})` : `translateY(${offset*32}px) translateZ(${-depth*70}px) rotateX(${Math.sign(offset)*Math.min(depth*12,30)}deg) scale(${1-depth*.07})`;
      card.style.zIndex=String(10-depth);
      card.style.opacity=visible?String(1-depth*.12):'0';
      card.style.pointerEvents=visible?'auto':'none';
      card.setAttribute('aria-hidden',String(!visible));
      card.setAttribute('aria-pressed',String(offset===0));
      card.tabIndex=offset===0?0:-1;
    });
    album!.querySelector('[data-life-status]')!.textContent=`Photo ${photos[mod(current)].id}, ${mod(current)+1} of ${photos.length}`;
  }
  function finish() {
    // Recycle only the invisible buffer at the far edge. Visible photos keep
    // their identity and trajectory, including the 007 → 001 boundary.
    cards.forEach(card=>{
      const old=indices.get(card)!;
      if(Math.abs(old-current)>4){
        const next=old+(old<current?cards.length:-cards.length);
        card.style.transition='none';indices.set(card,next);content(card,next);
      }
    });
    paint();
    requestAnimationFrame(()=>{cards.forEach(card=>card.style.removeProperty('transition'));});
    moving=false;
    if(queued){const step=Math.sign(queued);queued-=step;advance(step,queuedFocus);}
  }
  function advance(step:number, focus=false) {
    if (document.documentElement.hasAttribute('data-transition')) return;
    if(moving){queuedFocus=focus;queued=Math.max(-7,Math.min(7,queued+step));return;}
    current+=step;moving=true;paint();
    if(focus) cards.find(card=>indices.get(card)===current)?.focus({preventScroll:true});
    clearTimeout(finishTimer);
    finishTimer=setTimeout(finish,reduced.matches?0:380);
  }
  cards.forEach(card=>{
    content(card,indices.get(card)!);
    card.addEventListener('click',()=>{
      const offset=indices.get(card)!-current;
      if(!offset){showShelf(mod(current));return}
      const url=photos[mod(current)].playUrl;
      if (!offset && url && /^https?:\/\//i.test(url)) window.open(url,'_blank','noopener,noreferrer');
      if(offset){queued=offset-Math.sign(offset);advance(Math.sign(offset));}
    });
  });
  album.addEventListener('wheel',event=>{
    if(!matchMedia('(min-width:601px)').matches || !event.deltaY)return;
    event.preventDefault();
    const now=performance.now();if(now-lastEvent>220)totalWheel=0;lastEvent=now;
    totalWheel+=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?innerHeight:1);
    if(Math.abs(totalWheel)>=45){advance(Math.sign(totalWheel));totalWheel=0;}
  },{passive:false});
  album.addEventListener('keydown',event=>{
    if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();advance(event.key==='ArrowDown'?1:-1,true);}
  });
  reduced.addEventListener('change',paint);
  new MutationObserver(()=>{if(!album.closest('[data-letter-world]')!.hasAttribute('data-active'))queued=0;}).observe(album.closest('[data-letter-world]')!,{attributes:true,attributeFilter:['data-active']});
  onSwipe(album,'y',step=>advance(step));
  paint();
}
