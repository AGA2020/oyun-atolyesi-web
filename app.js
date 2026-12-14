import {moleVisualOptions,visualMoleName} from './mole-visuals.js?v=makine1';
import {selectScience,createScienceLink,readScienceLink} from './science-games.js?v=konu-baglantisi';
import {libraryKey,openLibrary} from './library.js?v=sahne1';
import {findGames} from './game-search.js?v=1';
import {types,themes,checkedGame,parseRows,printRows,parseImport,choiceTypes,moleOnlyTheme} from './model.js?v=sahne1';
import {examples,modeHelp} from './extra-games.js?v=havuz1';
import {createMole,renderMole,stopMole,pauseMole} from './mole.js?v=tekrar1';
import {compactBoard,initialMoleView,needsLandscape,enterMoleLandscape,leaveMoleFullscreen,runPendingMolePlay} from './mole-display.js?v=yon2';
import {buildMolePool} from './mole-round.js?v=rapor1';
import {blankMoleLists,readMoleLists,moleRowsFromLists} from './mole-editor.js?v=liste1';
import {createMatch,renderMatch} from './match.js?v=match1';
import {createQuiz,createTruth,retryMissed,renderQuiz} from './quiz.js?v=retry1';
import {createDeck,renderDeck} from './deck.js?v=cards1';
import {createWheel,renderWheel,stopWheel} from './wheel.js?v=wheel1';
import {createBoxes,renderBoxes} from './box.js?v=box1';
import {createOrder,createSort,renderOrder,renderSort,retrySort} from './puzzles.js?v=oynanis1';
import {menuExample,renderMenu} from './menu.js?v=fen-rota';
import {createGameLink,readGameLink,hasGameLink} from './share.js?v=sahne1';
const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const button=(text,fn,cls)=>{const b=el('button',text,cls);b.type='button';b.onclick=fn;return b};
const demo={id:'demo',title:'Isınma turu',type:'quiz',theme:'forest',rows:[['Türkiye’nin başkenti?','Ankara','İstanbul','İzmir'],['Bir hafta kaç gün?','7','5','10'],['İlkbahardan sonra hangi mevsim gelir?','Yaz','Sonbahar','Kış']]};
const library=openLibrary({getItem:key=>localStorage.getItem(key),setItem:(key,val)=>localStorage.setItem(key,val)},navigator.locks,[demo]);
let games=[],initialReadError='';
try{games=library.read()}catch(e){initialReadError=e.message}
let active=null, original=null, type='quiz',theme='forest', initial='',run=null,writing=false;
const uid=()=>crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const status=s=>$('notice').textContent=s;
function refreshLibrary(){
  try{games=library.read();list()}catch(e){status(e.message)}
}
async function writeLibrary(action){
  if(writing)return false;
  writing=true;
  try{games=await action();return true;}finally{writing=false;}
}
window.addEventListener('storage',e=>{
  if(e.storageArea===localStorage&&(e.key===libraryKey||e.key===null))refreshLibrary();
});
window.addEventListener('pageshow',e=>{if(e.persisted)refreshLibrary()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&run?.mole&&pauseMole(run.mole))render()});
let moleListsActive=false;
const getMoleLists=()=>({goal:$('moleGoal').value,correct:$('moleCorrect').value,incorrect:$('moleIncorrect').value});
const hasMoleContent=()=>Object.values(getMoleLists()).some(value=>value.trim());
const editingMoleLists=()=>type==='mole'&&moleListsActive;
const visualOptions=moleVisualOptions();
$('moleVisualPick').replaceChildren(...visualOptions.map(({name,token})=>{const option=el('option',name);option.value=token;return option;}));
function addVisualAnswer(field,other){
 if(!editingMoleLists())return;
 const token=$('moleVisualPick').value, target=$(field), opp=$(other);
 const name=visualMoleName(token);
 const includes=input=>input.value.split(/\r?\n/u).some(line=>visualMoleName(line.trim()).toLocaleLowerCase('tr')===name.toLocaleLowerCase('tr'));
 if(includes(opp)){setVisualNotice(name+' diğer listede var.');return;}
 if(includes(target)){setVisualNotice(name+' zaten bu listede.');return;}
 const previous=target.value.trimEnd();
 target.value=previous?(previous+'\n'+token):token;
 setVisualNotice(name+' eklendi.');
}
const setVisualNotice=text=>$('moleVisualNotice').textContent=text;
$('moleVisualCorrect').onclick=()=>addVisualAnswer('moleCorrect','moleIncorrect');
$('moleVisualIncorrect').onclick=()=>addVisualAnswer('moleIncorrect','moleCorrect');
function fingerprint(){return JSON.stringify([$('title').value,editingMoleLists()?getMoleLists():$('rows').value,type,theme])}
function setMoleLists(value){
 moleListsActive=!!value;
 if(value){
   $('moleGoal').value=value.goal;$('moleCorrect').value=value.correct;$('moleIncorrect').value=value.incorrect;
 }
}
function restoreMoleLists(){
 if(type!=='mole'){setMoleLists(null);return;}
 const raw=$('rows').value;
 if(!raw.trim()){setMoleLists(blankMoleLists());return;}
 try{setMoleLists(readMoleLists(parseRows(raw,'mole')));}catch{setMoleLists(null);}
}
function syncMoleEditor(){
 const use=editingMoleLists();
 $('moleLists').hidden=!use;$('moleLegacy').hidden=type!=='mole'||use;
 for(const id of ['moleGoal','moleCorrect','moleIncorrect']){
   $(id).disabled=!use;$(id).required=use;
 }
 $('rows').hidden=use;$('rows').required=!use;
 const label=$('rowsLabel');label.textContent=use?'Köstebek listeleri':'İçerik';
 if(use)label.removeAttribute('for');else label.htmlFor='rows';
}
$('moleUseLists').onclick=()=>{
 if($('rows').value.trim()&&!window.confirm('Yeni liste açılırsa düzenleyicideki satırlar temizlenecek. Kayıtlı oyun, Kaydet’e basana kadar değişmez. Devam edilsin mi?'))return;
 $('rows').value='';setMoleLists(blankMoleLists());syncMoleEditor();$('editError').textContent='';$('moleGoal').focus();
};
function canMove(){return fingerprint()===initial||window.confirm('Kaydedilmemiş düzenlemeler var. Devam edilsin mi?')}
const filter={query:'',type:''};
const filterViews=['menu','editor'].map(prefix=>({
 search:$(prefix+'GameSearch'),select:$(prefix+'GameType'),clear:$(prefix+'GameClear'),count:$(prefix+'GameCount')
}));
for(const {search,select,clear} of filterViews){
 for(const [key,title] of Object.entries(types)){const o=el('option',title);o.value=key;select.append(o)}
 search.addEventListener('input',()=>{filter.query=search.value;list()});
 select.addEventListener('change',()=>{filter.type=select.value;list()});
 clear.onclick=()=>{filter.query='';filter.type='';list();search.focus()};
}
function list(){
 const visible=findGames(games,filter,types), filtered=Boolean(filter.query.trim()||filter.type);
 const noMatch=filtered&&games.length>0;
 const empty=noMatch?'Aramana uygun oyun yok.':'Henüz kayıtlı oyun yok.';
 const count=filtered?visible.length+' / '+games.length+' oyun':games.length+' kayıtlı oyun';
 for(const {search,select,clear,count:info} of filterViews){
   if(search.value!==filter.query)search.value=filter.query;
   if(select.value!==filter.type)select.value=filter.type;
   clear.hidden=!filtered;
   if(info.textContent!==count)info.textContent=count;
 }
 const editItems=visible.map(g=>{const b=button(g.title,()=>{if(canMove())load(g)});b.setAttribute('aria-current',String(g.id===active));b.title=types[g.type];return b});
 $('games').replaceChildren(...(editItems.length?editItems:[el('p',empty,'menu-empty')]));
 renderMenu({doc:document,el,button,games:visible,empty,share:openShare,
   play:(g,focusId)=>start(g,'home',focusId),
   playExample:(type,focusId)=>type==='mole'?launchScience(focusId):start(menuExample(type),'home',focusId)});
}
function chips(){
 for(const [target,options,chosen,set] of [['types',types,type,t=>{
   if(t===type)return;
   const old=type;
   if(editingMoleLists()){
     try{$('rows').value=hasMoleContent()?printRows(moleRowsFromLists(getMoleLists()),'mole'):'';}
     catch{
       if(!window.confirm('Eksik köstebek listesi diğer oyun türüne taşınamaz. Yine de türü değiştirilsin mi?'))return;
       $('rows').value='';
     }
   }
   const previous=$('rows').value;type=t;
   if(t!=='mole'&&moleOnlyTheme(theme))theme='forest';
   if(t==='wheel'&&old!=='wheel'&&previous.trim()){try{$('rows').value=parseRows(previous,old).map(r=>r[0]).join('\n')}catch{}}
   if((t==='flash'||t==='match')&&old==='quiz'&&previous.trim()){try{$('rows').value=printRows(parseRows(previous,old).map(r=>r.slice(0,2)),t)}catch{}}
   if((t==='flash'||t==='match')&&old==='wheel'&&previous.trim()){$('rows').value=printRows(previous.split(/\r?\n/).filter(Boolean).map(x=>[x,x]),t)}
   restoreMoleLists();
   if(t==='quiz'&&old!=='quiz')status('Çoktan seçmeli oyun için her soruya bir yanlış seçenek ekle.');
 }],['themes',Object.fromEntries(Object.entries(themes).filter(([k])=>type==='mole'||!moleOnlyTheme(k)).map(([k,v])=>[k,v[0]])),theme,t=>theme=t]]){
   $(target).replaceChildren(...Object.entries(options).map(([k,label])=>{const b=button(label,()=>{set(k);chips();$(target).querySelector('[aria-pressed="true"]')?.focus()});b.setAttribute('aria-pressed',String(k===chosen));return b}));
 }
 syncMoleEditor();
 $('hint').textContent=editingMoleLists()?'Tek hedef yaz; doğru ve yanlış köstebekleri ayrı listelerde tanımla.':modeHelp(type);
 $('rows').placeholder=printRows(examples[type].slice(0,2),type);
}
function setView(view){
 document.body.dataset.view=view;
 $('home').hidden=view!=='home';
 $('workspace').hidden=view==='home';
 $('navHome').hidden=view!=='editor';
 $('navEditor').hidden=view!=='home';
}
function showHome(focusId,restoreY){
 edit();setView('home');
 if(focusId){
   ($(focusId)||(focusId.startsWith('menu-saved-')?$('menuGameSearch'):$('menuTitle'))).focus({preventScroll:Number.isFinite(restoreY)});
   if(Number.isFinite(restoreY))window.scrollTo(0,restoreY);
 }
}
function showEditor(){
 edit();$('workTitle').tabIndex=-1;$('workTitle').focus();
}
$('navHome').onclick=()=>showHome('menuTitle');
$('navEditor').onclick=showEditor;
const scienceChoice=()=>selectScience($('scienceGrade').value,$('scienceUnit').value,$('scienceTopic').value);
function launchScience(focusId){start(scienceChoice().topic.game,'home',focusId);}
function scienceOptions(id,items,selected,label){
 const control=$(id);
 control.replaceChildren(...items.map(item=>{const option=el('option',label(item));option.value=item.id;return option;}));
 control.value=selected.id;
}
function refreshScienceChoice({units=false,topics=false}={}){
 const selected=scienceChoice();
 if(units)scienceOptions('scienceUnit',selected.units,selected.unit,x=>x.label);
 if(topics)scienceOptions('scienceTopic',selected.unit.topics,selected.topic,x=>x.game.title);
 const {title}=selected.topic.game;
 $('scienceGameTitle').textContent=title;
 $('sciencePlay').setAttribute('aria-label',title+' oyna');
}
$('scienceGrade').onchange=()=>refreshScienceChoice({units:true,topics:true});
$('scienceUnit').onchange=()=>refreshScienceChoice({topics:true});
$('scienceTopic').onchange=()=>refreshScienceChoice();
$('sciencePlay').onclick=()=>launchScience('sciencePlay');
$('scienceShare').onclick=()=>{
 const {unit,topic}=scienceChoice();
 const {title}=topic.game,grade=$('scienceGrade').value;
 openShare({...topic.game,title:grade+'. sınıf · '+title},
   ()=>createScienceLink(window.location.href,grade,unit.id,topic.id));
};
refreshScienceChoice({units:true,topics:true});
function restoreScienceLink(){
 if(hasGameLink(window.location.hash))return;
 const saved=readScienceLink(window.location.search);
 if(!saved)return;
 $('scienceGrade').value=saved.grade;
 scienceOptions('scienceUnit',saved.units,saved.unit,x=>x.label);
 scienceOptions('scienceTopic',saved.unit.topics,saved.topic,x=>x.game.title);
 refreshScienceChoice();launchScience('sciencePlay');
}
$('menuImport').onclick=()=>{showEditor();$('import').click()};
document.querySelector('.brand').addEventListener('click',e=>{if(e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();showHome('menuTitle')});
function edit(){leaveMoleFullscreen(run,$('game'));delete $('game').dataset.moleView;stopMole(run?.mole);stopWheel(run?.wheel);run=null;delete document.body.dataset.playing;setView('editor');$('game').hidden=true;$('editor').hidden=false;$('play').hidden=false}
function load(g){
 edit();original=g??null;active=g?.id??null;type=g?.type??'quiz';theme=g?.theme??'forest';
 $('title').value=g?.title??'';$('rows').value=g?printRows(g.rows,type):'';restoreMoleLists();
 $('editError').textContent='';$('remove').hidden=!active;chips();list();initial=fingerprint();
}
$('sample').onclick=()=>{
 if((editingMoleLists()?hasMoleContent():$('rows').value.trim())&&!window.confirm('Düzenleyicideki metin örnekle değişsin mi?'))return;
 $('rows').value=printRows(examples[type],type);restoreMoleLists();syncMoleEditor();
 if(!$('title').value.trim())$('title').value=types[type]+' örneği';
 status('Örnek hazır.');
};
function draft(){
 const g=checkedGame({title:$('title').value,type,theme,rows:editingMoleLists()?moleRowsFromLists(getMoleLists()):parseRows($('rows').value,type)});
 const legacy=original?.type==='mole'&&!buildMolePool(original.rows);
 if(g.type==='mole'&&!legacy&&!buildMolePool(g.rows))
   throw Error('Her satırda aynı hedefi yaz. Bir köstebek hem doğru hem yanlış olamaz.');
 return g;
}
async function editAction(fn){$('editError').textContent='';try{await fn()}catch(e){$('editError').textContent=e.message}}
$('editor').onsubmit=e=>{e.preventDefault();if(writing)return;editAction(async()=>{
 const before=fingerprint(),base=original,view=document.body.dataset.view;
 const g={...draft(),id:active??uid()};
 if(!await writeLibrary(()=>library.save(g,base)))return;
 if(view==='editor'&&document.body.dataset.view===view&&original===base){
   if(fingerprint()===before)load(g);
   else{original=g;active=g.id;$('remove').hidden=false;initial=before;list()}
 }else list();
 status('Oyun kaydedildi.');
})};
$('new').onclick=()=>{if(canMove()){load(null);$('title').focus()}};
$('remove').onclick=()=>{if(writing)return;editAction(async()=>{
 const base=original,before=fingerprint();
 if(!base||!window.confirm('Bu oyun silinsin mi?'))return;
 if(!await writeLibrary(()=>library.remove(base)))return;
 if(original===base&&fingerprint()===before&&document.body.dataset.view==='editor')load(games[0]);
 else list();
 status('Oyun silindi.');
})};
function download(list,name){const href=URL.createObjectURL(new Blob([JSON.stringify({format:'oyun-atolyesi-v1',games:list},null,2)],{type:'application/json'}));const a=el('a');a.href=href;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),1000)}
$('export').onclick=()=>{try{
 const latest=library.read();
 if(latest.length)download(latest,'oyun-atolyesi-yedek.json');else status('Henüz yedeklenecek oyun yok.');
}catch(e){status(e.message)}};
$('exportOne').onclick=()=>editAction(()=>download([draft()],'oyun.json'));
$('shareOne').onclick=()=>editAction(()=>openShare(draft()));
const shareDialog=$('shareDialog'), shareLink=$('shareLink'), copyShare=$('copyShareLink'), shareStatus=$('shareStatus');
let shareRevision=0;
async function openShare(game,directLink){
 const generation=++shareRevision;
 $('shareGameName').textContent=game.title;
 $('shareInfo').textContent=directLink?'Bağlantı seçili Fen konusunu açar.':'Bağlantı soruları ve doğru cevapları içerir. Bağlantıya sahip herkes içeriği görebilir.';
 shareLink.value='';copyShare.disabled=true;
 shareStatus.textContent='Bağlantı hazırlanıyor…';
 shareDialog.showModal();
 try{
   const result=directLink?directLink():await createGameLink(game,window.location.href);
   if(generation!==shareRevision||!shareDialog.open)return;
   shareLink.value=result;copyShare.disabled=false;shareStatus.textContent='';
 }catch(e){
   if(generation===shareRevision&&shareDialog.open)shareStatus.textContent=e.message;
 }
}
copyShare.onclick=async()=>{
 const value=shareLink.value, generation=shareRevision;
 if(!value)return;
 try{
   if(!navigator.clipboard?.writeText)throw Error();
   await navigator.clipboard.writeText(value);
   if(generation===shareRevision&&shareDialog.open)shareStatus.textContent='Bağlantı kopyalandı.';
 }catch{
   if(generation!==shareRevision||!shareDialog.open)return;
   shareLink.focus();shareLink.select();
   shareStatus.textContent='Otomatik kopyalanamadı. Seçili bağlantıyı kopyalayabilirsin.';
 }
};
shareDialog.addEventListener('close',()=>{
 if(shareDialog.open)return;
 shareRevision++;shareLink.value='';copyShare.disabled=true;
});
let sharedRevision=0, shared=null;
async function refreshSharedGame(){
 const rev=++sharedRevision, fragment=location.hash;
 shared=null;
 $('sharedGame').hidden=!hasGameLink(fragment);
 if($('sharedGame').hidden)return;
 $('sharedTitle').textContent='Oyun açılıyor…';$('sharedInfo').textContent='';$('sharedPlay').hidden=true;
 try{
   const game=await readGameLink(fragment);
   if(rev!==sharedRevision||fragment!==location.hash)return;
   shared=game;$('sharedTitle').textContent=game.title;
   $('sharedInfo').textContent=types[game.type]+' · '+game.rows.length+' öğe. Kayıtlarına otomatik eklenmez.';
   $('sharedPlay').hidden=false;
 }catch(e){
   if(rev!==sharedRevision||fragment!==location.hash)return;
   $('sharedTitle').textContent='Oyun bağlantısı açılamadı';$('sharedInfo').textContent=e.message;
 }
}
$('sharedPlay').onclick=()=>{if(shared)start(shared,'home','sharedPlay')};
$('sharedDismiss').onclick=()=>{
 const url=new URL(location.href);url.hash='';
 history.replaceState(null,'',url.href);refreshSharedGame();$('menuTitle').focus();
};
window.addEventListener('hashchange',refreshSharedGame);
const format=$('importFormat'),importType=$('importType'),preview=$('importPreview'),applyImport=$('applyImport');
let stagedImport=null,importGeneration=0;
importType.replaceChildren(...Object.entries(types).map(([k,name])=>{const o=el('option',name);o.value=k;return o}));
function clearImportPreview(){
 importGeneration++;stagedImport=null;applyImport.disabled=true;preview.hidden=true;preview.replaceChildren();$('importError').textContent='';
 const isQuiz=choiceTypes.has(importType.value);$('importFormatWrap').hidden=!isQuiz;format.options[1].disabled=!isQuiz;if(!isQuiz)format.value='rows';
 $('importHint').textContent=format.value==='blocks'?'Doğru seçeneğin başına * koy. Soruları boş satırla ayır.':modeHelp(importType.value);
}
for(const id of ['paste','importTitle','importType','importFormat','file']){
 $(id).addEventListener(id==='paste'||id==='importTitle'?'input':'change',()=>{
  if(id==='paste'&&$('paste').value.trim())$('file').value='';
  if(id==='file'&&$('file').files.length)$('paste').value='';
  clearImportPreview();
 });
}
$('import').onclick=()=>{if(!canMove())return;$('paste').value='';$('file').value='';$('importTitle').value='';importType.value=type;format.value='rows';clearImportPreview();$('importer').showModal()};
$('importer').addEventListener('close',clearImportPreview);
$('previewImport').onclick=async ()=>{
 clearImportPreview();
 const revision=importGeneration;
 const b=$('previewImport');b.disabled=true;
 try{
   const f=$('file').files[0];if(f&&f.size>10_000_000)throw Error('Dosya 10 MB’dan büyük.');
   const text=f?await f.text():$('paste').value;
   if(revision!==importGeneration||!$('importer').open)return;
   const incoming=parseImport(text,{fileName:f?.name,type:importType.value,title:$('importTitle').value,theme:importType.value!=='mole'&&moleOnlyTheme(theme)?'forest':theme,format:format.value});
   const total=incoming.reduce((count,g)=>count+g.rows.length,0);
   preview.append(el('strong',`${incoming.length} oyun · ${total} öğe hazır`));
   const list=el('ol');
   for(const g of incoming.slice(0,3)){
     const item=el('li');item.append(el('b',g.title),el('span',`${types[g.type]} · ${g.rows.length} öğe`,'muted'));
     for(const [q,a] of g.rows.slice(0,2))item.append(el('span',a===undefined?q:`${q} → ${a}`,'muted'));
     list.append(item);
   }
   preview.append(list);
   if(incoming.length>3)preview.append(el('p',`Ayrıca ${incoming.length-3} oyun daha eklenecek.`));
   preview.hidden=false;stagedImport=incoming;applyImport.disabled=false;
 }catch(e){if(revision===importGeneration)$('importError').textContent=e instanceof SyntaxError?'JSON okunamadı. Bir Atölye yedeği veya düz metin dene.':e.message}finally{b.disabled=false}
};
applyImport.onclick=async ()=>{
 if(!stagedImport||writing)return;
 const revision=importGeneration;
 applyImport.disabled=true;
 try{
   const added=stagedImport.map(g=>({...g,id:uid()}));
   if(!await writeLibrary(()=>library.add(added)))return;
   if(revision===importGeneration&&$('importer').open){load(added[0]);$('importer').close()}
   else list();
   status(`${added.length} oyun içe aktarıldı.`)
 }catch(e){if(revision===importGeneration)$('importError').textContent=e.message;else status(e.message)}
 finally{if(revision===importGeneration&&stagedImport)applyImport.disabled=false}
};
$('play').onclick=()=>editAction(()=>start(draft()));
function start(g,origin='editor',focusId=null,restoreY=window.scrollY,moleSetup){
 const previous=run,keepBoard=!!(previous?.ownsFullscreen&&moleSetup?.view==='board'&&g.type==='mole');
 if(!keepBoard)leaveMoleFullscreen(previous,$('game'));
 stopMole(run?.mole);stopWheel(run?.wheel);
 document.body.dataset.playing=g.type;setView('game');
 run={g,origin,focusId,restoreY,order:g.type==='order'?createOrder(g.rows):null,sort:g.type==='sort'?createSort(g.rows):null,deck:g.type==='flash'?createDeck(g.rows):null,boxes:g.type==='box'?createBoxes(g.rows):null,wheel:g.type==='wheel'?createWheel(g.rows):null,quiz:g.type==='quiz'?createQuiz(g.rows):g.type==='tf'?createTruth(g.rows):null,match:g.type==='match'?createMatch(g.rows):null,mole:g.type==='mole'?createMole(g.rows,moleSetup):null};
 if(run.mole){
   run.moleView=moleSetup?.view??initialMoleView(innerWidth);
   run.molePractice=moleSetup?.practice??null;
   run.ownsFullscreen=keepBoard;
 }else delete $('game').dataset.moleView;
 $('editor').hidden=true;$('play').hidden=true;$('game').hidden=false;render();$('runTitle').focus({preventScroll:true});window.scrollTo(0,0);
}
const moleBlocked=session=>needsLandscape(session?.moleView,innerWidth,innerHeight);
function maybeLockMoleBoard(session){
 if(compactBoard(innerWidth,innerHeight))
   enterMoleLandscape(session,$('game'),()=>session===run&&session.moleView==='board');
}
function requestMolePlay(begin){
 if(run.moleView==='board')maybeLockMoleBoard(run);
 if(!moleBlocked(run)){begin();return;}
 run.molePending=begin;
 render();$('mole-rotate')?.focus({preventScroll:true});
}
function changeMoleView(view){
 if(run.moleView===view)return;
 run.moleView=view;
 if(view==='board'){
   if(moleBlocked(run))pauseMole(run.mole);
   maybeLockMoleBoard(run);
 }else leaveMoleFullscreen(run,$('game'));
 if(runPendingMolePlay(run,moleBlocked(run),document.hidden))return;
 render();
 $('mole-view-'+view)?.focus({preventScroll:true});
}
function moleOrientationChanged(){
 if(!run?.mole)return;
 const blocked=moleBlocked(run);
 if(blocked&&run.mole.phase==='play'){pauseMole(run.mole);render();return;}
 if(runPendingMolePlay(run,blocked,document.hidden))return;
 if(blocked!==run.moleOrientationBlocked)render();
}
window.addEventListener('resize',moleOrientationChanged);
document.addEventListener('fullscreenchange',moleOrientationChanged);
document.addEventListener('visibilitychange',moleOrientationChanged);
function render(){
 const {g,origin,focusId,restoreY}=run,root=$('game');root.replaceChildren();const top=el('div',undefined,'workhead'),h=el('h3',g.title);h.id='runTitle';h.tabIndex=-1;const back=origin==='home'?button('‹ Oyunlara dön',()=>showHome(focusId,restoreY)):button('Düzenlemeye dön',()=>{edit();$('play').focus()});back.id='runBack';top.append(h,back);root.append(top);
 if(g.type==='mole'){
   top.classList.add('mole-top');root.dataset.moleView=run.moleView;
   const views=el('div',undefined,'mole-view-switch');
   views.setAttribute('role','group');views.setAttribute('aria-label','Oyun görünümü');
   for(const [view,label] of [['phone','Telefon'],['board','Akıllı tahta']]){
     const b=button(label,()=>changeMoleView(view));
     b.id='mole-view-'+view;b.setAttribute('aria-pressed',String(view===run.moleView));views.append(b);
   }
   const actions=el('div',undefined,'mole-view-actions');actions.append(views,back);top.append(actions);
   run.moleOrientationBlocked=moleBlocked(run);
   if(run.moleOrientationBlocked){
     const wait=run.molePending?(run.mole.phase==='paused'?' Tur kaldığı yerden devam edecek.':' Tur başlayacak.'):'';
     const hint=el('p','Tahta görünümü için cihazı yatay çevir veya Telefon’a geç.'+wait,'mole-rotate-hint');
     hint.id='mole-rotate';hint.tabIndex=-1;hint.setAttribute('role','status');root.append(hint);
   }
 }
 if(g.type==='match')top.classList.add('match-top');
 if(g.type==='quiz'||g.type==='tf')top.classList.add('quiz-top');
 if(g.type==='flash')top.classList.add('study-top');
 if(g.type==='wheel')top.classList.add('draw-top');
 if(g.type==='box')top.classList.add('vault-top');
 if(g.type==='order'||g.type==='sort')top.classList.add('puzzle-top');
 const box=el('div',undefined,'playbox');box.style.setProperty('--bg',themes[g.theme][1]);box.style.setProperty('--fg',themes[g.theme][2]);root.append(box);
 const ui={el,button,redraw:render,restart:moleSetup=>start(g,origin,focusId,restoreY,run.mole?{...moleSetup,view:run.moleView,practice:run.molePractice}:undefined)};
 if(run.order)return renderOrder(g,run.order,box,ui);
 if(run.sort)return renderSort(g,run.sort,box,{...ui,retry:()=>{
   const next=retrySort(run.sort);
   if(!next)return;
   run.sort=next;render();$('puzzle-title')?.focus();
 }});
 if(run.deck)return renderDeck(g,run.deck,box,ui);
 if(run.boxes)return renderBoxes(g,run.boxes,box,ui);
 if(run.wheel)return renderWheel(g,run.wheel,box,ui);
 if(run.quiz)return renderQuiz(g,run.quiz,box,{...ui,retry:()=>{
   const next=retryMissed(run.quiz,g.type);
   if(!next)return;
   run.quiz=next;render();$('quiz-question')?.focus();
 }});
 if(run.match)return renderMatch(g,run.match,box,ui);
 if(run.mole){
   const main=run.molePractice;
   return renderMole(g,run.mole,box,{...ui,requestPlay:requestMolePlay,
     retryMissed:main?null:rows=>{
       const practice={game:run.g,setup:{...run.mole.setup},pace:run.mole.pace};
       start({...run.g,title:'Tekrar: '+run.g.title,rows},origin,focusId,restoreY,
         {view:run.moleView,setup:{duration:null,limited:false},pace:'calm',practice});
     },
     returnToRound:main?()=>start(main.game,origin,focusId,restoreY,{view:run.moleView,setup:main.setup,pace:main.pace}):null,
     chooseTheme:theme=>{
       if(run.mole.phase!=='ready'||run.g.theme===theme||!Object.hasOwn(themes,theme))return false;
       run.g={...run.g,theme};return true;
     }
   });
 }
}
load(games[0]);
showHome();
refreshSharedGame();
restoreScienceLink();
if(initialReadError)status(initialReadError);
