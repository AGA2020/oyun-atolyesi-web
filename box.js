import {shuffle,themes} from './model.js';

const pageSize=9;
export function createBoxes(rows,rng=Math.random){
 return {contents:shuffle(rows.map(([text])=>text),rng),opened:new Set(),page:0,active:null};
}
export const boxPageCount=s=>Math.ceil(s.contents.length/pageSize);
export const visibleBoxes=s=>Array.from({length:Math.min(pageSize,s.contents.length-s.page*pageSize)},(_,i)=>s.page*pageSize+i);
export function goToBoxPage(s,p){
 if(s.active!==null||!Number.isInteger(p)||p<0||p>=boxPageCount(s))return false;
 s.page=p;return true;
}
export function openBox(s,i){
 if(s.active!==null||!visibleBoxes(s).includes(i))return null;
 const first=!s.opened.has(i);s.opened.add(i);s.active=i;
 return {text:s.contents[i],first};
}
export function closeBox(s){const i=s.active;s.active=null;return i}

const icons={forest:'❋',night:'☾',sun:'☀',berry:'✧',ocean:'≈'};
function illustration(el,number,icon){
 const art=el('span',undefined,'vault-art');
 art.setAttribute('aria-hidden','true');
 art.append(el('span',undefined,'vault-crate'),el('span',undefined,'vault-lid'),el('span',String(number),'vault-number'),el('span',icon,'vault-spark'));
 return art;
}
export function renderBoxes(g,s,stage,{el,button,redraw,restart}){
 stage.className='vault-stage';stage.dataset.theme=g.theme;
 const doc=stage.ownerDocument,icon=icons[g.theme]??'✦',total=s.contents.length,pages=boxPageCount(s),complete=s.opened.size===total;
 const banner=el('div',undefined,'vault-banner'), copy=el('div'), kicker=el('p',`KUTUYU AÇ • ${themes[g.theme][0]}`,'vault-kicker');
 const title=el('h3',complete?'Tüm kutular açıldı!':'Hangi kutuyu açacaksın?','vault-title');
 copy.append(kicker,title,el('p',complete?'Açılan kutulara tekrar bakabilir veya yeni bir tur başlatabilirsin.':'Bir kutu seç, içindeki soruyu veya görevi ortaya çıkar.','vault-lead'));
 const seal=el('div',icon,'vault-seal');seal.setAttribute('aria-hidden','true');banner.append(copy,seal);stage.append(banner);
 const hud=el('div',undefined,'vault-hud'),meter=el('progress');
 meter.max=total;meter.value=s.opened.size;meter.setAttribute('aria-label','Açılan kutular');
 hud.append(meter,el('b',`${s.opened.size} / ${total} kutu açıldı`));stage.append(hud);
 const grid=el('div',undefined,'vault-grid');
 for(const i of visibleBoxes(s)){
   const opened=s.opened.has(i);
   const tile=button(undefined,()=>{
     const revealed=openBox(s,i);
     if(!revealed)return;
     redraw();
     showReveal(doc.getElementById('vault-stage-dialog-anchor'),s,i,revealed,el,button,redraw,icon);
   },'vault-tile');
   tile.id=`vault-box-${i}`;
   tile.dataset.opened=String(opened);tile.setAttribute('aria-label',`Kutu ${i+1}, ${opened?'açık':'kapalı'}`);tile.setAttribute('aria-haspopup','dialog');
   tile.append(illustration(el,i+1,icon),el('span',opened?'✓ Açık':'Aç','vault-badge'));grid.append(tile);
 }
 stage.append(grid);
 const foot=el('div',undefined,'vault-foot');
 if(pages>1){
   const nav=el('div',undefined,'vault-pages');
   const change=p=>{
     if(goToBoxPage(s,p)){redraw();doc.querySelector('.vault-tile')?.focus()}
   };
   const prev=button('Önceki',()=>change(s.page-1),'vault-secondary');prev.disabled=s.page===0;
   const next=button('Sonraki',()=>change(s.page+1),'vault-secondary');next.disabled=s.page===pages-1;
   nav.append(prev,el('span',`${s.page+1} / ${pages} sayfa`),next);foot.append(nav);
 }
 if(complete)foot.append(button('Yeniden oyna',restart,'vault-primary'));
 if(foot.childElementCount)stage.append(foot);
 const dialog=el('dialog',undefined,'vault-dialog');
 dialog.id='vault-stage-dialog-anchor';dialog.setAttribute('aria-labelledby','vault-reveal-title');stage.append(dialog);
}
function showReveal(dialog,s,i,revealed,el,button,redraw,icon){
 const finish=()=>{
   const id=closeBox(s);dialog.close();redraw();
   dialog.ownerDocument.getElementById(`vault-box-${id}`)?.focus({preventScroll:true});
 };
 const revealArt=el('div',undefined,'vault-reveal-art');revealArt.append(illustration(el,i+1,icon));
 if(revealed.first)revealArt.classList.add('first-reveal');
 const head=el('p',`KUTU ${i+1}`,'vault-kicker'),title=el('h3',revealed.text,'vault-reveal-title');
 title.id='vault-reveal-title';title.tabIndex=-1;
 const close=button('Kutulara dön',finish,'vault-primary');
 dialog.addEventListener('cancel',e=>{e.preventDefault();finish()},{once:true});
 dialog.append(revealArt,head,title,close);dialog.showModal();title.focus({preventScroll:true});
}
