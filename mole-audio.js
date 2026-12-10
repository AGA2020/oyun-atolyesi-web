const pref='oyun-atolyesi-mole-muted';
export const cues={
 start:[['sine',390,580,0,.095,.13]],
 good:[['triangle',510,365,0,.08,.22],['sine',660,660,.045,.11,.13],['sine',880,880,.12,.13,.12]],
 bad:[['triangle',280,125,0,.17,.18],['sine',145,106,.035,.14,.09]],
 done:[['sine',523,523,0,.13,.12],['sine',659,659,.095,.14,.12],['sine',784,784,.19,.20,.14]],
 time:[['triangle',392,300,0,.14,.11],['sine',294,247,.11,.19,.10]]
};
export function createMoleAudio({Audio=globalThis.AudioContext??globalThis.webkitAudioContext,storage={getItem:k=>globalThis.localStorage?.getItem(k),setItem:(k,v)=>globalThis.localStorage?.setItem(k,v)}}={}){
 let context, bus, muted=false;
 try{muted=storage.getItem(pref)==='1'}catch{}
 function prime(){
   if(muted||!Audio)return false;
   try{
     if(!context){
       context=new Audio();bus=context.createGain();bus.gain.value=.55;bus.connect(context.destination);
     }
     if(context.state==='suspended'||context.state==='interrupted')context.resume()?.catch(()=>{});
     return true;
   }catch{return false}
 }
 function play(id){
   if(!Object.hasOwn(cues,id)||!prime())return false;
   try{
     const now=context.currentTime+.007;
     for(const [wave,from,to,offset,length,level] of cues[id]){
       const src=context.createOscillator(), amp=context.createGain(), at=now+offset;
       src.type=wave;src.frequency.setValueAtTime(from,at);src.frequency.exponentialRampToValueAtTime(to,at+length);
       amp.gain.setValueAtTime(.001,at);amp.gain.exponentialRampToValueAtTime(level,at+.012);
       amp.gain.exponentialRampToValueAtTime(.001,at+length);
       src.connect(amp);amp.connect(bus);src.start(at);src.stop(at+length+.005);
     }
     return true;
   }catch{return false}
 }
 function toggle(){
   muted=!muted;
   if(bus)bus.gain.value=muted?0:.55;
   try{storage.setItem(pref,muted?'1':'0')}catch{}
   if(!muted)play('start');
   return !muted;
 }
 return {play,toggle,enabled:()=>!muted,available:!!Audio};
}
