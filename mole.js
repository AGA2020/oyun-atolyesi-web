import {shuffle} from './model.js';

const holes=9, period=2300;
const worlds={
 forest:['Yosunlu Orman','✿'],night:['Ay Bahçesi','☾'],sun:['Güneşli Vadi','☀'],
 berry:['Meyve Tarlası','✿'],ocean:['Mercan Koyu','≈']
};
function portrait(el){
 const img=el('img',undefined,'mole-mascot');
 img.src=new URL('./mole-mascot.svg',import.meta.url).href;
 img.alt='';img.decoding='async';return img;
}
function metric(el,label,value){
 const m=el('div',undefined,'mole-metric');m.append(el('span',label),el('b',value));return m;
}
export function createMole(){
 return {index:0,score:0,wrong:0,phase:'ready',deadline:null,nextAt:0,queue:[],current:null,hole:-1,feedback:'',timer:null,clock:null};
}
export function stopMole(state){
 if(state?.timer!=null){clearInterval(state.timer);state.timer=null}
 if(state&&'clock' in state)state.clock=null;
}
export function nextMole(state,row,random=Math.random){
 if(!state.queue.length){
   state.queue=shuffle(row.slice(1).map((text,i)=>({text,correct:i===0})),random);
   if(state.queue.length>1&&state.queue[0].text===state.current?.text)state.queue.push(state.queue.shift());
 }
 state.current=state.queue.shift();
 const offset=Math.min(holes-2,Math.max(0,Math.floor(random()*(holes-1))));
 state.hole=state.hole<0?offset:(state.hole+offset+1)%holes;
}
export function hitMole(state,rows,random=Math.random){
 if(state.phase!=='play'||!state.current)return null;
 const correct=state.current.correct;
 if(correct){
   state.score++;state.index++;state.feedback='Doğru köstebek!';
   state.current=null;state.queue=[];
   if(state.index===rows.length)state.phase='done';
 }else{state.wrong++;state.feedback='Bu yanlış cevaptı. Doğru köstebeği bekle.'}
 if(state.phase==='play')nextMole(state,rows[state.index],random);
 return correct;
}
export function renderMole(g,st,box,{el,button,redraw,restart}){
 const total=g.rows.length,doc=box.ownerDocument;
 const [world,symbol]=worlds[g.theme]??worlds.forest;
 box.classList.add('mole-stage');
 box.dataset.world=g.theme;
 box.dataset.phase=st.phase;
 const place=()=>{nextMole(st,g.rows[st.index]);st.nextAt=Date.now()+period};
 const seconds=()=>Math.max(0,Math.ceil((st.deadline-Date.now())/1000));
 const start=(duration)=>{
   st.phase='play';st.deadline=duration?Date.now()+duration*1000:null;place();
   if(duration)st.timer=setInterval(()=>{
     if(!seconds()){
       stopMole(st);st.phase='time';redraw();return;
     }
     if(st.clock)st.clock.textContent=`Kalan: ${seconds()} sn`;
     if(Date.now()>=st.nextAt&&!doc.activeElement?.classList.contains('mole-target')){place();redraw()}
   },200);
   redraw();
   if(!duration)doc.getElementById('mole-target')?.focus();
 };
 if(st.phase==='ready'){
   const lobby=el('div',undefined,'mole-lobby'),copy=el('div',undefined,'mole-copy');
   copy.append(el('p',symbol+' '+world,'mole-kicker'),el('h2','Köstebek Vurmaca','mole-display'),
     el('p','Doğru cevabı taşıyan köstebeği yakala. Yanlış cevap çıkarsa bekle.','mole-lead'));
   const controls=el('div',undefined,'tools mole-controls');
   controls.append(button('Süresiz başla',()=>start(null),'primary'),button('45 saniyelik tur',()=>start(45)));
   copy.append(controls);const hints=el('div',undefined,'mole-hints');
   hints.append(el('span',total+' soru'),el('span','Tek oyunculu'));copy.append(hints);
   const hero=el('div',undefined,'mole-hero');hero.setAttribute('aria-hidden','true');
   hero.append(el('span',symbol,'mole-world-symbol'),portrait(el),el('span','✦','mole-spark one'),el('span','✦','mole-spark two'));
   lobby.append(copy,hero);box.append(lobby);return;
 }
 if(st.phase==='done'||st.phase==='time'){
   stopMole(st);
   const heading=el('h3',st.phase==='time'?'Süre doldu':`Sonuç: ${st.score} / ${total}`);
   heading.id='mole-result';heading.tabIndex=-1;
   const end=el('div',undefined,'mole-finish');
   end.append(portrait(el),el('p',symbol+' '+world,'mole-kicker'),heading,el('p',`Doğru: ${st.score} / ${total} · Yanlış dokunuş: ${st.wrong}`),button('Yeniden oyna',restart,'primary'));
   box.append(end);
   return;
 }
 const top=el('div',undefined,'mole-game-top');
 top.append(el('p',symbol+' '+world,'mole-kicker'));
 const meta=el('div',undefined,'mole-meta');
 meta.append(metric(el,'Soru',`${st.index+1} / ${total}`),metric(el,'Doğru',String(st.score)));
 st.clock=st.deadline===null?null:el('span',`Kalan: ${seconds()} sn`,'mole-clock');
 if(st.clock)meta.append(st.clock);
 top.append(meta);box.append(top);
 const q=el('div',undefined,'mole-question');
 q.append(el('span','DOĞRU KÖSTEBEĞİ BUL'),el('h3',g.rows[st.index][0]));
 box.append(q);
 const fieldWrap=el('div',undefined,'mole-arena');
 fieldWrap.append(el('i',undefined,'mole-deco left'),el('i',undefined,'mole-deco right'));
 const field=el('div',undefined,'mole-field');field.setAttribute('aria-label','Köstebek bahçesi');
 for(let i=0;i<holes;i++){
   const hole=el('div',undefined,'mole-hole');
   if(i===st.hole){
     const b=button(st.current.text,()=>{
       if(st.deadline!==null&&!seconds()){st.phase='time';redraw();doc.getElementById('mole-result')?.focus();return}
       hitMole(st,g.rows);
       st.nextAt=Date.now()+period;
       redraw();
       doc.getElementById(st.deadline!==null?'mole-status':'mole-target')?.focus();
       doc.getElementById('mole-result')?.focus();
     },'mole-target');
     b.id='mole-target';
     b.replaceChildren(portrait(el),el('span',st.current.text,'mole-label'));hole.append(b);
   }else hole.setAttribute('aria-hidden','true');
   field.append(hole);
 }
 fieldWrap.append(field);box.append(fieldWrap);
 const feedback=el('p',st.feedback||'Yalnız doğru cevaba dokun.', 'mole-feedback'+(st.feedback.startsWith('Bu yanlış')?' is-wrong':st.feedback?' is-correct':''));feedback.id='mole-status';feedback.tabIndex=-1;feedback.setAttribute('role','status');const footer=el('div',undefined,'mole-footer');footer.append(feedback);
 if(st.deadline===null)footer.append(button('Sonraki köstebek',()=>{place();redraw();doc.getElementById('mole-target')?.focus()}));
 box.append(footer);
}
