import {shuffle} from './model.js';
import {createMoleAudio} from './mole-audio.js?v=ses1';

const audio=createMoleAudio();

const holes=9, hitPause=470;
const worlds={
 forest:['Yosunlu Orman','✿'],night:['Ay Bahçesi','☾'],sun:['Güneşli Vadi','☀'],
 berry:['Meyve Tarlası','✿'],ocean:['Mercan Koyu','≈']
};
const faces={normal:'mole-mascot.svg',bonk:'mole-bonk.svg',startled:'mole-startled.svg'};
function portrait(el,face='normal'){
 const img=el('img',undefined,'mole-mascot');
 img.src=new URL(faces[face],import.meta.url).href;
 img.alt='';img.decoding='async';img.draggable=false;return img;
}
function metric(el,label,value){
 const m=el('div',undefined,'mole-metric');m.append(el('span',label),el('b',value));return m;
}
export function createMole(){
 return {index:0,score:0,wrong:0,phase:'ready',deadline:null,nextAt:0,queue:[],current:null,hole:-1,feedback:'',timer:null,clock:null,impact:null};
}
export function stopMole(state){
 if(state?.timer!=null){clearInterval(state.timer);state.timer=null}
 if(state)state.clock=null;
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
const stay=state=>state.current?.correct?2200:1350;
const overdue=(state,now)=>state.deadline!==null&&now>=state.deadline;
export function startMole(state,rows,duration,now=Date.now(),random=Math.random){
 if(state.phase!=='ready')return false;
 state.phase='play';state.deadline=duration?now+duration*1000:null;
 nextMole(state,rows[0],random);state.nextAt=now+stay(state);
 return true;
}
export function stepMole(state,rows,now=Date.now(),random=Math.random){
 if(state.impact&&now<state.impact.until)return false;
 if(state.impact){
   state.impact=null;
   if(state.phase==='play'&&overdue(state,now))state.phase='time';
   return true;
 }
 if(state.phase!=='play')return false;
 if(overdue(state,now)){state.phase='time';return true}
 if(now<state.nextAt)return false;
 nextMole(state,rows[state.index],random);state.nextAt=now+stay(state);
 return true;
}
export function hitMole(state,rows,random=Math.random){
 if(state.phase!=='play'||!state.current)return null;
 const correct=state.current.correct;
 if(correct){
   state.score++;state.index++;state.feedback='Doğru! +1 puan';
   state.current=null;state.queue=[];
   if(state.index===rows.length)state.phase='done';
 }else{state.wrong++;state.feedback='Yanlış! Puan yok.'}
 if(state.phase==='play')nextMole(state,rows[state.index],random);
 return correct;
}
export function strikeMole(state,rows,expected,now=Date.now(),random=Math.random){
 if(state.impact||!expected||expected!==state.current||state.phase!=='play')return false;
 if(overdue(state,now)){state.phase='time';return true}
 const hole=state.hole,oldIndex=state.index;
 const correct=hitMole(state,rows,random);
 state.impact={hole,correct,oldIndex,text:expected.text,until:now+hitPause};
 state.nextAt=state.impact.until+stay(state);
 return true;
}
export function renderMole(g,st,box,{el,button,redraw,restart}){
 const total=g.rows.length,doc=box.ownerDocument;
 const [world,symbol]=worlds[g.theme]??worlds.forest;
 const displayPhase=st.impact?'play':st.phase;
 box.classList.add('mole-stage');
 box.dataset.world=g.theme;
 box.dataset.phase=displayPhase;
 const seconds=()=>Math.max(0,Math.ceil((st.deadline-Date.now())/1000));
 const focus=id=>doc.getElementById(id)?.focus({preventScroll:true});
 const refresh=preferred=>{
   const old=preferred??doc.activeElement?.id;
   redraw();
   if(doc.getElementById('mole-result'))focus('mole-result');
   else if(old==='mole-target'||old==='mole-status')focus(st.impact?'mole-status':'mole-target');
   else if(old)focus(old);
 };
 const soundControl=()=>{
   const b=button('',()=>{audio.toggle();sync()},'mole-sound');
   function sync(){
     b.textContent=audio.enabled()?'Ses: Açık':'Ses: Kapalı';
     b.setAttribute('aria-pressed',String(audio.enabled()));
   }
   b.setAttribute('aria-label','Ses');b.id='mole-sound';sync();
   b.hidden=!audio.available;
   return b;
 };
 const beforeRedraw=()=>{
   if(!st.impact&&['time','done'].includes(st.phase)&&!st.endCue){
     st.endCue=true;audio.play(st.phase);
   }
 };
 const start=duration=>{
   if(!startMole(st,g.rows,duration))return;
   audio.play('start');
   st.timer=setInterval(()=>{
     if(st.clock)st.clock.textContent=`Kalan: ${seconds()} sn`;
     if(stepMole(st,g.rows)){beforeRedraw();refresh();}
   },80);
   redraw();focus('mole-target');
 };
 if(displayPhase==='ready'){
   const lobby=el('div',undefined,'mole-lobby'),copy=el('div',undefined,'mole-copy');
   copy.append(el('p',symbol+' '+world,'mole-kicker'),el('h2','Köstebek Vurmaca','mole-display'),
     el('p','Doğru cevabı taşıyan köstebeği yakala. Yanlış köstebekler kısa süre sonra saklanır.','mole-lead'));
   const controls=el('div',undefined,'tools mole-controls');
   controls.append(button('Süresiz başla',()=>start(null),'primary'),button('45 saniyelik tur',()=>start(45)),soundControl());
   copy.append(controls);const hints=el('div',undefined,'mole-hints');
   hints.append(el('span',total+' soru'),el('span','Tek oyunculu'));copy.append(hints);
   const hero=el('div',undefined,'mole-hero');hero.setAttribute('aria-hidden','true');
   hero.append(el('span',symbol,'mole-world-symbol'),portrait(el),el('span','✦','mole-spark one'),el('span','✦','mole-spark two'));
   lobby.append(copy,hero);box.append(lobby);return;
 }
 if(displayPhase==='done'||displayPhase==='time'){
   stopMole(st);
   const heading=el('h3',st.phase==='time'?'Süre doldu':`Sonuç: ${st.score} / ${total}`);
   heading.id='mole-result';heading.tabIndex=-1;
   const end=el('div',undefined,'mole-finish');
   end.append(portrait(el),el('p',symbol+' '+world,'mole-kicker'),heading,el('p',`Doğru: ${st.score} / ${total} · Yanlış dokunuş: ${st.wrong}`),button('Yeniden oyna',restart,'primary'),soundControl());
   box.append(end);return;
 }
 const visibleIndex=st.impact?.oldIndex??st.index;
 const top=el('div',undefined,'mole-game-top');
 top.append(el('p',symbol+' '+world,'mole-kicker'));
 const meta=el('div',undefined,'mole-meta');
 meta.append(metric(el,'Soru',`${visibleIndex+1} / ${total}`),metric(el,'Doğru',String(st.score)));
 st.clock=st.deadline===null?null:el('span',`Kalan: ${seconds()} sn`,'mole-clock');
 if(st.clock)meta.append(st.clock);
 top.append(meta);box.append(top);
 const q=el('div',undefined,'mole-question');
 q.append(el('span','DOĞRU KÖSTEBEĞİ BUL'),el('h3',g.rows[visibleIndex][0]));
 box.append(q);
 const fieldWrap=el('div',undefined,'mole-arena');
 fieldWrap.append(el('i',undefined,'mole-deco left'),el('i',undefined,'mole-deco right'));
 const field=el('div',undefined,'mole-field');field.setAttribute('aria-label','Köstebek bahçesi');
 for(let i=0;i<holes;i++){
   const hole=el('div',undefined,'mole-hole');
   if(st.impact?.hole===i){
     const impact=el('span',undefined,'mole-target mole-reaction');
     impact.dataset.hit=st.impact.correct?'good':'bad';impact.setAttribute('aria-hidden','true');
     impact.append(portrait(el,st.impact.correct?'bonk':'startled'),el('span',st.impact.text,'mole-label'));
     hole.append(impact);
   }else if(!st.impact&&i===st.hole){
     const expected=st.current;
     const strike=()=>{
       if(!strikeMole(st,g.rows,expected))return;
       if(st.impact)audio.play(st.impact.correct?'good':'bad');
       else beforeRedraw();
       refresh('mole-target');
     };
     const b=button(undefined,strike,'mole-target');b.id='mole-target';
     b.append(portrait(el),el('span',expected.text,'mole-label'));
     b.addEventListener('pointerdown',e=>{
       if(e.pointerType==='mouse'||!e.isPrimary||e.button!==0)return;
       e.preventDefault();strike();
     });
     hole.append(b);
   }else hole.setAttribute('aria-hidden','true');
   field.append(hole);
 }
 fieldWrap.append(field);box.append(fieldWrap);
 const kind=st.feedback.startsWith('Yanlış')?' is-wrong':st.feedback?' is-correct':'';
 const feedback=el('p',st.feedback||'Yalnız doğru cevaba dokun.','mole-feedback'+kind);
 feedback.id='mole-status';feedback.tabIndex=-1;feedback.setAttribute('role','status');
 const footer=el('div',undefined,'mole-footer');footer.append(feedback);
 if(st.deadline===null){
   const skip=button('Sonraki köstebek',()=>{
     if(st.impact)return;
     nextMole(st,g.rows[st.index]);st.nextAt=Date.now()+stay(st);
     refresh('mole-target');
   });
   skip.id='mole-skip';skip.disabled=!!st.impact;footer.append(skip);
 }
 footer.append(soundControl());
 box.append(footer);
}
