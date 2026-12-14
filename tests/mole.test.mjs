import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createMole,molePaces,pauseMole,resumeMole,setMoleSetup,startMole,stepMole,strikeMole,warmMoleScene} from '../mole.js';
import {buildMolePool,MOLE_HOLES,MOLE_WRONG_WAIT,strikePool,poolReview} from '../mole-round.js';
import {initialMoleView,needsLandscape,enterMoleLandscape,leaveMoleFullscreen,runPendingMolePlay} from '../mole-display.js';

const random=()=>.4;
const rows=[['Meyveleri vur!','Elma','Havuç'],['Meyveleri vur!','Armut','Biber']];
function make(duration=45,limited=false){
 const state=createMole(rows);
 assert.ok(startMole(state,rows,duration,0,random,limited));
 return state;
}
function fillWave(state){
 let now=0;
 while(state.round.waveLeft){now=state.round.nextSpawn;stepMole(state,rows,now,random);}
 return now;
}
function findWrongWindow(state){
 for(let time=0;time<10000;time+=10){
   stepMole(state,rows,time,random);
   if(state.round.active.size>1&&[...state.round.active.values()].some(t=>!t.correct))return time;
 }
 throw Error('Testte yanlış hedef ve komşusu aynı anda görünmedi.');
}

test('tek hedef, iki liste; bağımsız eski sorular karıştırılmaz',()=>{
 const pool=buildMolePool(rows);
 assert.equal(pool.goal,'Meyveleri vur!');
 assert.equal(pool.correct,2);
 assert.equal(pool.entries.length,4);
 assert.equal(buildMolePool([rows[0],['Farklı soru','Soğan','Kivi']]),null);
 assert.equal(buildMolePool([rows[0],['Meyveleri vur!','Havuç','Armut']]),null);
});

test('lobi ayarları turu başlatmaz ve tekrar oynarken korunur',()=>{
 for(const duration of [45,null])for(const limited of [true,false]){
   const state=createMole(rows);setMoleSetup(state,'duration',duration);setMoleSetup(state,'limited',limited);
   assert.equal(state.phase,'ready');assert.equal(state.round,null);assert.equal(state.deadline,null);
   const next=createMole(rows,{setup:state.setup,pace:'calm'});
   assert.deepEqual(next.setup,{duration,limited});assert.equal(next.pace,'calm');
   assert.ok(startMole(next,rows,next.setup.duration,0,random,next.setup.limited));
   assert.equal(next.deadline,duration===null?null:45000);
   assert.equal(next.lives,limited?3:null);
 }
});

test('ilk ve yeniden dolan dalga aralıklı, delikler ayrı',()=>{
 assert.equal(MOLE_HOLES,10);
 const state=make(),starts=new Map();let greatest=0;
 for(let t=0;t<15000;t+=10){
   stepMole(state,rows,t,random);
   greatest=Math.max(greatest,state.round.active.size);
   for(const target of state.round.active.values())starts.set(target.text+':'+target.from,target.from);
   if(starts.size>=6)break;
 }
 const ts=[...starts.values()],cadence=Math.round(molePaces.normal.decoy*(.43+.4*.19));
 assert.equal(ts.length,6);
 assert.ok(greatest>=2&&greatest<=3);
 for(const index of [0,4])assert.ok(ts[index+1]-ts[index]>=cadence&&ts[index+1]-ts[index]<cadence+10);
 assert.equal(state.phase,'play');
});

test('doğru vuruş komşuyu söndürmez ve ikinci kez puan vermez',()=>{
 const state=make(),time=fillWave(state);
 const active=[...state.round.active.values()];
 const target=active.find(m=>m.correct);
 assert.ok(target);
 assert.equal(strikePool(state,target,time+15),true);
 assert.equal(state.score,1);
 assert.equal(strikePool(state,target,time+16),null);
 assert.equal(state.round.active.size,active.length-1);
});

test('yanlış vuruş 4 saniye, komşu geri gelir ve sayaç akmaya devam eder',()=>{
 assert.equal(MOLE_WRONG_WAIT,4000);
 const state=make(),time=findWrongWindow(state);
 const entries=[...state.round.active.values()],wrong=entries.find(m=>!m.correct),other=entries.find(m=>m!==wrong);
 assert.ok(wrong&&other);
 state.score=7;
 assert.equal(strikePool(state,wrong,time+16),false);
 assert.equal(state.score,7);assert.equal(state.deadline,45000);assert.equal(state.lives,null);
 assert.equal(state.round.active.size,0);assert.equal(state.round.penaltyHole,wrong.hole);
 assert.equal(state.round.queue[0].text,other.text);
 const end=time+16+MOLE_WRONG_WAIT;
 stepMole(state,rows,end-1,random);assert.equal(state.round.active.size,0);
 stepMole(state,rows,end,random);assert.equal(state.round.active.size,1);
 assert.equal(state.round.penaltyHole,null);
});

test('45 saniyelik tur havuz bitince değil, süre dolunca biter',()=>{
 const state=make();
 for(let t=100;t<45000;t+=90)stepMole(state,rows,t,random);
 stepMole(state,rows,44999,random);assert.equal(state.phase,'play');
 stepMole(state,rows,45000,random);assert.equal(state.phase,'time');
 const noClock=make(null);
 for(let t=0;t<=45000&&noClock.phase==='play';t+=120)stepMole(noClock,rows,t,random);
 assert.equal(noClock.phase,'done');
});

test('duraklatma hem hedef hem sayaç zamanını korur',()=>{
 const state=make(); const target=[...state.round.active.values()][0], original=target.until;
 assert.ok(pauseMole(state,150));
 assert.equal(strikePool(state,target,160),null);
 assert.ok(resumeMole(state,1150));
 assert.equal(state.deadline,46000);assert.equal(target.until,original+1000);
});

test('3 canda yanlış vuruş gecikme yerine can götürür',()=>{
 const state=make(45,true),time=findWrongWindow(state),wrong=[...state.round.active.values()].find(t=>!t.correct);
 assert.ok(wrong);const before=state.lives;
 assert.equal(strikePool(state,wrong,time+11),false);
 assert.equal(state.lives,before-1);assert.equal(state.round.penaltyUntil,0);
});

test('tahta yalnızca küçük ve dikey ekranda bekler; telefon görünümü beklemez',()=>{
 assert.equal(initialMoleView(390),'phone');assert.equal(initialMoleView(1280),'board');
 assert.ok(needsLandscape('board',390,780));
 for(const [view,w,h] of [['phone',390,780],['board',780,390],['board',1280,900]])
   assert.ok(!needsLandscape(view,w,h));
});

test('yatay kilit desteklenmezse oturum başlatma engeli hâlâ çalışır',async()=>{
 const session={},doc={fullscreenElement:null,async exitFullscreen(){this.fullscreenElement=null;}};
 let locked=null;
 const root={async requestFullscreen(){doc.fullscreenElement=this;}};
 const orientation={async lock(value){locked=value;},unlock(){locked=null;}};
 await enterMoleLandscape(session,root,()=>true,doc,orientation);
 assert.equal(locked,'landscape');assert.equal(session.ownsFullscreen,true);
 leaveMoleFullscreen(session,root,doc,orientation);assert.equal(locked,null);assert.equal(doc.fullscreenElement,null);
 await enterMoleLandscape(session,{async requestFullscreen(){throw new Error('unsupported');}},()=>true,doc,orientation);
 assert.ok(!session.fullscreenRequest);
 assert.ok(needsLandscape('board',390,780));
});

test('tur dökümü yanlış, gerçekten kaçan ve doğru vuruşu ayrı sayar',()=>{
 const state=make(),time=findWrongWindow(state);
 const entries=[...state.round.active.values()],wrong=entries.find(t=>!t.correct);
 assert.equal(strikePool(state,wrong,time+10),false);
 const immediate=poolReview(state);
 assert.deepEqual(immediate.wrong,[[wrong.text,1]]);
 assert.equal(immediate.right,0);
 assert.equal(immediate.missed.reduce((sum,[,n])=>sum+n,0),state.missed);
 const end=time+10+MOLE_WRONG_WAIT;
 for(let t=end;t<end+9000;t+=100){
   stepMole(state,rows,t,random);
   const correct=[...state.round.active.values()].find(target=>target.correct);
   if(correct){assert.equal(strikePool(state,correct,t+1),true);break;}
 }
 const report=poolReview(state);
 assert.equal(report.right,1);assert.equal(state.score,1);
 assert.deepEqual(report.wrong,[[wrong.text,1]]);
 assert.equal(report.missed.reduce((sum,[,n])=>sum+n,0),state.missed);
 assert.equal(poolReview(createMole([['A','Elma','Turp'],['B','Armut','Soğan']])),null);
});

test('liste editörü dengesiz grupları aynı havuza eksiksiz geri okur',async()=>{
 const {moleRowsFromLists,readMoleLists}=await import('../mole-editor.js');
 for(const data of [{goal:'Meyveleri vur!',correct:'Elma\nArmut\nKiraz',incorrect:'Havuç'},
   {goal:'Meyveleri vur!',correct:'Elma',incorrect:'Havuç\nPatates\nSoğan\nMarul\nBiber\nTurp'}]){
   assert.deepEqual(readMoleLists(moleRowsFromLists(data)),data);
 }
 assert.throws(()=>moleRowsFromLists({goal:'Meyve',correct:'Elma',incorrect:'elma'}),/hem doğru hem yanlış/);
 assert.equal(readMoleLists([['Eski 1','Elma','Turp'],['Eski 2','Armut','Soğan']]),null);
});

test('Yılbaşı ve Uzay vuruş sinyalleri farklı, ses kapalıyken çalışmaz',async()=>{
 const {createMoleAudio,moleCue}=await import('../mole-audio.js');
 assert.notDeepEqual(moleCue('good','winter'),moleCue('good','space'));
 assert.notDeepEqual(moleCue('good','winter'),moleCue('bad','winter'));
 assert.deepEqual(moleCue('start','winter'),moleCue('start','space'));
 const commands=[];const param=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){}});
 const node=()=>({connect(){},start(){commands.push('start');},stop(){},frequency:param(),gain:param(),Q:param()});
 class Audio {
   currentTime=1; sampleRate=22050; destination={}; state='running';
   createGain(){return node();} createOscillator(){return node();}
   createBiquadFilter(){return node();} createBufferSource(){commands.push('dust');return node();}
   createBuffer(n,frames){const pcm=new Float32Array(frames);return {getChannelData:()=>pcm};}
 }
 const storage={value:'1',getItem(){return this.value;},setItem(k,value){this.value=value;}};
 const audio=createMoleAudio({Audio,storage});
 assert.equal(audio.play('good','winter'),false);assert.deepEqual(commands,[]);
 assert.equal(audio.toggle(),true);assert.equal(storage.value,'0');
 assert.equal(audio.play('good','space'),true);assert.ok(commands.includes('dust'));
 audio.toggle();const n=commands.length;
 assert.equal(audio.play('bad','space'),false);assert.equal(commands.length,n);assert.equal(storage.value,'1');
});

test('yön beklerken Telefon’a geçmek aynı turu yalnızca bir kez başlatır',()=>{
 let n=0;
 const session={moleView:'board',molePending:()=>{assert.equal(session.molePending,null);n++;}};
 const attempt=hidden=>runPendingMolePlay(session,needsLandscape(session.moleView,390,800),hidden);
 assert.equal(attempt(false),false);assert.equal(n,0);
 session.moleView='phone';
 assert.equal(attempt(true),false);assert.equal(n,0);
 assert.equal(attempt(false),true);assert.equal(attempt(false),false);assert.equal(n,1);
 session.moleView='board';session.molePending=()=>n++;
 assert.equal(runPendingMolePlay(session,needsLandscape('board',800,390)),true);
 assert.equal(n,2);
});

test('yalnız seçilen sahnenin oyun görselleri önden alınır ve paylaşılır',()=>{
 const requests=[];
 class Image{
   set src(url){requests.push({src:new URL(url).pathname.split('/').pop(),img:this});}
 }
 const doc={defaultView:{Image}};
 warmMoleScene(doc,'space');warmMoleScene(doc,'space');
 assert.equal(requests.length,6);
 assert.ok(requests.every(({src,img})=>!src.includes('snow')&&img.fetchPriority==='low'));
 requests.forEach(({img},i)=>i===0?img.onerror():img.onload());
 warmMoleScene(doc,'space');
 assert.equal(requests.length,7);
 assert.equal(requests[6].src,requests[0].src);
 warmMoleScene(doc,'winter');
 assert.equal(requests.length,13);
 assert.equal(requests.filter(({src})=>src==='mole-snow-puff.svg').length,1);
 warmMoleScene(doc,'forest');warmMoleScene(doc,'night');
 assert.equal(requests.length,15);
});

test('yapay turlarda farklı tempo ve can ayarları sayaç ve puan kurallarını korur',()=>{
 const formats=[rows,[['4 × 2','8','9'],['Başkent','Ankara','İstanbul']]];
 for(const format of formats)for(const pace of Object.keys(molePaces))
 for(const limited of [false,true])for(let seed=1;seed<=16;seed++){
   let x=seed;
   const rng=()=>((x=(Math.imul(1664525,x)+1013904223)>>>0)/2**32);
   const state=createMole(format,{pace});
   assert.equal(startMole(state,format,45,0,rng,limited),true);
   for(let now=37;now<=45036&&state.phase==='play';now+=37){
     stepMole(state,format,now,rng);
     const round=state.round;
     if(round){
       assert.ok(round.active.size<=3);
       if(round.penaltyUntil>now)assert.equal(round.active.size,0);
       for(const [hole,target] of round.active){
         assert.equal(target.hole,hole);assert.ok(!round.reactions.has(hole));
       }
     }
     if(state.phase==='play'&&rng()<.035){
       if(round){
         const targets=[...round.active.values()],target=targets[Math.floor(rng()*targets.length)];
         if(target)strikePool(state,target,now);
       }else if(state.current)strikeMole(state,format,state.current,now,rng);
     }
     assert.ok(state.score>=0&&state.missed>=0&&state.wrong>=0);
     if(state.phase==='time')assert.ok(now>=45000);
   }
   if(!limited)assert.equal(state.phase,'time');
   else if(state.phase==='lost')assert.equal(state.lives,0);
   else assert.equal(state.phase,'time');
   const review=poolReview(state);
   if(review){
     assert.ok(state.score>=review.right);
     assert.equal(review.wrong.reduce((sum,[,n])=>sum+n,0),state.wrong);
     assert.equal(review.missed.reduce((sum,[,n])=>sum+n,0),state.missed);
   }
 }
});

test('üç doğru vuruş görsel seriyi tetikler ama puanı değiştirmez',()=>{
 const state=make();
 const inject=(id,correct=true)=>{const target={hole:0,from:id*100,until:id*100+90,text:'Prova',correct};state.round.active.set(0,target);return target;};
 const strike=(id,correct=true)=>{const target=inject(id,correct);assert.equal(strikePool(state,target,id*100+1),correct);return state.round.reactions.get(0).milestone;};
 for(const [i,milestone] of [false,false,true,false,false,true].entries()) assert.equal(strike(i+1),milestone);
 assert.equal(state.score,6);assert.equal(state.streak,6);
 assert.equal(strike(7,false),false);assert.equal(state.streak,0);assert.equal(state.score,6);
 state.round.penaltyUntil=0;
 assert.equal(strike(8),false);
 const missed=inject(9);
 stepMole(state,rows,missed.until,random);
 assert.equal(state.streak,0);assert.equal(state.score,7);assert.equal(state.missed,1);
});

test('eski soru sırası da doğru seriyi gösterir, 3 can bonusu olduğu gibi kalır',()=>{
 const questions=[['Soru A','Elma','Havuç'],['Soru B','Kiraz','Soğan'],['Soru C','Muz','Patates']];
 const state=createMole(questions);
 assert.ok(startMole(state,questions,45,0,()=>.99,true));
 let now=5;
 for(let i=1;i<=3;i++){
  assert.ok(state.current.correct);
  assert.ok(strikeMole(state,questions,state.current,now,()=>.99));
  assert.equal(state.impact.milestone,i===3);
  assert.equal(state.score,2*i);
  now=state.impact.until+5;stepMole(state,questions,now,()=>.99);
 }
});

test('Fen sınıf seçimi dört geçerli ve birbirinden farklı Köstebek oyunu açar',async()=>{
 const {scienceGames}=await import('../science-games.js');
 const {checkedGame}=await import('../model.js');
 const {visualMoleAnswer}=await import('../mole-visuals.js');
 assert.deepEqual(Object.keys(scienceGames),['5','6','7','8']);
 for(const game of Object.values(scienceGames)){
   assert.equal(checkedGame(game).title,game.title);
   assert.ok(buildMolePool(game.rows));
 }
 const visual=buildMolePool(scienceGames[5].rows).entries.map(e=>visualMoleAnswer(e.text));
 assert.equal(visual.length,6);assert.equal(new Set(visual.map(x=>x.src)).size,6);
 assert.ok(visual.every(x=>x.src.startsWith('data:image/svg+xml,')));
 assert.equal(visualMoleAnswer('Elma'),null);
 assert.equal(visualMoleAnswer('[görsel:https://example.org/x]'),null);
 assert.equal(visualMoleAnswer('[görsel:Ay]').name,'Ay');
});

test('Fen ünite ve konu seçimleri yalnızca ilgili oyuna gider',async()=>{
 const {scienceUnits,selectScience}=await import('../science-games.js');
 const allIds=new Set();
 for(const [grade,units] of Object.entries(scienceUnits)){
   assert.equal(units.length,2);
   for(const unit of units)for(const topic of unit.topics){
     assert.equal(selectScience(grade,unit.id,topic.id).topic,topic);
     assert.ok(buildMolePool(topic.game.rows));
     assert.ok(!allIds.has(topic.game.id));allIds.add(topic.game.id);
   }
 }
 assert.equal(allIds.size,14);
 assert.equal(selectScience('6','elektrik','yalitkanlar').topic.game.title,'Elektrik yalıtkanları');
 assert.equal(selectScience('6','yansima','yalitkanlar').topic.game.title,'Düzgün yansıma');
 assert.equal(selectScience('8','yansima','duzgun-yansima').topic.game.title,'Basit makineler');
});

test('isınma vuruşu ve 3–2–1, 45 saniyeyi ya da puanı kullanmaz',async()=>{
 const {openMolePractice,hitMolePractice,tickMoleCountdown}=await import('../mole.js');
 const state=createMole(rows);
 assert.ok(openMolePractice(state));assert.ok(!openMolePractice(state));
 assert.ok(!startMole(state,rows,45,1000,random,true));
 assert.ok(hitMolePractice(state));assert.ok(!hitMolePractice(state));
 assert.equal(state.intro.left,3);
 assert.ok(!tickMoleCountdown(state,true));assert.equal(state.intro.left,3);
 for(const n of [2,1,0]){
   assert.ok(tickMoleCountdown(state));assert.equal(state.intro.left,n);
   assert.equal(state.deadline,null);assert.equal(state.score,0);assert.equal(state.lives,null);
 }
 assert.ok(!tickMoleCountdown(state));
 assert.ok(startMole(state,rows,45,9000,random,true));
 assert.equal(state.deadline,54000);assert.equal(state.lives,3);assert.equal(state.score,0);
 assert.equal(state.intro,null);
});

test('askıya alınmış ses, başlat düğmesinde açılır ve efekt ancak açılınca oynar',async()=>{
 const {createMoleAudio}=await import('../mole-audio.js');
 let unlockCount=0,sounds=0,finish;
 const audioParam=()=>({setValueAtTime(){},exponentialRampToValueAtTime(){}});
 class Audio {
  state='suspended';destination={};currentTime=10;
  resume(){unlockCount++;return new Promise(r=>{finish=()=>{this.state='running';r()}});}
  createGain(){return {connect(){},gain:audioParam()};}
  createOscillator(){return {connect(){},frequency:audioParam(),start(){sounds++;},stop(){}};}
 }
 const sound=createMoleAudio({Audio,storage:{getItem:()=>null,setItem(){}}});
 assert.ok(sound.unlock() instanceof Promise);
 assert.equal(unlockCount,1);assert.equal(sounds,0);
 assert.ok(sound.play('good'));assert.equal(sounds,0);
 finish();await new Promise(resolve=>setImmediate(resolve));
 assert.equal(sounds,3);
 sound.toggle();assert.equal(sound.unlock(),false);assert.equal(sound.play('good'),false);
});

test('çıkış sesleri kısa aralıkta üst üste binmez ve sessiz ayarı korunur',async()=>{
 const {createMoleAudio,moleCue}=await import('../mole-audio.js');
 let time=0;const pitches=[];
 class Audio {
  state='running';destination={};currentTime=1;
  createGain(){return {connect(){},gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}}};}
  createOscillator(){return {connect(){},start(){},stop(){},frequency:{setValueAtTime(v){pitches.push(v)},exponentialRampToValueAtTime(){}}};}
 }
 const audio=createMoleAudio({Audio,now:()=>time,storage:{getItem:()=>null,setItem(){}}});
 assert.ok(audio.emerge());time=100;assert.equal(audio.emerge(),false);
 time=260;assert.ok(audio.emerge());time=530;assert.ok(audio.emerge());
 assert.deepEqual([pitches[0],pitches[2],pitches[4]],[330,390,320]);
 assert.ok([1,2,3].every(i=>moleCue('rise'+i).tones.every(t=>t[3]+t[4]<.15)));
 audio.toggle();time=900;assert.equal(audio.emerge(),false);
});

test('sekizinci sınıfta çizimli kaldıraç turu altı farklı çizim kullanır',async()=>{
 const {selectScience}=await import('../science-games.js');
 const {visualMoleAnswer,moleVisualOptions}=await import('../mole-visuals.js');
 const choice=selectScience(8,'basit-makineler','cizimli-kaldiraclar');
 assert.equal(choice.unit.label,'Basit Makineler');
 const pool=buildMolePool(choice.topic.game.rows);
 assert.equal(pool.correct,3);
 assert.equal(pool.entries.length,6);
 assert.ok(pool.entries.every(({text})=>visualMoleAnswer(text)?.src));
 assert.equal(moleVisualOptions().filter(({token})=>visualMoleAnswer(token).kind!=='circuit').length,12);
});

test('tekrar turu sadece kaçan doğruları alır ve asıl havuzu değiştirmez',async()=>{
 const {missedMoleRows}=await import('../mole-round.js');
 const goal='Doğruları vur!';
 const rows=[[goal,'[görsel:ay]','Mars'],[goal,'Güneş','Jüpiter'],[goal,'Dünya','Satürn']];
 const state=createMole(rows);
 assert.equal(missedMoleRows(state),null);
 assert.ok(startMole(state,rows,45,0,random,false));
 const original=JSON.stringify(state.pool);
 state.round.review.right.set('Güneş',1);
 state.round.review.missed.set('[görsel:ay]',3);
 state.round.review.wrong.set('Jüpiter',1);
 const replay=missedMoleRows(state), replayPool=buildMolePool(replay);
 assert.equal(replay[0][2],'Jüpiter');
 assert.deepEqual(replayPool.entries.filter(x=>x.correct).map(x=>x.text),['[görsel:ay]']);
 assert.equal(replayPool.goal,goal);
 assert.equal(JSON.stringify(state.pool),original);
});

test('Fen konu bağlantısı yalnız seçilen etkinliği açar ve bozuk seçimi reddeder',async()=>{
 const {createScienceLink,readScienceLink}=await import('../science-games.js');
 const url=new URL(createScienceLink('https://example.org/atolye/?test=1#oyun=old','6','elektrik','yalitkanlar'));
 assert.equal(url.pathname,'/atolye/');assert.equal(url.hash,'');
 assert.deepEqual([...url.searchParams.keys()],['sinif','unite','konu']);
 assert.equal(readScienceLink(url.search).topic.game.title,'Elektrik yalıtkanları');
 assert.equal(readScienceLink('?sinif=8&unite=elektrik&konu=yalitkanlar'),null);
 assert.equal(readScienceLink('?sinif=6&unite=elektrik'),null);
 assert.throws(()=>createScienceLink(url.href,'6','yansima','iletkenler'));
});

test('altıncı sınıf devre bağlantısı sekiz farklı şema açar ve sağlam yolları doğru sayar',async()=>{
 const {readScienceLink}=await import('../science-games.js');
 const {visualMoleAnswer,moleVisualOptions}=await import('../mole-visuals.js');
 const selection=readScienceLink('?sinif=6&unite=elektrik&konu=devreler');
 const pool=buildMolePool(selection.topic.game.rows);
 assert.equal(pool.goal,'Ampulün yanacağı devreleri vur!');
 assert.equal(pool.correct,4);
 assert.equal(pool.entries.length,8);
 const diagrams=pool.entries.map(({text,correct})=>{
  const art=visualMoleAnswer(text);
  assert.equal(art.kind,'circuit');
  assert.ok(moleVisualOptions().some(x=>x.token===text));
  const svg=decodeURIComponent(art.src.split(',')[1]);
  const open=svg.includes('M31 13 49 4');
  const broken=svg.includes('M68 13v15m0 23v16');
  assert.equal(correct,!open&&!broken);
  assert.ok(svg.includes('stroke="#172e49"'));
  return svg;
 });
 assert.equal(new Set(diagrams).size,8);
});
