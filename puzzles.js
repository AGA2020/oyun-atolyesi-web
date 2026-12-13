import {groupLabels,scrambledSentence,sentenceWords,shuffle,themes} from './model.js';

export function createOrder(rows,rng=Math.random){
 return {rows,index:0,tokens:scrambledSentence(rows[0][0],rng),sequence:[],selectedWord:null,misses:0,checked:null};
}
export function toggleWord(s,id){
 if(s.checked===true||!s.tokens.some(t=>t.id===id))return false;
 const i=s.sequence.indexOf(id);
 if(i<0)s.sequence.push(id);else{
   s.sequence.splice(i,1);
   if(s.selectedWord===id)s.selectedWord=null;
 }
 s.checked=null;return true;
}
export function moveWord(s,id,target){
 const from=s.sequence.indexOf(id),dest=s.sequence.indexOf(target);
 if(s.checked===true||from<0||dest<0||from===dest)return false;
 s.sequence.splice(from,1);s.sequence.splice(dest,0,id);s.checked=null;
 return true;
}
export function checkOrder(s){
 if(s.checked!==null||!s.rows[s.index]||s.sequence.length!==s.tokens.length)return null;
 const words=new Map(s.tokens.map(t=>[t.id,t.word]));
 s.checked=sentenceWords(s.rows[s.index][0]).every((word,i)=>word===words.get(s.sequence[i]));
 if(!s.checked)s.misses++;
 return s.checked;
}
export function nextOrder(s,rng=Math.random){
 if(s.checked!==true||!s.rows[s.index])return false;
 s.index++;s.sequence=[];s.selectedWord=null;s.checked=null;
 s.tokens=s.rows[s.index]?scrambledSentence(s.rows[s.index][0],rng):[];
 return true;
}
export function createSort(rows,rng=Math.random){
 const groups=groupLabels(rows);
 return {rows:shuffle(rows,rng),groups,index:0,results:[],correct:0};
}
export function pickGroup(s,group){
 if(!s.rows[s.index]||s.results.length!==s.index||!s.groups.includes(group))return null;
 const [item,expected]=s.rows[s.index],correct=group===expected;
 s.results.push({item,expected,group,correct});if(correct)s.correct++;
 return correct;
}
export function nextSort(s){
 if(!s.rows[s.index]||s.results.length!==s.index+1)return false;
 s.index++;return true;
}
export function retrySort(s,rng=Math.random){
 if(s.index!==s.rows.length||s.results.length!==s.rows.length)return null;
 const missed=s.results.filter(item=>!item.correct).map(item=>[item.item,item.expected]);
 if(!missed.length)return null;
 return {rows:shuffle(missed,rng),groups:[...s.groups],index:0,results:[],correct:0,practice:true};
}
function stageHeader(stage,g,{el},title,info,progress,finished,total=g.rows.length){
 const order=g.type==='order';
 stage.className=order?'puzzle-stage word-stage':'puzzle-stage group-stage';stage.dataset.theme=g.theme;
 const header=el('div',undefined,'puzzle-hero'),copy=el('div');
 copy.append(el('span',`${order?'Karışık Cümle':'Gruplara Ayır'} • ${themes[g.theme][0]}`,'puzzle-kicker'));
 const h=el('h3',title,'puzzle-title');h.id='puzzle-title';h.tabIndex=-1;copy.append(h);
 const emblem=el('span',order?'Aa':'▦','puzzle-emblem');emblem.setAttribute('aria-hidden','true');
 const meter=el('progress');meter.max=total;meter.value=progress;meter.setAttribute('aria-label',order?'Tamamlanan cümleler':'Cevaplanan öğeler');
 const hud=el('div',undefined,'puzzle-meter');
 hud.append(meter,el('b',info));
 header.append(copy,emblem);stage.append(header,hud);
 if(finished)stage.dataset.finished='true';
}
function feedback(el,text,kind='plain'){
 const p=el('p',text,'puzzle-feedback');p.dataset.result=kind;p.setAttribute('role','status');
 return p;
}
export function renderOrder(g,s,stage,ui){
 const {el,button,redraw,restart}=ui,d=stage.ownerDocument, done=s.index===s.rows.length;
 const focus=id=>d.getElementById(id)?.focus({preventScroll:true});
 const total=s.rows.length;
 stageHeader(stage,g,ui,done?'Tüm cümleler tamamlandı!':'Cümleyi kur',done?`${total} / ${total} tamamlandı`:`Cümle ${s.index+1} / ${total}`,s.index+(s.checked===true?1:0),done);
 if(done){
   stage.append(feedback(el,s.misses?`${s.misses} hatalı deneme; sonunda hepsini çözdün.`:'Bütün cümleleri ilk denemede çözdün.','right'),button('Yeniden oyna',restart,'puzzle-primary'));return;
 }
 const words=new Map(s.tokens.map(t=>[t.id,t.word])), slots=el('section',undefined,'puzzle-tray'), bank=el('section',undefined,'puzzle-tray puzzle-bank');
 const labels=['Cümle şeridi','Kelime havuzu'];
 for(const [i,part] of [slots,bank].entries()){part.setAttribute('aria-label',labels[i]);part.append(el('h4',labels[i]))}
 const lane=el('div',undefined,'puzzle-tiles'), pool=el('div',undefined,'puzzle-tiles');let dragged=null;
 slots.append(lane);bank.append(pool);
 if(!s.sequence.length)lane.append(el('p','Cümleyi başlatmak için aşağıdan bir kelime seç.','puzzle-placeholder'));
 const refresh=id=>{redraw();if(id)focus(id)};
 for(const [i,id] of s.sequence.entries()){
   const b=button(undefined,()=>{if(s.checked!==true){s.selectedWord=id;refresh(b.id)}},'puzzle-tile puzzle-chosen');
   b.setAttribute('aria-pressed',String(s.selectedWord===id));
   b.id=`puzzle-word-${id}`;b.disabled=s.checked===true;b.draggable=!b.disabled;
   const n=el('small',String(i+1));n.setAttribute('aria-hidden','true');
   b.append(n,el('span',words.get(id)));
   b.setAttribute('aria-label',`${i+1}. kelime: ${words.get(id)}`);
   b.addEventListener('keydown',e=>{
     if(e.key==='Delete'||e.key==='Backspace'){
       e.preventDefault();if(toggleWord(s,id))refresh('puzzle-pool-'+id);return;
     }
     if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
     const target=s.sequence[i+(e.key==='ArrowLeft'?-1:1)];
     if(target!==undefined&&moveWord(s,id,target)){e.preventDefault();s.selectedWord=id;refresh(b.id)}
   });
   b.addEventListener('dragstart',e=>{dragged=id;e.dataTransfer?.setData('text/plain','word-tile')});
   b.addEventListener('dragend',()=>{dragged=null;lane.querySelectorAll('.drop-here').forEach(n=>n.classList.remove('drop-here'))});
   b.addEventListener('dragover',e=>{if(dragged!==null&&dragged!==id){e.preventDefault();b.classList.add('drop-here')}});
   b.addEventListener('dragleave',()=>b.classList.remove('drop-here'));
   b.addEventListener('drop',e=>{if(dragged===null)return;e.preventDefault();if(moveWord(s,dragged,id))refresh(`puzzle-word-${dragged}`)});
   lane.append(b);
 }
 if(s.sequence.length&&s.checked!==true){
   const strip=el('div',undefined,'puzzle-word-controls'), at=s.sequence.indexOf(s.selectedWord);
   strip.setAttribute('role','group');strip.setAttribute('aria-label','Seçilen kelimenin yerini değiştir');
   const current=el('span',at<0?'Taşımak için bir kelime seç.':words.get(s.selectedWord),'puzzle-word-current');
   current.setAttribute('role','status');strip.append(current);
   for(const [direction,label] of [[-1,'← Sola'],[1,'Sağa →']]){
     const target=s.sequence[at+direction];
     const move=button(label,()=>{if(at>=0&&target!==undefined&&moveWord(s,s.selectedWord,target)){
       const edge=at+direction===0||at+direction===s.sequence.length-1;
       refresh(edge?'puzzle-word-'+s.selectedWord:move.id);
     }},'puzzle-secondary');
     move.id=direction<0?'puzzle-shift-left':'puzzle-shift-right';
     move.setAttribute('aria-label',direction<0?'Seçili kelimeyi sola taşı':'Seçili kelimeyi sağa taşı');
     move.disabled=at<0||target===undefined;
     strip.append(move);
   }
   const remove=button('Havuza dön',()=>{const selected=s.selectedWord;if(selected!==null&&toggleWord(s,selected))refresh('puzzle-pool-'+selected)},'puzzle-secondary');
   remove.disabled=at<0;remove.setAttribute('aria-label','Seçili kelimeyi havuza geri gönder');strip.append(remove);
   slots.append(strip);
 }
 for(const t of s.tokens){
   const b=button(t.word,()=>{
     if(!toggleWord(s,t.id))return;
     const next=s.tokens.find(x=>!s.sequence.includes(x.id));
     refresh(next?`puzzle-pool-${next.id}`:'puzzle-check');
   },'puzzle-tile');
   b.id=`puzzle-pool-${t.id}`;b.disabled=s.sequence.includes(t.id);pool.append(b);
 }
 stage.append(slots,bank);
 const foot=el('div',undefined,'puzzle-foot');
 if(s.checked===true){
   const next=button(s.index+1===total?'Sonucu gör':'Sonraki cümle',()=>{if(nextOrder(s))refresh('puzzle-title')},'puzzle-primary');next.id='puzzle-next';
   foot.append(feedback(el,'Doğru sıra!','right'),next);
 }else{
   const message=s.checked===false?'Sıra henüz doğru değil. Bir kelime seçip oklarla yerini değiştir.':'Kelimeleri sırayla seç. Dizdiklerini geri alabilir veya yerlerini değiştirebilirsin.';
   const info=feedback(el,message,s.checked===false?'wrong':'plain');info.id='puzzle-order-feedback';info.tabIndex=-1;foot.append(info);
   const actions=el('div',undefined,'puzzle-actions');
   const reset=button('Temizle',()=>{s.sequence=[];s.selectedWord=null;s.checked=null;refresh(`puzzle-pool-${s.tokens[0].id}`)},'puzzle-secondary');reset.disabled=!s.sequence.length;
   const check=button('Kontrol et',()=>{const ok=checkOrder(s);if(ok!==null)refresh(ok?'puzzle-next':'puzzle-order-feedback')},'puzzle-primary');
   check.id='puzzle-check';check.disabled=s.sequence.length!==s.tokens.length||s.checked===false;
   actions.append(reset,check);foot.append(actions);
 }
 stage.append(foot);
}
export function renderSort(g,s,stage,ui){
 const {el,button,redraw,restart,retry}=ui,d=stage.ownerDocument, total=s.rows.length;
 const row=s.rows[s.index], done=!row,response=s.results[s.index];
 stageHeader(stage,g,ui,done?`${s.correct} / ${total} doğru`:(s.practice?'Tekrar: Hangi gruba ait?':'Hangi gruba ait?'),done?`${total} / ${total} tamamlandı`:`Öğe ${s.index+1} / ${total}`,s.results.length,done,total);
 if(done){
   const actions=el('div',undefined,'puzzle-result-actions');
   if(s.correct!==total)actions.append(button('Yanlışları tekrar çöz',retry,'puzzle-primary'));
   actions.append(button(s.practice?'Tüm öğeleri oyna':'Yeniden oyna',restart,'puzzle-secondary'));
   stage.append(feedback(el,s.correct===total?'Tüm öğeler doğru grupta.':`${total-s.correct} öğenin grubunu aşağıdan incele.`,s.correct===total?'right':'plain'),actions);
   if(s.correct!==total){
     const details=el('details',undefined,'puzzle-review');details.append(el('summary','Yanlış yerleştirilenleri göster'));
     const list=el('ul');for(const r of s.results.filter(r=>!r.correct))list.append(el('li',`${r.item} → ${r.expected} (seçimin: ${r.group})`));
     details.append(list);stage.append(details);
   }
   return;
 }
 const slot=el('div',undefined,'group-item'), item=el('h4',row[0]);let dragging=false;
 slot.draggable=!response;slot.append(el('span','GRUPLAYACAĞIN ÖĞE'),item);
 slot.addEventListener('dragstart',e=>{if(response){e.preventDefault();return}dragging=true;e.dataTransfer?.setData('text/plain','group-item')});
 slot.addEventListener('dragend',()=>{dragging=false;stage.querySelectorAll('.drop-here').forEach(n=>n.classList.remove('drop-here'))});
 stage.append(slot);
 const grid=el('section',undefined,'group-bins');grid.setAttribute('aria-label','Gruplar');
 const placed=new Map();for(const r of s.results)if(r.correct)placed.set(r.group,(placed.get(r.group)??0)+1);
 const choose=label=>{if(pickGroup(s,label)!==null){redraw();d.getElementById('puzzle-next')?.focus({preventScroll:true})}};
 for(const [i,label] of s.groups.entries()){
   const b=button(undefined,()=>choose(label),'group-bin');
   b.dataset.tone=String(i%4);b.disabled=!!response;
   b.setAttribute('aria-label',label);
   if(response&&(label===response.expected||label===response.group))b.dataset.result=label===response.expected?'right':'wrong';
   const icon=el('span',b.dataset.result==='right'?'✓':b.dataset.result==='wrong'?'×':['◆','✦','●','▲'][i%4],'group-icon');icon.setAttribute('aria-hidden','true');
   b.append(icon,el('strong',label),el('small',`${placed.get(label)??0} öğe`));
   b.addEventListener('dragover',e=>{if(dragging&&!response){e.preventDefault();b.classList.add('drop-here')}});
   b.addEventListener('dragleave',()=>b.classList.remove('drop-here'));
   b.addEventListener('drop',e=>{if(dragging&&!response){e.preventDefault();dragging=false;choose(label)}});
   grid.append(b);
 }
 stage.append(grid);
 const foot=el('div',undefined,'puzzle-foot');
 if(response){
   const next=button(s.index+1===total?'Sonucu gör':'Sonraki öğe',()=>{if(nextSort(s)){redraw();d.getElementById('puzzle-title')?.focus()}},'puzzle-primary');next.id='puzzle-next';
   foot.append(feedback(el,response.correct?'Doğru grupta!':`Doğru grup: ${response.expected}`,response.correct?'right':'wrong'),next);
 }else foot.append(feedback(el,'Bir gruba dokun. Bilgisayarda öğeyi sürükleyebilirsin.'));
 stage.append(foot);
}
