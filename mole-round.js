import {shuffle} from './model.js?v=sahne1';

const normalize=text=>text.normalize('NFC').trim().replace(/\s+/gu,' ').toLocaleLowerCase('tr');
export const MOLE_HOLES=10;
export const MOLE_WRONG_WAIT=4000;
const retreatTime=300;
const reactionTime=440;
const cadence=(pace,roll)=>Math.round(pace.decoy*(.43+roll*.19));

// Old question sets may contain several unrelated goals or contradictory answers.
// Keep them playable as authored instead of guessing a new classification.
export function buildMolePool(rows){
 const goal=rows[0]?.[0];
 if(!goal)return null;
 const key=normalize(goal),names=new Map();
 for(const [instruction,...options] of rows){
   if(normalize(instruction)!==key)return null;
   for(let i=0;i<options.length;i++){
     const text=options[i],id=normalize(text),correct=i===0,previous=names.get(id);
     if(previous&&previous.correct!==correct)return null;
     if(!previous)names.set(id,{text,correct});
   }
 }
 const entries=[...names.values()],correct=entries.filter(item=>item.correct).length;
 return correct>0&&correct<entries.length?{goal,entries,correct}:null;
}
function refill(state,random){
 state.round.queue=shuffle(state.pool.entries,random);
}
function startWave(round,random){
 round.waveLeft=Math.min(round.queue.length,random()<.55?2:3);
}
function record(round,kind,target){
 const bucket=round.review[kind];
 bucket.set(target.text,(bucket.get(target.text)??0)+1);
}
export function poolReview(state){
 const review=state.round?.review;
 if(!review)return null;
 const list=kind=>[...review[kind]].sort(([a,ap],[b,bp])=>bp-ap||a.localeCompare(b,'tr'));
 return {right:[...review.right.values()].reduce((sum,n)=>sum+n,0),wrong:list('wrong'),missed:list('missed')};
}
export function missedMoleRows(state){
 const review=poolReview(state);
 if(!review?.missed.length||!state.pool)return null;
 const missed=new Set(review.missed.map(([name])=>name));
 const correct=state.pool.entries.filter(e=>e.correct&&missed.has(e.text)).map(e=>e.text);
 if(!correct.length)return null;
 const wrong=new Set(state.pool.entries.filter(e=>!e.correct).map(e=>e.text));
 const distractors=[...new Set([...review.wrong.map(([name])=>name).filter(name=>wrong.has(name)),...wrong])]
   .slice(0,Math.max(4,correct.length));
 if(!distractors.length)return null;
 // The existing row schema keeps art tokens and mixed lists intact.
 return Array.from({length:Math.max(correct.length,distractors.length)},(_,i)=>
   [state.pool.goal,correct[i%correct.length],distractors[i%distractors.length]]);
}
export function startPool(state,pace,now,random=Math.random){
 const round={queue:[],active:new Map(),reactions:new Map(),retreats:new Map(),review:{right:new Map(),wrong:new Map(),missed:new Map()},penaltyUntil:0,penaltyHole:null,waveLeft:0,lastHole:-1,nextSpawn:now};
 state.round=round;state.missed=0;
 refill(state,random);startWave(round,random);spawn(round,pace,now,random);
}
function spawn(round,pace,now,random){
 const open=Array.from({length:MOLE_HOLES},(_,i)=>i).filter(i=>i!==round.lastHole&&!round.active.has(i)&&!round.reactions.has(i));
 const hole=open[Math.floor(random()*open.length)],item=round.queue.shift();
 round.lastHole=hole;
 round.active.set(hole,{...item,hole,from:now,until:now+pace[item.correct?'correct':'decoy']});
 round.waveLeft--;
 round.nextSpawn=round.waveLeft>0?now+cadence(pace,random()):Infinity;
}
// Streaks are feedback only: every third correct hit, reset by a mistake.
export function noteMoleStreak(state,correct){
 state.streak=correct?(state.streak??0)+1:0;
 return state.streak>0&&state.streak%3===0;
}
export function loseLives(state,count){
 if(state.lives===null)return;
 state.lives=Math.max(0,state.lives-count);
 if(!state.lives)state.phase='lost';
}
export function stepPool(state,pace,now,random=Math.random){
 const round=state.round;
 if(state.deadline!==null&&now>=state.deadline){state.phase='time';return true;}
 let changed=false,missed=0;
 for(const [hole,target] of round.retreats)
   if(now>=target.until){round.retreats.delete(hole);changed=true;}
 if(round.penaltyUntil){
   if(now<round.penaltyUntil){
     for(const [hole,hit] of round.reactions)
       if(now>=hit.until){round.reactions.delete(hole);changed=true;}
     return changed;
   }
   round.penaltyUntil=0;round.penaltyHole=null;round.nextSpawn=now;state.feedback='';changed=true;
 }
 for(const [hole,target] of round.active)
   if(now>=target.until){round.active.delete(hole);if(target.correct){missed++;record(round,'missed',target);}changed=true;}
 if(missed){noteMoleStreak(state,false);state.missed+=missed;state.feedback='Doğru köstebek kaçtı.';loseLives(state,missed);if(state.phase==='lost')return true;}
 for(const [hole,hit] of round.reactions)
   if(now>=hit.until){round.reactions.delete(hole);changed=true;}
 if(!round.waveLeft&&!round.active.size&&!round.reactions.size){
   if(!round.queue.length){
     if(state.deadline===null){state.phase='done';return true;}
     refill(state,random);
   }
   if(round.nextSpawn===Infinity)round.nextSpawn=now+Math.max(250,Math.round(pace.decoy*.26));
   if(now>=round.nextSpawn)startWave(round,random);
 }
 if(round.waveLeft&&now>=round.nextSpawn){spawn(round,pace,now,random);changed=true;}
 return changed;
}
export function strikePool(state,target,now){
 if(state.phase!=='play'||!target||state.round.active.get(target.hole)!==target||now>=target.until||
    (state.deadline!==null&&now>=state.deadline))return null;
 state.round.active.delete(target.hole);
 const bonus=state.lives!==null&&target.correct&&now-target.from<=(target.until-target.from)*.46;
 const points=target.correct?(bonus?2:1):0;
 const round=state.round;
 const penalty=!target.correct&&state.lives===null;
 const milestone=noteMoleStreak(state,target.correct);
 round.reactions.set(target.hole,{...target,points,penalty,milestone,at:now,until:now+(penalty?MOLE_WRONG_WAIT-530:reactionTime)});
 record(round,target.correct?'right':'wrong',target);
 if(target.correct){state.score+=points;state.feedback=bonus?'Hız bonusu! +2 puan':'Doğru! +1 puan';}
 else if(penalty){
   state.wrong++;state.feedback='Yanlış!';
   round.penaltyUntil=now+MOLE_WRONG_WAIT;round.penaltyHole=target.hole;round.waveLeft=0;
   // Targets interrupted by someone else's wrong hit are not misses or consumed entries.
   const interrupted=[];
   for(const [hole,other] of round.active){
     if(now>=other.until){if(other.correct){state.missed++;record(round,'missed',other);}continue;}
     round.retreats.set(hole,{...other,until:now+retreatTime});
     interrupted.push({text:other.text,correct:other.correct});
   }
   round.active.clear();round.queue.unshift(...interrupted);
 }
 else{state.wrong++;state.feedback='Yanlış! 1 can gitti.';loseLives(state,1);}
 return target.correct;
}
export function resumePool(round,delta){
 round.nextSpawn+=delta;
 if(round.penaltyUntil)round.penaltyUntil+=delta;
 for(const target of round.retreats.values())target.until+=delta;
 for(const target of round.active.values()){target.from+=delta;target.until+=delta;}
 for(const hit of round.reactions.values()){hit.until+=delta;hit.at+=delta;}
}
