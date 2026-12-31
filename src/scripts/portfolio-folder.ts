import { portfolio } from '../content/portfolio';
const folder=document.querySelector<HTMLElement>('[data-portfolio]');
const panel=document.querySelector<HTMLElement>('#portfolio-reader');
if(folder && panel){
  document.body.append(panel);
  const files=[...folder.querySelectorAll<HTMLButtonElement>('[data-file]')];
  const close=panel.querySelector<HTMLButtonElement>('[data-dismiss]')!;
  const name=panel.querySelector('h2')!;
  const number=panel.querySelector('[data-number]')!;
  let current=0;
  const dismiss=(restore=false)=>{
    if(panel.hidden)return;
    panel.hidden=true;
    files[current].setAttribute('aria-expanded','false');
    if(restore)files[current].focus({preventScroll:true});
  };
  document.addEventListener('field:close',()=>dismiss());
  files.forEach((file,i)=>{
    file.onclick=()=>{
      files[current].setAttribute('aria-expanded','false');
      current=i;
      file.setAttribute('aria-expanded','true');
      number.textContent=portfolio[i].id;
      name.textContent=portfolio[i].title;
      panel.querySelector<HTMLElement>('[data-londinium]')!.hidden=portfolio[i].id!=='02';
      panel.querySelector<HTMLElement>('[data-origami]')!.hidden=portfolio[i].id!=='03';
      panel.querySelector<HTMLElement>('[data-reflection]')!.hidden=portfolio[i].id!=='01';
      panel.hidden=false;
      panel.scrollTop=0;
      panel.focus({preventScroll:true});
    };
  });
  close.onclick=()=>dismiss(true);
  document.addEventListener('pointerdown',e=>{
    if(!(e.target as Element).closest('[data-portfolio],#portfolio-reader,.language-control'))dismiss();
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!panel.hidden){e.stopImmediatePropagation();dismiss(true)}
  },true);
  document.addEventListener('thishi:language',()=>{close.textContent=document.documentElement.lang.startsWith('zh')?'关闭 ×':'CLOSE ×'});
  for(const event of ['thishi:freeze','thishi:scene-ready'])document.addEventListener(event,()=>dismiss());
  const owner=folder.closest('[data-letter-world]')!;
  new MutationObserver(()=>{if(!owner.hasAttribute('data-active'))dismiss()}).observe(owner,{attributes:true,attributeFilter:['data-active']});
}