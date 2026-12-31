import { readingArchive, dismissArchive } from './archive-reader';
import { profiles } from './creator-copy';
import './creator.css';
const profileMedia: Record<number,[string,string,string]> = {
 "2": [
  "/creator/02.webp",
  "Effra outlet",
  "埃夫拉河排口"
 ],
 "3": [
  "/creator/03.webp",
  "Effra street markers",
  "沿途的河流标记"
 ],
 "4": [
  "/creator/04.webp",
  "P1ONEER · Yoko Ono",
  "P1ONEER · 小野洋子"
 ],
 "5": [
  "/creator/05.webp",
  "Teaching in the classroom",
  "课堂教学"
 ],
 "6": [
  "/creator/06.webp",
  "Discussion beside a laptop",
  "电脑旁的讨论"
 ],
 "7": [
  "/creator/07.webp",
  "Teaching colleagues",
  "教师合影"
 ],
 "8": [
  "/creator/08.webp",
  "GOBELINS summer school",
  "高布兰暑期班合影"
 ],
 "10": [
  "/creator/10.webp",
  "Now, Buddha · Camberwell",
  "坎伯韦尔展出的壁画"
 ],
 "11": [
  "/creator/11.webp",
  "City collage",
  "城市拼贴"
 ],
 "12": [
  "/creator/12.webp",
  "Game box and cards",
  "桌游与卡牌"
 ],
 "13": [
  "/creator/13.webp",
  "TOYDUET studies",
  "TOYDUET 场景设计"
 ],
 "14": [
  "/creator/14.webp",
  "Yishi Yang at Shanghai Baoshan World Foreign Language School",
  "杨逸石在上海宝山世界外国语学校"
 ],
 "15": [
  "/practice/astra/5.webp",
  "Diagram of game interactions",
  "游戏交互逻辑图"
 ],
 "16": [
  "/portfolio/londinium/3-00.png",
  "Medieval pilgrim souvenirs",
  "中世纪朝圣纪念品"
 ],
 "17": [
  "/portfolio/reflection/a00.webp",
  "MA Illustration · Exhibition archive",
  "插画硕士展览档案"
 ],
 "18": [
  "/practice/astra/1.webp",
  "Investigation terminal",
  "调查终端"
 ],
 "19": [
  "/portfolio/origami/04.webp",
  "Origami Fans",
  "折纸苏扇"
 ]
};
import { worlds, type Language } from '../content/worlds';
const hero = document.querySelector<HTMLElement>('[data-hero]')!;
const letters = document.querySelector<HTMLElement>('[data-letters]')!;
const buttons = [...letters.querySelectorAll<HTMLButtonElement>('[data-world]')];
const desktop = matchMedia('(min-width: 601px)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let selected: string | null = null;
let hovered: string | null = null;
let focused: string | null = null;
let shown: string | null | undefined;
// Resolve a touch tap before compatibility mouse events (and layout changes).
// Suppress only the duplicate native click, never the deliberate button.click().
let touchLetter: {button:HTMLButtonElement;x:number;y:number;id:number}|undefined;
let lastTouchLetter: HTMLButtonElement|undefined;
let lastTouchTime=0;
// Expanding S can move a link under the original touch before its native click.
document.addEventListener('pointerdown',()=>{lastTouchLetter=undefined;},true);
letters.addEventListener('pointerdown',event=>{
  const button=(event.target as Element).closest<HTMLButtonElement>('[data-world]');
  if(event.pointerType==='touch' && button)touchLetter={button,x:event.clientX,y:event.clientY,id:event.pointerId};
});
letters.addEventListener('pointercancel',()=>{touchLetter=undefined;});
letters.addEventListener('pointerup',event=>{
  const tap=touchLetter;touchLetter=undefined;
  if(!tap || tap.id!==event.pointerId || Math.hypot(event.clientX-tap.x,event.clientY-tap.y)>12)return;
  lastTouchLetter=tap.button;lastTouchTime=performance.now();tap.button.click();
});
document.addEventListener('click',event=>{
  const target=event.target as Element;
  if(event.isTrusted && lastTouchLetter && performance.now()-lastTouchTime<700 &&
    (target.closest('[data-world]')===lastTouchLetter ||
      (lastTouchLetter.dataset.world==='social' && target.closest('[data-social-carousel]')))){
    lastTouchLetter=undefined;
    event.preventDefault();event.stopImmediatePropagation();
  }
},true);
const reader = document.createElement('aside');
reader.id = 'creator-reader';
reader.hidden = true;
reader.tabIndex = 0;
document.body.append(reader);
const wide = matchMedia('(min-width: 960px)');
const triggers = [...document.querySelectorAll<HTMLElement>('[data-identity]')];
let translateProfile:(()=>void)|undefined;
function closeProfile(){
  translateProfile=undefined;
  reader.hidden = true;
  reader.replaceChildren();
  hero.removeAttribute('data-reading');
  triggers.forEach(t=>t.removeAttribute('data-reading'));
}
wide.addEventListener('change',closeProfile);
function fitReader(){
  if(reader.hidden || !wide.matches) return;
  const box=letters.getBoundingClientRect();
  const scale=Math.min(1,(reader.getBoundingClientRect().left-box.left-24)/box.width);
  buttons.forEach(b=>{
    b.style.setProperty('--read-shift', (b.parentElement!.offsetLeft*(scale-1))+'px');
    b.style.setProperty('--read-scale',String(scale));
  });
}
window.addEventListener('resize',fitReader);
function openProfile(target:HTMLElement){
  if(target.hasAttribute('data-reading')) return;
  const entry=profiles[triggers.indexOf(target)%3];
  if(!entry) return;
  closeProfile();
  target.setAttribute('data-reading','');
  hero.setAttribute('data-reading','');
  const lang=document.documentElement.lang.startsWith('zh')?1:0;
  const node=(tag:string, value='')=>{
    const el=document.createElement(tag);
    el.textContent=value;
    return el;
  };
  const header=node('header');
  const close=document.createElement('button');
  close.type='button';
  close.textContent=lang?'关闭 ×':'Close ×';
  close.onclick=()=>{clearWorld();};
  header.append(node('span',lang?'杨逸石 / '+worlds[0].zh:'YISHI YANG / '+worlds[0].en),close);
  reader.setAttribute('aria-label',entry.title[lang]);
  reader.append(header,node('h2',entry.title[lang]),node('p',entry.intro[lang]));
  for(const row of entry.entries){
    const section=node('section');
    section.append(node('h3',row[lang]),node('p',lang?row[3]:row[2]));
    const photos=node('div');
    for(const id of row[4]){
      const img=new Image();
      const media=profileMedia[id]!;
      img.src=media[0];
      img.alt=media[lang+1]!;
      img.decoding='async';
      if([4,5,6,7,14,19].includes(id)) section.className='bio-portrait';
      if(id===14) img.className='school-photo';
      photos.append(img);
    }
    if(section.classList.contains('bio-portrait')) section.insertBefore(photos,section.querySelector('p'));
    else section.append(photos);
    reader.append(section);
  }
  translateProfile=()=>{
    const l=document.documentElement.lang.startsWith('zh')?1:0;
    triggers.forEach(t=>t.removeAttribute('data-reading'));
    triggers[3*l+triggers.indexOf(target)%3]?.setAttribute('data-reading','');
    header.querySelector('span')!.textContent=l?'杨逸石 / '+worlds[0].zh:'YISHI YANG / '+worlds[0].en;
    close.textContent=l?'关闭 ×':'Close ×';
    reader.setAttribute('aria-label',entry.title[l]);
    reader.querySelector('h2')!.textContent=entry.title[l];
    reader.querySelector('p')!.textContent=entry.intro[l];
    reader.querySelectorAll('section').forEach((section,i)=>{
      const row=entry.entries[i];
      section.querySelector('h3')!.textContent=row[l];
      section.querySelectorAll('img').forEach((img,j)=>img.alt=profileMedia[row[4][j]!]![l+1]!);
      section.querySelector('p')!.textContent=l?row[3]:row[2];
    });
    fitReader();
  };
  reader.hidden=false;
  reader.scrollTop=0;
  fitReader();
}
triggers.forEach(t=>t.addEventListener('keydown',e=>{
  if(!reader.hidden && ['Enter','ArrowRight'].includes(e.key)){
    e.preventDefault(); reader.focus();
  }
}));
reader.addEventListener('wheel',e=>e.stopPropagation());
function readingPanel(){return readingArchive() || !!document.querySelector('#game-index:not([hidden]),#portfolio-reader:not([hidden])')}
function render(force = false) {
  if (document.documentElement.hasAttribute('data-transition') && !force) return;
  const active = desktop.matches && matchMedia('(hover:hover) and (pointer:fine)').matches ? focused ?? hovered ?? selected : focused ?? selected;
  if (active === shown && !force) return;
  if(active!=='ideas') dismissArchive();
  if (active !== 'about') closeProfile();
  shown = active;
  hero.toggleAttribute('data-active', !!active);
  letters.toggleAttribute('data-active', !!active);
  buttons.forEach(button => {
    const on = button.dataset.world === active;
    button.toggleAttribute('data-active', on);
    button.parentElement!.toggleAttribute('data-active', on);
    const panel = document.getElementById(button.getAttribute('aria-controls')!)!;
    panel.setAttribute('aria-hidden', String(!on));
    panel.inert = !on;
    button.setAttribute('aria-pressed', String(button.dataset.world === selected));
  });
  clearIdentity();
  clearStation();
}
function resetMovement() {
  buttons.forEach(button => { button.style.removeProperty('--mx'); button.style.removeProperty('--my'); });
}
buttons.forEach(button => {
  button.addEventListener('click', () => {
    if (desktop.matches && matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    selected = selected === button.dataset.world ? null : button.dataset.world!; render(); });
  const wrapper = button.parentElement!;
  wrapper.addEventListener('focusin', event => {
    if ((event.target as Element).matches(':focus-visible') || (desktop.matches && matchMedia('(hover:hover)').matches)) {
      focused = button.dataset.world!;
      render();
    }
  });
  wrapper.addEventListener('focusout', event => {
    if ((event.relatedTarget as Element|null)?.closest?.(".language-control") || readingPanel() || wrapper.contains(event.relatedTarget as Node) || reader.contains(event.relatedTarget as Node)) return;
    const world = button.dataset.world;
    if (focused === world) focused = null;
    if (selected === world) selected = null;
    if (hovered === world) hovered = null;
    render();
  });
});
// The caption and artifact belong to their letter. The union bridges the small
// gap below the glyph without leaving a timer that could select a stale world.
document.addEventListener('pointermove', event => {
  if (!desktop.matches || event.pointerType !== 'mouse' || document.documentElement.hasAttribute('data-transition') || document.querySelector<HTMLElement>('[data-home]')?.hidden) return;
  if (hero.inert) return;
  if (readingPanel()) return;
  if (!reader.hidden && !(event.target as Element).closest('[data-world]')) return;
  focused = null;
  let nearest: HTMLButtonElement | undefined;
  let distance = 86;
  buttons.forEach(button => {
    const box = button.getBoundingClientRect();
    const value = Math.hypot(Math.max(box.left-event.clientX,0,event.clientX-box.right),Math.max(box.top-event.clientY,0,event.clientY-box.bottom));
    if (value < distance) { nearest = button; distance = value; }
  });
  if (desktop.matches) {
    const target = (event.target as Element).closest<HTMLElement>('[data-letter-world]');
    if (target?.hasAttribute('data-active') || target?.querySelector('.letter')?.contains(event.target as Node)) {
      nearest = buttons.find(button => button.dataset.world === target.dataset.letterWorld);
    } else if (shown) {
      const owner = buttons.find(button => button.dataset.world === shown)!;
      const glyph = owner.getBoundingClientRect();
      const panel = owner.parentElement!.querySelector('.letter-detail')!.getBoundingClientRect();
      if (event.clientY >= glyph.bottom && event.clientY <= panel.bottom && event.clientX >= Math.min(glyph.left,panel.left)-8 && event.clientX <= Math.max(glyph.right,panel.right)+8) nearest = owner;
    }
  }
  if (!nearest && shown) return;
  hovered = nearest?.dataset.world ?? null;
  resetMovement();
  if (nearest && !reduced.matches) {
    const box = nearest.getBoundingClientRect();
    nearest.style.setProperty('--mx', `${Math.max(-6,Math.min(6,(event.clientX-box.left-box.width/2)*.055))}px`);
    nearest.style.setProperty('--my', `${Math.max(-3,Math.min(3,(event.clientY-box.top-box.height/2)*.04))}px`);
  }
  render();
});
function clearWorld() { selected = hovered = focused = null; resetMovement(); render(); }
document.documentElement.addEventListener('pointerleave', event => { if(event.pointerType==='mouse'&&!readingPanel()) clearWorld(); });
document.addEventListener('pointerdown', event => { if (!(event.target as Element).closest('[data-letter-world],.controls,#creator-reader,#archive-reader,#game-index,#portfolio-reader')) clearWorld(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') clearWorld(); });
reduced.addEventListener('change', resetMovement);

const identityUnits = [...document.querySelectorAll<HTMLElement>('[data-identity-unit]')];
const stations = [...document.querySelectorAll<HTMLElement>('.journey-node')];
function clearStation() {
  stations.forEach(node => node.removeAttribute('data-preview'));
}
function clearIdentity() {
  identityUnits.forEach(unit => {
    unit.removeAttribute('data-active');
    unit.querySelector('button')!.setAttribute('aria-expanded','false');
    unit.querySelector('.portrait-proof')!.setAttribute('aria-hidden','true');
  });
}
function preview(target: HTMLElement) {
  clearIdentity();
  clearStation();
  const unit = target.closest<HTMLElement>('[data-identity-unit]');
  if (unit) {
    openProfile(target);
    unit.setAttribute('data-active','');
    target.setAttribute('aria-expanded','true');
    unit.querySelector('.portrait-proof')!.setAttribute('aria-hidden','false');
  } else target.setAttribute('data-preview','');
}
for (const target of [...stations, ...document.querySelectorAll<HTMLElement>('[data-identity]')]) {
  target.addEventListener('pointerenter', e => { if(e.pointerType==='mouse') preview(target); });
  target.addEventListener('pointerleave', e => {
    if(e.pointerType==='mouse') { clearIdentity(); clearStation(); }
  });
  target.addEventListener('focus', () => preview(target));
  target.addEventListener('blur', () => { clearIdentity(); clearStation(); });
  target.addEventListener('click', () => {
    if(matchMedia('(hover:none), (pointer:coarse)').matches) preview(target);
  });
}
document.addEventListener('pointerdown',event=>{
  if(!(event.target as Element).closest('[data-identity],.journey-node,.language-control')) {
    clearIdentity(); clearStation();
  }
});
document.addEventListener('thishi:preview',event=>{
  selected = (event as CustomEvent<string>).detail;
  render(true);
  buttons.find(button=>button.dataset.world===selected)?.focus({preventScroll:true});
});

document.querySelectorAll<HTMLButtonElement>('[data-language]').forEach(button => {
  button.addEventListener('click', () => {
    const language = button.dataset.language as Language;
    const pane=document.querySelector<HTMLElement>('#game-index:not([hidden]),#portfolio-reader:not([hidden]),#creator-reader:not([hidden]),#archive-reader:not([hidden])');
    const top=pane?.scrollTop??0;
    const offset=(el:Element)=>el.getBoundingClientRect().top-pane!.getBoundingClientRect().top;
    const anchor=top>0 && pane ? [...pane.querySelectorAll<HTMLElement>('section,article:not([hidden]) > *,[data-lang]:not([hidden])')].find(el=>el.offsetHeight && offset(el)+el.offsetHeight>45 && offset(el)<pane.clientHeight) : undefined;
    const y=anchor?offset(anchor):0;
    document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
    document.querySelectorAll('[data-language]').forEach(item => item.setAttribute('aria-pressed',String(item === button)));
    buttons.forEach((item,index) => {
      item.setAttribute('aria-label',`${worlds[index].letter} — ${worlds[index][language]}`);
      const panel = document.getElementById(item.getAttribute('aria-controls')!)!;
      panel.querySelector('[data-detail-title]')!.textContent = worlds[index][language];
      const note=panel.querySelector('[data-detail-note]');
      if(note) note.textContent = language === 'en' ? worlds[index].note : worlds[index].noteZh;
    });
    document.querySelectorAll<HTMLElement>('[data-lang]').forEach(item => { item.hidden = item.dataset.lang !== language; });
    translateProfile?.();
    document.dispatchEvent(new Event('thishi:language'));
    if(pane){
      const next=anchor?.hidden && anchor.matches('[data-lang]') ?
        (language==='zh'?anchor.nextElementSibling:anchor.previousElementSibling):anchor;
      pane.scrollTop=next?.getClientRects().length ? pane.scrollTop+offset(next)-y : top;
    }
    const tagline = document.querySelector<HTMLElement>('.hero-tagline');

if (tagline) {
  tagline.textContent =
    language === 'zh'
      ? tagline.dataset.copyZh ??''
      : tagline.dataset.copyEn ??'';
}
  });
});
document.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach(button => {
  button.addEventListener('click', () => {
    const field = button.dataset.mode === 'field';
    clearWorld();
    hero.inert = field;
    document.documentElement.dataset.mode = field ? 'field' : 'index';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',getComputedStyle(document.documentElement).getPropertyValue('--paper').trim());
    document.querySelectorAll('[data-mode]').forEach(item => item.setAttribute('aria-pressed',String(item === button)));
  });
});
document.querySelector<HTMLElement>('[data-controls]')!.hidden = false;
function measureCaptionAnchors() {
  const context = document.createElement('canvas').getContext('2d');
  if (!context) return;
  buttons.forEach(button => {
    const style = getComputedStyle(button);
    context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const metrics = context.measureText(button.textContent!.trim());
    const box = button.getBoundingClientRect();
    const scale = reduced.matches ? 1 : 1.06;
    const inkLeft = -metrics.actualBoundingBoxLeft * scale - box.width * (scale-1)/2;
    button.parentElement!.style.setProperty('--ink-left',`${inkLeft}px`);
    button.parentElement!.style.setProperty('--available-width',`${Math.max(0,innerWidth-box.left-inkLeft-24)}px`);
  });
}
void document.fonts.ready.then(measureCaptionAnchors);
window.addEventListener('resize',measureCaptionAnchors);
reduced.addEventListener('change',measureCaptionAnchors);
render();



document.addEventListener('thishi:freeze', event => {
  selected = (event as CustomEvent<{id?:string}>).detail.id ?? null;
  focused = hovered = null; render(true);
});
document.addEventListener('thishi:scene-ready', () => {
  selected = hovered = focused = null; resetMovement(); render(true);
  requestAnimationFrame(measureCaptionAnchors);
});



// Stable public links for selected projects. Reuse the normal readers.
function openLinkedProject(){
  const project=new URLSearchParams(location.search).get('project');
  const files=['reflection-line','an-excavation-of-londinium','origami-fans'];
  const index=files.indexOf(project??'');
  const issue=project==='p1oneer-and-play';
  if(!issue&&index<0)return;
  selected=issue?'ideas':'games';
  focused=hovered=null;
  render(true);
  if(issue){
    document.querySelector<HTMLElement>('[data-archive-drawer]')?.click();
    document.querySelector<HTMLButtonElement>('#archive-reader .issue-gallery button')?.click();
  }else{
    document.querySelectorAll<HTMLButtonElement>('[data-portfolio] [data-file]')[index]?.click();
  }
}
if(document.readyState==='complete')openLinkedProject();
else window.addEventListener('load',openLinkedProject,{once:true});
