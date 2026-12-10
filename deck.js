import {themes} from './model.js';
const glyphs={forest:'✿',night:'☾',sun:'☀',berry:'✦',ocean:'≈'};

export function createDeck(rows){
 const all=rows.map((_,i)=>i);
 return {rows,all,queue:[...all],index:0,flipped:false,hard:new Set(),practice:false};
}
export const currentCard=s=>s.queue[s.index];
export function moveDeck(s,step){
 const next=s.index+step;
 if(!Number.isInteger(next)||next<0||next>=s.queue.length||next===s.index)return false;
 s.index=next;s.flipped=false;return true;
}
export function markDeck(s){
 const id=currentCard(s);
 if(s.hard.has(id)){s.hard.delete(id);return false}
 s.hard.add(id);return true;
}
export function selectDeck(s,practice){
 if(practice&&!s.hard.size)return false;
 s.queue=practice?s.all.filter(i=>s.hard.has(i)):[...s.all];
 s.practice=practice;s.index=0;s.flipped=false;return true;
}
export function renderDeck(g,s,stage,{el,button,redraw}){
 stage.className='study-stage';stage.dataset.theme=g.theme;
 const doc=stage.ownerDocument,id=currentCard(s), text=s.rows[id][s.flipped?1:0];
 const header=el('div',undefined,'study-header'), left=el('div');
 left.append(el('p',`BİLGİ KARTLARI • ${themes[g.theme][0]}`,'study-kicker'),el('h3',s.practice?'Zor kartları tekrar et':'Kartı çevir, cevabı gör','study-title'));
 const count=el('strong',`${s.index+1} / ${s.queue.length}`,'study-count');
 header.append(left,count);stage.append(header);
 const stack=el('div',undefined,'study-stack');
 const focus=id=>doc.getElementById(id)?.focus({preventScroll:true});
 const card=button(undefined,()=>{s.flipped=!s.flipped;redraw();focus('study-card')},'study-card');
 card.id='study-card';card.dataset.side=s.flipped?'back':'front';
 const face=el('span',s.flipped?'Arka yüz • Cevap':'Ön yüz • Soru','study-face');
 const glyph=el('span',glyphs[g.theme]??'✦','study-glyph');glyph.setAttribute('aria-hidden','true');
 card.append(face,el('span',text,'study-text'),el('span','↻  Çevir','study-hint'),glyph);
 const move=step=>{if(moveDeck(s,step)){redraw();focus('study-card')}};
 card.addEventListener('keydown',e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}
 });
 stack.append(card);stage.append(stack);
 const controls=el('div',undefined,'study-nav');
 const prev=button('‹ Önceki',()=>move(-1),'study-secondary');prev.disabled=s.index===0;
 const next=button('Sonraki ›',()=>move(1),'study-main');next.disabled=s.index===s.queue.length-1;
 const mark=button(s.hard.has(id)?'★ Zor olarak işaretli':'☆ Zor olarak işaretle',()=>{markDeck(s);redraw();focus('study-mark')},'study-mark');
 mark.id='study-mark';mark.setAttribute('aria-pressed',String(s.hard.has(id)));
 controls.append(prev,mark,next);stage.append(controls);
 const footer=el('div',undefined,'study-foot');
 const tally=el('p',s.hard.size?`${s.hard.size} zor kart işaretli`:'Zor kartları işaretle, sonra yalnız onları çalış.');
 tally.setAttribute('role','status');footer.append(tally);
 const practice=button(s.practice?'Tüm kartlara dön':'Zor kartları çalış',()=>{
   if(selectDeck(s,!s.practice)){redraw();focus('study-card')}
 },'study-secondary');
 practice.disabled=!s.practice&&!s.hard.size;footer.append(practice);
 stage.append(footer);
}
