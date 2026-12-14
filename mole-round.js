import {shuffle} from './model.js?v=sahne1';

const normalize=text=>text.normalize('NFC').trim().replace(/\s+/gu,' ').toLocaleLowerCase('tr');
const holes=9,limit=3,spawnGap=390,reactionTime=440;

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
function refill(state,pace,now,random){
 const queue=shuffle(state.pool.entries,random);
 // An opening with one answer and one decoy presents a real choice immediately.
 const good=queue.splice(queue.findIndex(item=>item.correct),1)[0];
 const bad=queue.splice(queue.findIndex(item=>!item.correct),1)[0];
 const round=state.round;
 round.queue=[...shuffle([good,bad],random),...queue];
 spawn(round,pace,now,random);spawn(round,pace,now,random);
 round.nextSpawn=now+spawnGap;
}
export function startPool(state,pace,now,random=Math.random){
 state.round={queue:[],active:new Map(),reactions:new Map(),nextSpawn:now};
 state.missed=0;
 refill(state,pace,now,random);
}
function spawn(round,pace,now,random){
 const open=Array.from({length:holes},(_,i)=>i).filter(i=>!round.active.has(i)&&!round.reactions.has(i));
 const hole=open[Math.floor(random()*open.length)], item=round.queue.shift();
 if(!item)return;
 round.active.set(hole,{...item,hole,from:now,until:now+pace[item.correct?'correct':'decoy']});
}
export function stepPool(state,pace,now,random=Math.random){
 const round=state.round;
 if(state.deadline!==null&&now>=state.deadline){state.phase='time';return true;}
 let changed=false,missed=0;
 for(const [hole,target] of round.active)
   if(now>=target.until){round.active.delete(hole);if(target.correct)missed++;changed=true;}
 if(missed){state.missed+=missed;state.feedback='Doğru köstebek kaçtı.';}
 for(const [hole,hit] of round.reactions)
   if(now>=hit.until){round.reactions.delete(hole);changed=true;}
 if(!round.queue.length&&!round.active.size&&!round.reactions.size){
   if(state.deadline===null)state.phase='done';
   else refill(state,pace,now,random);
   return true;
 }
 if(round.queue.length&&round.active.size<limit&&now>=round.nextSpawn){
   spawn(round,pace,now,random);round.nextSpawn=now+spawnGap;changed=true;
 }
 return changed;
}
export function strikePool(state,target,now){
 if(state.phase!=='play'||!target||state.round.active.get(target.hole)!==target||now>=target.until||
    (state.deadline!==null&&now>=state.deadline))return null;
 state.round.active.delete(target.hole);
 state.round.reactions.set(target.hole,{...target,until:now+reactionTime});
 if(target.correct){state.score++;state.feedback='Doğru! +1 puan';}
 else{state.wrong++;state.feedback='Yanlış! Puan yok.';}
 return target.correct;
}
export function resumePool(round,delta){
 round.nextSpawn+=delta;
 for(const target of round.active.values()){target.from+=delta;target.until+=delta;}
 for(const hit of round.reactions.values())hit.until+=delta;
}
