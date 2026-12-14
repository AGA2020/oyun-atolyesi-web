import {visualMoleAnswer,visualMoleName} from './mole-visuals.js?v=devre1';
import {shuffle,themes} from './model.js?v=sahne1';
import {buildMolePool,startPool,stepPool,strikePool,resumePool,MOLE_HOLES,MOLE_WRONG_WAIT,loseLives,poolReview,noteMoleStreak,missedMoleRows} from './mole-round.js?v=tekrar1';
import {createMoleAudio} from './mole-audio.js?v=pop1';

const audio=createMoleAudio();

const holes=MOLE_HOLES, hitPause=470;
export const molePaces={
 calm:{label:'Rahat',correct:3100,decoy:1850,rise:430,duck:235},
 normal:{label:'Normal',correct:2200,decoy:1350,rise:360,duck:210},
 quick:{label:'Hızlı',correct:1500,decoy:850,rise:270,duck:145}
};
const worlds={
 forest:['Yosunlu Orman','✿'],night:['Ay Bahçesi','☾'],sun:['Güneşli Vadi','☀'],
 berry:['Meyve Tarlası','✿'],ocean:['Mercan Koyu','≈'],space:['Ay Üssü','✷'],winter:['Kış Şenliği','❄']
};
const featuredThemes=['forest','space','winter'], otherThemes=['night','sun','berry','ocean'];
const faces={normal:'mole-mascot.svg',bonk:'mole-bonk.svg',startled:'mole-startled.svg'};
const sceneryAssets={
 space:['mole-lunar-bed.svg','mole-lunar-crater.svg','mole-lunar-rim.svg','mole-lunar-dust.svg'],
 winter:['mole-snow-bank.svg','mole-snow-tunnel.svg','mole-snow-lip.svg','mole-snow-puff.svg']
};
const faceFile=(face,world)=>(world==='space'||world==='winter'?world+'-':'')+faces[face];
const warmedScenes=new WeakMap();
export function warmMoleScene(doc,world){
 const Image=doc.defaultView?.Image;
 if(!Image)return;
 const known=warmedScenes.get(doc)??new Map();
 warmedScenes.set(doc,known);
 // Keep fetches alive until they settle, and reuse assets across games.
 for(const file of [faceFile('bonk',world),faceFile('startled',world),...(Object.hasOwn(sceneryAssets,world)?sceneryAssets[world]:[])]){
   if(known.has(file))continue;
   const img=new Image();
   known.set(file,img);img.fetchPriority='low';
   img.onload=()=>known.set(file,null);
   img.onerror=()=>known.delete(file);
   img.src=new URL(file,import.meta.url).href;
 }
}
function portrait(el,face='normal',world){
 const img=el('img',undefined,'mole-mascot');
 img.src=new URL(faceFile(face,world),import.meta.url).href;
 img.alt='';img.decoding='async';img.draggable=false;return img;
}
function answerLabel(el,text){
 const visual=visualMoleAnswer(text);
 if(!visual)return el('span',text,'mole-label');
 const img=el('img',undefined,'mole-answer-art');
 img.src=visual.src;img.alt=visual.name;img.draggable=false;
 const label=el('span',undefined,'mole-label mole-label-art');if(visual.kind)label.dataset.art=visual.kind;
 label.append(img);return label;
}
function metric(el,label,value){
 const m=el('div',undefined,'mole-metric');m.append(el('span',label),el('b',value));return m;
}
export function createMole(rows=[],previous){
 const setup={duration:previous?.setup?.duration===null?null:45,limited:previous?.setup?.limited===true};
 const pace=Object.hasOwn(molePaces,previous?.pace)?previous.pace:'normal';
 return {setup,pool:buildMolePool(rows),round:null,missed:0,lives:null,duration:null,meter:null,penaltyClock:null,index:0,score:0,streak:0,wrong:0,phase:'ready',pace,pausedAt:null,deadline:null,nextAt:0,queue:[],current:null,hole:-1,feedback:'',timer:null,clock:null,impact:null,intro:null,introTimer:null,introClock:null,seenMoles:new WeakSet()};
}
export function stopMole(state){
 if(state?.timer!=null){clearInterval(state.timer);state.timer=null}
 if(state?.introTimer!=null){clearInterval(state.introTimer);state.introTimer=null}
 if(state){state.introClock=null;state.clock=null;state.meter=null;state.penaltyClock=null;state.updatePlay=null;}
}
export function nextMole(state,row,random=Math.random){
 if(!state.queue.length){
   state.queue=shuffle(row.slice(1).map((text,i)=>({text,correct:i===0})),random);
   if(state.queue.length>1&&state.queue[0].text===state.current?.text)state.queue.push(state.queue.shift());
 }
 state.current=state.queue.shift();
 const roll=random(),offset=Math.min(holes-2,Math.max(0,Math.floor(roll*(holes-1))));
 state.hole=state.hole<0?Math.min(holes-1,Math.max(0,Math.floor(roll*holes))):(state.hole+offset+1)%holes;
}
const stay=state=>molePaces[state.pace][state.current?.correct?'correct':'decoy'];
export function setMolePace(state,pace){
 if(state.phase!=='ready'||!Object.hasOwn(molePaces,pace))return false;
 state.pace=pace;return true;
}
export function setMoleSetup(state,key,value){
 if(state.phase!=='ready'||!((key==='duration'&&(value===45||value===null))||(key==='limited'&&typeof value==='boolean'))||state.setup[key]===value)return false;
 state.setup[key]=value;return true;
}
const overdue=(state,now)=>state.deadline!==null&&now>=state.deadline;
export function openMolePractice(state){
 if(state.phase!=='ready'||state.intro)return false;
 state.intro={phase:'practice',left:3};
 return true;
}
export function hitMolePractice(state){
 if(state.phase!=='ready'||state.intro?.phase!=='practice')return false;
 state.intro.phase='countdown';
 return true;
}
export function tickMoleCountdown(state,hidden=false){
 if(hidden||state.intro?.phase!=='countdown')return false;
 if(--state.intro.left===0)state.intro.phase='finished';
 return true;
}
export function startMole(state,rows,duration,now=Date.now(),random=Math.random,limited=false){
 if(state.phase!=='ready'||(state.intro&&state.intro.phase!=='finished'))return false;
 state.intro=null;state.introClock=null;
 state.phase='play';state.duration=duration||null;state.deadline=duration?now+duration*1000:null;
 state.lives=limited?3:null;
 if(state.pool)startPool(state,molePaces[state.pace],now,random);
 else{nextMole(state,rows[0],random);state.nextAt=now+stay(state);}
 return true;
}
export function pauseMole(state,now=Date.now()){
 if(state.phase!=='play')return false;
 if(overdue(state,now)){state.phase='time';state.impact=null}
 else{state.pausedAt=now;state.phase='paused'}
 stopMole(state);return true;
}
export function resumeMole(state,now=Date.now()){
 if(state.phase!=='paused')return false;
 const delta=Math.max(0,now-state.pausedAt);
 if(state.deadline!==null)state.deadline+=delta;
 state.nextAt+=delta;
 if(state.impact){state.impact.until+=delta;state.impact.at+=delta;}
 if(state.round)resumePool(state.round,delta);
 state.pausedAt=null;state.phase='play';
 return true;
}
export function stepMole(state,rows,now=Date.now(),random=Math.random){
 if(state.phase==='paused')return false;
 if(state.round)return state.phase==='play'&&stepPool(state,molePaces[state.pace],now,random);
 if(state.phase==='play'&&overdue(state,now)){state.phase='time';state.impact=null;return true;}
 if(state.impact&&now<state.impact.until)return false;
 if(state.impact){
   if(state.impact.penalty)state.feedback='';
   state.impact=null;
   return true;
 }
 if(state.phase!=='play')return false;
 if(overdue(state,now)){state.phase='time';return true}
 if(now<state.nextAt)return false;
 if(state.current?.correct)noteMoleStreak(state,false);
 if(state.lives!==null&&state.current?.correct){state.missed++;state.feedback='Doğru köstebek kaçtı.';loseLives(state,1);if(state.phase==='lost')return true;}
 nextMole(state,rows[state.index],random);state.nextAt=now+stay(state);
 return true;
}
export function hitMole(state,rows,random=Math.random){
 if(state.phase!=='play'||!state.current)return null;
 const correct=state.current.correct;
 if(correct){
   state.score++;state.index++;state.feedback='Doğru! +1 puan';
   state.current=null;state.queue=[];
   if(state.index===rows.length){
     if(state.deadline===null)state.phase='done';
     else state.index=0;
   }
 }else{state.wrong++;state.feedback='Yanlış! Puan yok.'}
 if(state.phase==='play')nextMole(state,rows[state.index],random);
 return correct;
}
export function strikeMole(state,rows,expected,now=Date.now(),random=Math.random){
 if(state.impact||!expected||expected!==state.current||state.phase!=='play')return false;
 if(overdue(state,now)){state.phase='time';return true}
 if(now>=state.nextAt)return false; // A target that has ducked below the ground cannot score.
 const hole=state.hole,oldIndex=state.index;
 const lifeMode=state.lives!==null;
 const bonus=lifeMode&&expected.correct&&state.nextAt-now>=stay(state)*.54;
 const correct=hitMole(state,rows,random);
 const milestone=noteMoleStreak(state,correct);
 const penalty=!correct&&!lifeMode;
 if(bonus){state.score++;state.feedback='Hız bonusu! +2 puan';}
 if(penalty)state.feedback='Yanlış!';
 else if(!correct){state.feedback='Yanlış! 1 can gitti.';loseLives(state,1);if(state.phase==='lost')return true;}
 state.impact={hole,correct,oldIndex,text:expected.text,points:bonus?2:1,penalty,milestone,at:now,until:now+(penalty?MOLE_WRONG_WAIT:hitPause)};
 state.nextAt=state.impact.until+stay(state);
 return true;
}
const moleDisplayPhase=state=>state.phase==='ready'&&state.intro?'intro':state.phase==='paused'?'paused':state.impact?'play':state.phase;
const setText=(node,text)=>{if(node&&node.textContent!==text)node.textContent=text;};
export function renderMole(g,st,box,{el,button,redraw,restart,chooseTheme,retryMissed,returnToRound,requestPlay=begin=>begin()}){
 const total=st.pool?.correct??g.rows.length,doc=box.ownerDocument;
 const [world,symbol]=worlds[g.theme]??worlds.forest;
 const displayPhase=moleDisplayPhase(st);
 st.updatePlay=null;
 box.classList.add('mole-stage');
 // The struck target can disappear on pointerdown; catch touch release on the board.
 box.addEventListener('pointerup',e=>{if(e.pointerType==='touch')audio.unlock();},true);
 box.dataset.world=g.theme;
 box.dataset.phase=displayPhase;
 const milliseconds=()=>Math.max(0,st.deadline-(st.pausedAt??Date.now()));
 const seconds=()=>Math.ceil(milliseconds()/1000);
 const penaltyEnd=()=>st.round?.penaltyUntil||(st.impact?.penalty?st.impact.until:0);
 const penaltyText=()=>`${(Math.max(0,penaltyEnd()-Date.now())/1000).toFixed(1).replace('.',',')} sn`;
 const focus=id=>doc.getElementById(id)?.focus({preventScroll:true});
 const scrollToPlay=()=>{doc.defaultView?.scrollTo(0,0);doc.fullscreenElement?.scrollTo(0,0);};
 const focusTarget=()=>{const target=doc.querySelector('#game .mole-target:is(button)')?.id;focus(target||'mole-status');};
 const refresh=preferred=>{
   const old=preferred??doc.activeElement?.id;
   if(!st.updatePlay?.())redraw();
   if(doc.getElementById('mole-result'))focus('mole-result');
   else if(st.round&&old?.startsWith('mole-target')){if(doc.getElementById(old))focus(old);else focusTarget();}
   else if(!st.round&&(old==='mole-target'||old==='mole-status'))focus(st.impact?'mole-status':'mole-target');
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
   if(!st.impact&&['time','done','lost'].includes(st.phase)&&!st.endCue){
     st.endCue=true;audio.play(st.phase==='lost'?'time':st.phase);
   }
 };
 const arm=()=>{
   if(st.timer!==null)return;
   st.timer=setInterval(()=>{
     if(st.clock)setText(st.clock,`Kalan: ${seconds()} sn`);
     if(st.meter)st.meter.value=milliseconds();
     if(st.penaltyClock)setText(st.penaltyClock,penaltyText());
     if(stepMole(st,g.rows)){beforeRedraw();refresh();}
   },80);
 };
 const start=()=>{
   if(!startMole(st,g.rows,st.setup.duration,Date.now(),Math.random,st.setup.limited))return;
   audio.play('start');arm();redraw();scrollToPlay();if(st.round)focusTarget();else focus('mole-target');
 };
 if(displayPhase==='intro'){
   const intro=el('div',undefined,'mole-intro');
   const heading=el('h3',st.pool?.goal??g.rows[0][0],'mole-intro-goal');
   intro.append(heading);
   if(st.intro.phase==='practice'){
     const practice=button(undefined,()=>{
       if(!hitMolePractice(st))return;
       audio.play('good',g.theme);
       redraw();focus('mole-intro-count');
       st.introTimer=setInterval(()=>{
         if(!tickMoleCountdown(st,doc.hidden))return;
         if(st.intro.phase==='finished'){
           clearInterval(st.introTimer);st.introTimer=null;
           requestPlay(start);
         }else setText(st.introClock,String(st.intro.left));
       },1000);
     },'mole-practice-button');
     practice.id='mole-practice';
     practice.append(portrait(el,'normal',g.theme),el('span','Deneme vuruşu'));
     intro.append(practice);
   }else{
     const count=el('p',st.intro.left?String(st.intro.left):'Hazır','mole-intro-number');
     count.id='mole-intro-count';count.tabIndex=-1;count.setAttribute('role','status');
     st.introClock=count;
     const hit=portrait(el,'bonk',g.theme);hit.classList.add('mole-intro-hit');
     intro.append(hit,count);
   }
   box.append(intro);return;
 }
 if(displayPhase==='ready'){
   warmMoleScene(doc,g.theme);
   const lobby=el('div',undefined,'mole-lobby'),copy=el('div',undefined,'mole-copy');
   copy.append(el('h2',returnToRound?'Tekrar turu':'Köstebek Vurmaca','mole-display'),
     el('p',st.pool?'Hedefe uyan köstebekleri vur.':'Doğru cevabı vur.','mole-lead'));
   const speeds=el('fieldset',undefined,'mole-speed');
   speeds.append(el('legend','Oyun temposu'));
   // Keep the focused button and scroll position by updating the selection in place.
   const selectInPlace=(group,selected)=>{
     for(const item of group.children)item.setAttribute('aria-pressed',String(item===selected));
   };
   const speedButtons=el('div',undefined,'mole-speed-options');
   for(const [key,{label}] of Object.entries(molePaces)){
     const b=button(label,()=>{if(setMolePace(st,key))selectInPlace(speedButtons,b)});
     b.id='mole-pace-'+key;b.setAttribute('aria-pressed',String(st.pace===key));speedButtons.append(b);
   }
   speeds.append(speedButtons);copy.append(speeds);
   const themeGroup=el('fieldset',undefined,'mole-theme-picker');
   const hero=el('div',undefined,'mole-hero'),heroSymbol=el('span',symbol,'mole-world-symbol');
   const heroPortrait=portrait(el,'normal',g.theme);
   hero.setAttribute('aria-hidden','true');
   themeGroup.append(el('legend','Sahne seç'));
   const themeButton=key=>{
     const b=button(undefined,()=>{
       if(!chooseTheme(key))return;
       box.dataset.world=key;
       box.style.setProperty('--bg',themes[key][1]);
       box.style.setProperty('--fg',themes[key][2]);
       setText(heroSymbol,(worlds[key]??worlds.forest)[1]);
       heroPortrait.src=new URL(faceFile('normal',key),import.meta.url).href;
       for(const item of themeGroup.querySelectorAll('.mole-theme-choice'))
         item.setAttribute('aria-pressed',String(item===b));
       warmMoleScene(doc,key);
     },'mole-theme-choice');
     b.id='mole-theme-'+key;b.dataset.theme=key;b.setAttribute('aria-pressed',String(key===g.theme));
     const tile=el('span',undefined,'mole-theme-picture');
     tile.setAttribute('aria-hidden','true');tile.append(portrait(el,'normal',key));b.append(tile);
     b.append(el('span',themes[key][0]));return b;
   };
   const featured=el('div',undefined,'mole-theme-featured'), more=el('div',undefined,'mole-theme-more');
   featured.append(...featuredThemes.map(themeButton));
   more.append(...otherThemes.map(themeButton));
   themeGroup.append(featured,more);copy.append(themeGroup);
   const settings=el('div',undefined,'mole-round-setup');
   const setupGroup=(label,key,options)=>{
     const group=el('fieldset',undefined,'mole-setup-group'), choices=el('div',undefined,'mole-setup-choices');
     group.append(el('legend',label));
     for(const [id,name,value] of options){
       const b=button(name,()=>{if(setMoleSetup(st,key,value))selectInPlace(choices,b)});
       b.id='mole-setup-'+id;b.setAttribute('aria-pressed',String(st.setup[key]===value));choices.append(b);
     }
     group.append(choices);settings.append(group);
   };
   setupGroup('Can','limited',[['unlimited','Sınırsız',false],['three','3 can',true]]);
   setupGroup('Süre','duration',[['45','45 sn',45],['untimed','Süresiz',null]]);
   if(!returnToRound)copy.append(settings);
   const controls=el('div',undefined,'tools mole-controls');
   controls.append(button('Başla',()=>{audio.unlock();requestPlay(()=>{if(openMolePractice(st)){redraw();scrollToPlay();focus('mole-practice')}});},'primary mole-start'),soundControl());
   copy.append(controls);
   hero.append(heroSymbol,heroPortrait,el('span','✦','mole-spark one'),el('span','✦','mole-spark two'));
   lobby.append(copy,hero);box.append(lobby);return;
 }
 if(displayPhase==='paused'){
   const panel=el('div',undefined,'mole-finish mole-paused'), heading=el('h3','Oyun duraklatıldı');
   const meta=st.deadline===null?molePaces[st.pace].label+' tempo':'Kalan süre: '+seconds()+' sn';
   const go=button('Devam et',()=>requestPlay(()=>{if(resumeMole(st)){arm();redraw();scrollToPlay();if(st.round)focusTarget();else focus(st.impact?'mole-status':'mole-target')}}),'primary');go.id='mole-resume';
   panel.append(portrait(el,'normal',g.theme),heading,el('p',meta),go,soundControl());box.append(panel);return;
 }
 if(['done','time','lost'].includes(displayPhase)){
   stopMole(st);
   const points=st.deadline!==null||st.lives!==null;
   const heading=el('h3',st.phase==='lost'?'Canlar bitti':st.phase==='time'?'Süre doldu':points?'Tur bitti':`Sonuç: ${st.score} / ${total}`);
   heading.id='mole-result';heading.tabIndex=-1;
   const end=el('div',undefined,'mole-finish');
   end.append(portrait(el,'normal',g.theme),el('p',symbol+' '+world,'mole-kicker'),heading);
   const review=poolReview(st);
   if(review){
     end.classList.add('mole-summary');
     const stats=el('div',undefined,'mole-result-stats');
     for(const [label,value,kind] of [['Puan',st.score,'score'],['Doğru vuruş',review.right,'right'],
       ['Yanlış vuruş',st.wrong,'wrong'],['Kaçan doğru',st.missed,'missed']]){
       const stat=el('div',undefined,'mole-result-stat');stat.dataset.kind=kind;
       stat.append(el('span',label),el('strong',String(value)));stats.append(stat);
     }
     end.append(stats);
     if(review.wrong.length||review.missed.length){
       const details=el('details',undefined,'mole-result-review');
       details.append(el('summary','Yanlışlara ve kaçanlara bak'));
       const groups=el('div',undefined,'mole-review-groups');
       for(const [title,items,kind] of [['Yanlış vurdukların',review.wrong,'wrong'],['Kaçırdığın doğrular',review.missed,'missed']]){
         if(!items.length)continue;
         const group=el('section',undefined,'mole-review-group');group.dataset.kind=kind;
         const list=el('ul',undefined,'mole-review-items');
         for(const [text,count] of items){
           const item=el('li');item.append(el('span',visualMoleName(text)));
           if(count>1)item.append(el('span','×'+count,'mole-review-count'));
           list.append(item);
         }
         group.append(el('h4',title),list);groups.append(group);
       }
       details.append(groups);end.append(details);
     }
   }else{
     end.append(el('p',`${points?'Puan: '+st.score:'Doğru: '+st.score+' / '+total} · Yanlış dokunuş: ${st.wrong}${st.lives!==null?' · Kaçan doğru: '+st.missed:''}`));
   }
   const controls=el('div',undefined,'tools mole-result-controls');
   const retryRows=retryMissed?missedMoleRows(st):null;
   if(retryRows)controls.append(button('Kaçanları tekrar et',()=>retryMissed(retryRows),'primary'));
   if(returnToRound)controls.append(button('Asıl tura dön',returnToRound,'primary'));
   controls.append(button('Yeniden oyna',()=>restart({setup:st.setup,pace:st.pace}),retryRows||returnToRound?undefined:'primary'),soundControl());
   end.append(controls);
   box.append(end);return;
 }
 const index=()=>st.impact?.oldIndex??st.index;
 const top=el('div',undefined,'mole-game-top');
 top.append(el('p',symbol+' '+world,'mole-kicker'));
 const meta=el('div',undefined,'mole-meta');
 const questionCount=!st.pool?metric(el,'Soru',''):null;
 const score=metric(el,st.pool?'Puan':'Doğru','');
 if(questionCount)meta.append(questionCount);
 meta.append(score);
 st.clock=st.deadline===null?null:el('span',`Kalan: ${seconds()} sn`,'mole-clock');
 const hearts=st.lives===null?null:el('span',undefined,'mole-lives');
 if(hearts){
   hearts.setAttribute('role','img');
   for(let i=0;i<3;i++)hearts.append(el('span'));
   meta.append(hearts);
 }
 if(st.clock){
   st.meter=el('progress',undefined,'mole-time-track');
   st.meter.max=st.duration*1000;st.meter.value=milliseconds();
   st.meter.setAttribute('aria-label','Kalan süre');
   const clock=el('div',undefined,'mole-time');clock.append(st.clock,st.meter);top.append(clock);
 }
 top.append(meta);box.append(top);
 const q=el('div',undefined,'mole-question');
 const goal=el('h3');q.append(el('span',st.pool?'HEDEF':'DOĞRU KÖSTEBEĞİ BUL'),goal);
 box.append(q);
 const fieldWrap=el('div',undefined,'mole-arena');
 fieldWrap.append(el('i',undefined,'mole-deco left'),el('i',undefined,'mole-deco right'));
 const field=el('div',undefined,'mole-field');field.setAttribute('aria-label','Köstebek bahçesi');
 // Budget room for long text before the first target appears, not per wave.
 field.dataset.answerLayout=g.rows.some(row=>row.slice(1).some(
   answer=>answer.length>22&&!visualMoleAnswer(answer)
 ))?'text':'standard';
 const scenery=g.theme==='winter'||g.theme==='space';
 const cells=Array.from({length:holes},()=>el('div',undefined,'mole-hole'));
 const currentVisual=Array(holes);
 field.append(...cells);fieldWrap.append(field);box.append(fieldWrap);
 function paintHole(i){
   const hole=cells[i];
   const hit=st.round?st.round.reactions.get(i):(st.impact?.hole===i?st.impact:null);
   const expected=st.round?st.round.active.get(i):(!st.impact&&i===st.hole?st.current:null);
   const retreat=st.round?.retreats.get(i);
   const visual=hit??retreat??expected??null;
   if(visual===currentVisual[i])return;
   currentVisual[i]=visual;hole.replaceChildren();
   if(visual)hole.removeAttribute('aria-hidden');else hole.setAttribute('aria-hidden','true');
   if(hit){
     const impact=el('span',undefined,'mole-target mole-reaction');
     const age=Math.max(0,Date.now()-hit.at);
     impact.style.setProperty('--hit-age',age+'ms');
     impact.dataset.hit=hit.correct?'good':'bad';if(hit.penalty)impact.dataset.penalty='true';impact.setAttribute('aria-hidden','true');
     impact.append(portrait(el,hit.correct?'bonk':'startled',g.theme),answerLabel(el,hit.text));
     const verdict=el('span',undefined,'mole-hit-verdict');
     verdict.dataset.hit=hit.correct?'good':'bad';
     verdict.setAttribute('aria-hidden','true');
     verdict.style.setProperty('--hit-age',age+'ms');
     verdict.append(el('b',hit.correct?'✓':'×'));
     if(hit.correct)verdict.append(el('span','+'+(hit.points??1)));
     if(scenery){
       if(hit.correct)impact.append(el('span',undefined,g.theme==='winter'?'mole-snow-puff':'mole-lunar-dust'));
     }
     hole.append(impact,verdict);
     if(hit.correct){
       const fx=el('span',undefined,'mole-hit-fx');
       const hammer=el('i',undefined,'mole-hammer');
       fx.setAttribute('aria-hidden','true');
       fx.style.setProperty('--hit-age',age+'ms');
       fx.append(hammer);
       if(hit.milestone){
         fx.classList.add('mole-hit-streak');
         const sparks=el('span',undefined,'mole-streak-sparks');
         for(let n=0;n<3;n++)sparks.append(el('i'));
         fx.append(sparks);
       }
       hole.append(fx);
     }
   }else if(retreat){
     const sinking=el('span',undefined,'mole-target mole-retreat');sinking.setAttribute('aria-hidden','true');
     sinking.append(portrait(el,'normal',g.theme),answerLabel(el,retreat.text));hole.append(sinking);
   }else if(expected){
     const strike=()=>{
       if(st.round){
         const correct=strikePool(st,expected,Date.now());
         if(correct===null)return;
         audio.play(correct?'good':'bad',g.theme);
         beforeRedraw();refresh('mole-target-'+i);return;
       }
       if(!strikeMole(st,g.rows,expected))return;
       if(st.impact)audio.play(st.impact.correct?'good':'bad',g.theme);
       else beforeRedraw();
       refresh('mole-target');
     };
     const b=button(undefined,strike,'mole-target');b.id=st.round?'mole-target-'+i:'mole-target';
     const riser=el('span',undefined,'mole-riser'), pace=molePaces[st.pace];
     const until=st.round?expected.until:st.nextAt;
     const duration=st.round?expected.until-expected.from:stay(st);
     const remaining=Math.max(0,until-Date.now());
     const age=Math.max(0,duration-remaining);
     if(!st.seenMoles.has(expected)){
       st.seenMoles.add(expected);
       if(age<180&&!doc.hidden)audio.emerge();
     }
     riser.style.setProperty('--mole-rise-time',pace.rise+'ms');
     riser.style.setProperty('--mole-duck-time',pace.duck+'ms');
     riser.style.setProperty('--mole-visible-age',age+'ms');
     riser.style.setProperty('--mole-visible-left',remaining+'ms');
     riser.append(portrait(el,'normal',g.theme),answerLabel(el,expected.text));b.append(riser);
     b.addEventListener('pointerdown',e=>{
       if(e.pointerType==='mouse'||!e.isPrimary||e.button!==0)return;
       e.preventDefault();strike();
     });
     hole.append(b);
   }
 }
 const feedback=el('p',undefined,'mole-feedback');
 feedback.id='mole-status';feedback.tabIndex=-1;feedback.setAttribute('role','status');
 const footer=el('div',undefined,'mole-footer');footer.append(feedback);
 let skip=null;
 if(!st.pool&&st.deadline===null&&st.lives===null){
   skip=button('Sonraki köstebek',()=>{
     if(st.impact)return;
     nextMole(st,g.rows[st.index]);st.nextAt=Date.now()+stay(st);
     refresh('mole-target');
   });
   skip.id='mole-skip';footer.append(skip);
 }
 const pause=button('Duraklat',()=>{if(pauseMole(st)){beforeRedraw();refresh('mole-resume')}},'mole-pause');pause.id='mole-pause';
 footer.append(pause,soundControl());
 box.append(footer);
 // Keep unchanged targets and their pointer listeners in place while the board runs.
 st.updatePlay=()=>{
   if(!box.isConnected||moleDisplayPhase(st)!=='play')return false;
   const visibleIndex=index();
   setText(questionCount?.lastChild,`${visibleIndex+1} / ${total}`);
   setText(score.lastChild,String(st.score));
   setText(goal,st.pool?.goal??g.rows[visibleIndex][0]);
   if(hearts){
     const label=st.lives+' can kaldı';
     if(hearts.getAttribute('aria-label')!==label)hearts.setAttribute('aria-label',label);
     [...hearts.children].forEach((heart,i)=>setText(heart,i<st.lives?'♥':'♡'));
   }
   const wrong=/^(Yanlış|Doğru köstebek kaçtı)/.test(st.feedback);
   feedback.classList.toggle('is-wrong',wrong);
   feedback.classList.toggle('is-correct',!!st.feedback&&!wrong);
   setText(feedback,st.feedback);
   for(let i=0;i<holes;i++)paintHole(i);
   if(penaltyEnd()){
     if(!st.penaltyClock){
       st.penaltyClock=el('span',penaltyText(),'mole-penalty-clock');
       st.penaltyClock.setAttribute('aria-hidden','true');
     }
     const penaltyHole=scenery?(st.round?.penaltyHole??(st.impact?.penalty?st.impact.hole:null)):null;
     st.penaltyClock.classList.toggle('mole-penalty-local',penaltyHole!==null);
     const parent=penaltyHole===null?footer:cells[penaltyHole];
     if(st.penaltyClock.parentElement!==parent){
       if(parent===footer)footer.insertBefore(st.penaltyClock,feedback.nextSibling);
       else parent.append(st.penaltyClock);
     }
     setText(st.penaltyClock,penaltyText());
   }else{
     st.penaltyClock?.remove();st.penaltyClock=null;
   }
   if(skip)skip.disabled=!!st.impact;
   return true;
 };
 st.updatePlay();
}
