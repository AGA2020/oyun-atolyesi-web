import {shuffle} from './model.js';

const holes=9, period=2300;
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
   box.append(el('h3','Bahçede doğru cevabı yakala!'),el('p','Köstebekler birer birer çıkar. Soruya doğru cevap vereni yakala, yanlışa dokunma.'));
   const controls=el('div',undefined,'tools');
   controls.append(button('Süresiz başla',()=>start(null),'primary'),button('45 saniyelik tur',()=>start(45)));
   box.append(controls);return;
 }
 if(st.phase==='done'||st.phase==='time'){
   stopMole(st);
   const heading=el('h3',st.phase==='time'?'Süre doldu':`Sonuç: ${st.score} / ${total}`);
   heading.id='mole-result';heading.tabIndex=-1;
   box.append(heading,el('p',`Doğru: ${st.score} / ${total} · Yanlış dokunuş: ${st.wrong}`),button('Yeniden oyna',restart,'primary'));
   return;
 }
 const meta=el('div',undefined,'mole-meta');
 meta.append(el('span',`Soru ${st.index+1} / ${total}`),el('span',`Doğru: ${st.score}`));
 st.clock=st.deadline===null?null:el('span',`Kalan: ${seconds()} sn`);
 if(st.clock)meta.append(st.clock);
 box.append(meta,el('h3',g.rows[st.index][0]));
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
     const face=el('span',undefined,'mole-face');face.setAttribute('aria-hidden','true');
     b.replaceChildren(face,el('span',st.current.text,'mole-label'));hole.append(b);
   }else hole.setAttribute('aria-hidden','true');
   field.append(hole);
 }
 box.append(field);
 const feedback=el('p',st.feedback||'Yalnız doğru cevaba dokun.','mole-feedback');feedback.id='mole-status';feedback.tabIndex=-1;feedback.setAttribute('role','status');box.append(feedback);
 if(st.deadline===null)box.append(button('Sonraki köstebek',()=>{place();redraw();doc.getElementById('mole-target')?.focus()}));
}
