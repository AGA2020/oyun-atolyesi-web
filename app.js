import {types,themes,checkedGame,parseRows,printRows,parseImport,shuffle,choiceTypes} from './model.js';
import {specialTypes,examples,modeHelp,createSpecial,renderSpecial} from './extra-games.js?v=arena1';
import {stopMole} from './mole.js?v=arena1';
const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const button=(text,fn,cls)=>{const b=el('button',text,cls);b.type='button';b.onclick=fn;return b};
const key='oyun-atolyesi-v1';
const demo={id:'demo',title:'Isınma turu',type:'quiz',theme:'forest',rows:[['Türkiye’nin başkenti?','Ankara','İstanbul','İzmir'],['Bir hafta kaç gün?','7','5','10'],['İlkbahardan sonra hangi mevsim gelir?','Yaz','Sonbahar','Kış']]};
let games;
try{const raw=JSON.parse(localStorage.getItem(key)||'null');games=Array.isArray(raw)?raw.flatMap(g=>{try{return [{...checkedGame(g),id:g.id}]}catch{return []}}):[demo]}catch{games=[demo]}
let active=null, type='quiz',theme='forest', initial='',run=null;
const uid=()=>crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const status=s=>$('notice').textContent=s;
function saveList(next){localStorage.setItem(key,JSON.stringify(next));games=next;list()}
function fingerprint(){return JSON.stringify([$('title').value,$('rows').value,type,theme])}
function canMove(){return fingerprint()===initial||window.confirm('Kaydedilmemiş düzenlemeler var. Devam edilsin mi?')}
function list(){
  $('games').replaceChildren(...games.map(g=>{const b=button(g.title,()=>{if(g.id===active||canMove())load(g)});b.setAttribute('aria-current',String(g.id===active));b.title=types[g.type];return b}));
}
function chips(){
 for(const [target,options,chosen,set] of [['types',types,type,t=>{
   const previous=$('rows').value,old=type;type=t;
   if(t==='wheel'&&old!=='wheel'&&previous.trim()){try{$('rows').value=parseRows(previous,old).map(r=>r[0]).join('\n')}catch{}}
   if((t==='flash'||t==='match')&&old==='quiz'&&previous.trim()){try{$('rows').value=printRows(parseRows(previous,old).map(r=>r.slice(0,2)),t)}catch{}}
   if((t==='flash'||t==='match')&&old==='wheel'&&previous.trim()){$('rows').value=printRows(previous.split(/\r?\n/).filter(Boolean).map(x=>[x,x]),t)}
   if(t==='quiz'&&old!=='quiz')status('Çoktan seçmeli oyun için her soruya bir yanlış seçenek ekle.');
 }],['themes',Object.fromEntries(Object.entries(themes).map(([k,v])=>[k,v[0]])),theme,t=>theme=t]]){
   $(target).replaceChildren(...Object.entries(options).map(([k,label])=>{const b=button(label,()=>{set(k);chips();$(target).querySelector('[aria-pressed="true"]')?.focus()});b.setAttribute('aria-pressed',String(k===chosen));return b}));
 }
 $('hint').textContent=modeHelp(type);
 $('rows').placeholder=printRows(examples[type].slice(0,2),type);
}
function edit(){stopMole(run?.special);run=null;delete document.body.dataset.playing;$('game').hidden=true;$('editor').hidden=false;$('play').hidden=false}
function load(g){
 edit();active=g?.id??null;type=g?.type??'quiz';theme=g?.theme??'forest';
 $('title').value=g?.title??'';$('rows').value=g?printRows(g.rows,type):'';
 $('editError').textContent='';$('remove').hidden=!active;chips();list();initial=fingerprint();
}
$('sample').onclick=()=>{
 if($('rows').value.trim()&&!window.confirm('Düzenleyicideki metin örnekle değişsin mi?'))return;
 $('rows').value=printRows(examples[type],type);
 if(!$('title').value.trim())$('title').value=types[type]+' örneği';
 status('Örnek yüklendi. Oyna ile dene ya da Kaydet.');
};
function draft(){return checkedGame({title:$('title').value,type,theme,rows:parseRows($('rows').value,type)})}
function editAction(fn){$('editError').textContent='';try{fn()}catch(e){$('editError').textContent=e.message}}
$('editor').onsubmit=e=>{e.preventDefault();editAction(()=>{const g={...draft(),id:active??uid()};saveList(active?games.map(x=>x.id===active?g:x):[...games,g]);load(g);status('Oyun kaydedildi.')})};
$('new').onclick=()=>{if(canMove()){load(null);$('title').focus()}};
$('remove').onclick=()=>editAction(()=>{if(active&&window.confirm('Bu oyun silinsin mi?')){saveList(games.filter(g=>g.id!==active));load(games[0]);status('Oyun silindi.')}});
function download(list,name){const href=URL.createObjectURL(new Blob([JSON.stringify({format:'oyun-atolyesi-v1',games:list},null,2)],{type:'application/json'}));const a=el('a');a.href=href;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),1000)}
$('export').onclick=()=>games.length?download(games,'oyun-atolyesi-yedek.json'):status('Henüz yedeklenecek oyun yok.');
$('exportOne').onclick=()=>editAction(()=>download([draft()],'oyun.json'));
const format=$('importFormat'),importType=$('importType'),preview=$('importPreview'),applyImport=$('applyImport');
let stagedImport=null,importGeneration=0;
importType.replaceChildren(...Object.entries(types).map(([k,name])=>{const o=el('option',name);o.value=k;return o}));
function clearImportPreview(){
 importGeneration++;stagedImport=null;applyImport.disabled=true;preview.hidden=true;preview.replaceChildren();$('importError').textContent='';
 const isQuiz=choiceTypes.has(importType.value);format.options[1].disabled=!isQuiz;if(!isQuiz)format.value='rows';
 $('importHint').textContent=format.value==='blocks'?'Soruyu ve seçeneklerini alt alta yapıştır. Doğru seçeneğin başına * koy, sorular arasında bir boş satır bırak.':isQuiz?'Bir satıra soru, doğru cevap ve yanlış seçenekleri yaz. |, sekme ve CSV kabul edilir. JSON yedeği kendi oyun türünü korur.':modeHelp(importType.value)+' JSON yedeği kendi oyun türünü korur.';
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
   const incoming=parseImport(text,{fileName:f?.name,type:importType.value,title:$('importTitle').value,theme,format:format.value});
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
applyImport.onclick=()=>{
 if(!stagedImport)return;
 try{
   const added=stagedImport.map(g=>({...g,id:uid()}));saveList([...games,...added]);load(added[0]);$('importer').close();status(`${added.length} oyun içe aktarıldı.`)
 }catch(e){$('importError').textContent=e.message}
};
$('play').onclick=()=>editAction(()=>start(draft()));
function start(g){
 stopMole(run?.special);
 if(g.type==='mole')document.body.dataset.playing='mole';else delete document.body.dataset.playing;
 run={g,index:0,score:0,flip:false,matched:new Set(),pick:null,feedback:'',left:shuffle(g.rows.map((_,i)=>i)),right:shuffle(g.rows.map((_,i)=>i)),choices:[],special:specialTypes.has(g.type)?createSpecial(g):null};
 prepare();$('editor').hidden=true;$('play').hidden=true;$('game').hidden=false;render();$('runTitle').focus();
}
function prepare(){const {g,index}=run;const row=g.rows[index];run.choices=row?shuffle(row.slice(1).map((text,i)=>({text,correct:i===0}))):[];run.answer=null;run.flip=false;run.feedback=''}
function render(){
 const {g,index}=run,root=$('game');root.replaceChildren();const top=el('div',undefined,'workhead'),h=el('h3',g.title);h.id='runTitle';h.tabIndex=-1;top.append(h,button('Düzenlemeye dön',edit));root.append(top);
 if(g.type==='mole')top.classList.add('mole-top');
 const box=el('div',undefined,'playbox');box.style.setProperty('--bg',themes[g.theme][1]);box.style.setProperty('--fg',themes[g.theme][2]);root.append(box);
 if(run.special){renderSpecial(g,run.special,box,{el,button,redraw:render,restart:()=>start(g)});return}
 const row=g.rows[index], retry=()=>box.append(button('Yeniden oyna',()=>start(g),'primary'));
 if(g.type==='quiz'){
   if(!row){box.append(el('h3',`Sonuç: ${run.score} / ${g.rows.length}`));retry();return}
   box.append(el('p',`Soru ${index+1} / ${g.rows.length}`),el('h3',row[0]));
   const items=el('div',undefined,'answers');box.append(items);
   run.choices.forEach((choice,i)=>{const b=button(choice.text,()=>{if(run.answer!==null)return;run.answer=i;if(choice.correct)run.score++;render();$('nextQuestion')?.focus()});b.disabled=run.answer!==null;items.append(b)});
   if(run.answer!==null){const info=el('p',run.choices[run.answer].correct?'Doğru!':`Doğru cevap: ${row[1]}`);info.setAttribute('role','status');const next=button('Sonraki',()=>{run.index++;prepare();render();$('runTitle').focus()},'primary');next.id='nextQuestion';box.append(info,next)}
 }else if(g.type==='flash'){
   box.append(el('p',`Kart ${index+1} / ${g.rows.length}`));
   const flip=button(run.flip?row[1]:row[0],()=>{run.flip=!run.flip;render();$('card')?.focus()},'flashcard');flip.id='card';box.append(flip,el('p','Kartı çevirmek için üzerine dokun.'));
   const controls=el('div',undefined,'tools');const prev=button('Önceki',()=>{run.index--;prepare();render();$('card')?.focus()});prev.disabled=index===0;
   const next=button('Sonraki',()=>{run.index++;prepare();render();$('card')?.focus()});next.disabled=index===g.rows.length-1;controls.append(prev,next);box.append(controls)
 }else if(g.type==='match'){
   box.append(el('p',`${run.matched.size} / ${g.rows.length} eşleşme`));
   if(run.matched.size===g.rows.length){box.append(el('h3','Hepsi eşleşti!'));retry();return}
   const grid=el('div',undefined,'pairs');for(const side of ['left','right']){
     const col=el('div');const head=el('b',side==='left'?'Sorular':'Cevaplar');col.append(head);
     for(const i of run[side]){const b=button(g.rows[i][side==='left'?0:1],()=>{
       if(!run.pick||run.pick.side===side){run.pick={side,i};run.feedback=''}
       else{const a=run.pick;const l=side==='left'?i:a.i,r=side==='right'?i:a.i;if(g.rows[l][1]===g.rows[r][1]){run.matched.add(l);(run.matchedRight??=new Set()).add(r);run.feedback='Doğru eşleşme!'}else run.feedback='Tekrar dene.';run.pick=null}
       render();document.getElementById(b.id)?.focus()
     });b.id=`pair-${side}-${i}`;b.disabled=(side==='left'?run.matched:run.matchedRight)?.has(i)??false;b.setAttribute('aria-pressed',String(run.pick?.side===side&&run.pick?.i===i));col.append(b)}grid.append(col);
   }box.append(grid);const p=el('p',run.feedback);p.setAttribute('role','status');box.append(p)
 }else{
   box.append(el('p',`${g.rows.length} seçenek`));const wheel=el('div','✦','wheel');wheel.setAttribute('aria-hidden','true');
   const result=el('h3','Çarkı çevir');result.setAttribute('role','status');
   const spin=button('Çevir',()=>{spin.disabled=true;wheel.classList.remove('spin');void wheel.offsetWidth;wheel.classList.add('spin');setTimeout(()=>{result.textContent=g.rows[Math.floor(Math.random()*g.rows.length)][0];spin.disabled=false},matchMedia('(prefers-reduced-motion: reduce)').matches?0:550)},'primary');box.append(wheel,result,spin);
 }
}
load(games[0]);
