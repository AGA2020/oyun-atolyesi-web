const pref='oyun-atolyesi-mole-muted';
const outputLevel=.88;
export const cues={
 start:[['sine',390,580,0,.095,.13]],
 // Three little upward chirps. Variation does not depend on the answer.
 rise1:[['triangle',330,575,0,.065,.14],['sine',690,520,.041,.068,.045]],
 rise2:[['triangle',390,640,0,.07,.13],['sine',740,620,.038,.071,.045]],
 rise3:[['triangle',320,520,0,.072,.14],['sine',590,730,.034,.06,.045]],
 good:[['triangle',510,365,0,.08,.22],['sine',660,660,.045,.11,.13],['sine',880,880,.12,.13,.12]],
 bad:[['triangle',280,125,0,.17,.18],['sine',145,106,.035,.14,.09]],
 done:[['sine',523,523,0,.13,.12],['sine',659,659,.095,.14,.12],['sine',784,784,.19,.20,.14]],
 time:[['triangle',392,300,0,.14,.11],['sine',294,247,.11,.19,.10]]
};
// Original, short feedback palettes. The transient and filtered dust are
// synthesized locally; no recording, assets or network calls are needed.
const impactPalettes={
 winter:{
   good:{tones:[['triangle',208,96,0,.105,.28],['sine',698,680,.028,.13,.105],['sine',1046,1010,.07,.16,.08]],dust:[1060,.018,.16,.14]},
   bad:{tones:[['triangle',184,101,0,.14,.19],['sine',231,167,.071,.13,.095]],dust:[490,.02,.14,.085]}
 },
 space:{
   good:{tones:[['triangle',165,74,0,.12,.24],['sine',440,500,.015,.14,.13],['sine',665,1060,.062,.125,.09]],dust:[1430,.014,.17,.095]},
   bad:{tones:[['triangle',230,156,0,.11,.17],['triangle',160,106,.084,.15,.13]],dust:[660,.012,.105,.065]}
 }
};
export function moleCue(id,world){
 if(!Object.hasOwn(cues,id))return null;
 return (Object.hasOwn(impactPalettes,world)?impactPalettes[world][id]:null)??{tones:cues[id]};
}
export function createMoleAudio({now=()=>globalThis.performance.now(),Audio=globalThis.AudioContext??globalThis.webkitAudioContext,storage={getItem:k=>globalThis.localStorage?.getItem(k),setItem:(k,v)=>globalThis.localStorage?.setItem(k,v)}}={}){
 let context, bus, grit, muted=false, sequence=0, lastRise=-Infinity, riseVariant=0;
 try{muted=storage.getItem(pref)==='1'}catch{}
 function unlock(){
   if(muted||!Audio)return false;
   try{
     if(!context||context.state==='closed'){
       const next=new Audio(), master=next.createGain();
       master.gain.value=outputLevel;master.connect(next.destination);
       context=next;bus=master;grit=null;
     }
     // Call resume in the original button/touch activation, not the countdown timer.
     if(context.state!=='running'){
       return Promise.resolve(context.resume()).then(()=>context.state==='running',()=>false);
     }
     return true;
   }catch{return false}
 }
 function envelope(amp,at,length,level){
   amp.gain.setValueAtTime(.001,at);amp.gain.exponentialRampToValueAtTime(level,at+.012);
   amp.gain.exponentialRampToValueAtTime(.001,at+length);
 }
 function playDust([frequency,offset,length,level],now){
   if(!context.createBuffer||!context.createBiquadFilter)return;
   if(!grit){
     const sampleRate=context.sampleRate;
     grit=context.createBuffer(1,Math.ceil(sampleRate*.19),sampleRate);
     const pcm=grit.getChannelData(0);let seed=17741;
     for(let i=0;i<pcm.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;pcm[i]=(seed/4294967296)*2-1;}
   }
   const src=context.createBufferSource(), filter=context.createBiquadFilter(), amp=context.createGain(), at=now+offset;
   src.buffer=grit;filter.type='bandpass';filter.frequency.value=frequency;filter.Q.value=.8;
   src.connect(filter);filter.connect(amp);amp.connect(bus);envelope(amp,at,length,level);
   src.start(at);src.stop(at+length);
 }
 function play(id,world){
   const cue=moleCue(id,world);
   if(!cue||muted)return false;
   const ticket=++sequence, ready=unlock();
   if(ready===true)return emit(cue);
   if(!ready)return false;
   ready.then(ok=>{if(ok&&!muted&&ticket===sequence)emit(cue)});
   return true;
 }
 function emit(cue){
   try{
     const now=context.currentTime+.007;
     for(const [wave,from,to,offset,length,level] of cue.tones){
       const src=context.createOscillator(), amp=context.createGain(), at=now+offset;
       src.type=wave;src.frequency.setValueAtTime(from,at);src.frequency.exponentialRampToValueAtTime(to,at+length);
       envelope(amp,at,length,level);
       src.connect(amp);amp.connect(bus);src.start(at);src.stop(at+length+.005);
     }
     if(cue.dust)playDust(cue.dust,now);
     return true;
   }catch{return false}
 }
 function emerge(){
   if(muted||!Audio)return false;
   const at=now();
   if(at-lastRise<260)return false;
   lastRise=at;
   const cue='rise'+(1+riseVariant);
   riseVariant=(riseVariant+1)%3;
   return play(cue);
 }
 function toggle(){
   muted=!muted;++sequence;
   if(bus)bus.gain.value=muted?0:outputLevel;
   try{storage.setItem(pref,muted?'1':'0')}catch{}
   if(!muted)play('start');
   return !muted;
 }
 return {play,unlock,emerge,toggle,enabled:()=>!muted,available:!!Audio};
}
