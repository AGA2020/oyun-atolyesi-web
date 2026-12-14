export const types = {quiz:'Çoktan seçmeli', match:'Eşleştirme', flash:'Bilgi kartları', wheel:'Çark', box:'Kutuyu Aç', order:'Karışık Cümle', sort:'Gruplara Ayır', tf:'Doğru / Yanlış', mole:'Köstebek Vurmaca'};
export const themes = {forest:['Orman','#e0f2d9','#163624'], night:['Gece','#24214e','#fff'], sun:['Gün ışığı','#fff0ae','#392b12'], berry:['Orman meyvesi','#ffe2f1','#42172e'], ocean:['Okyanus','#d9efff','#17394d'], space:['Uzay','#e3faff','#17254a'], winter:['Yılbaşı','#fff3df','#472744']};
export const moleOnlyTheme=theme=>theme==='space'||theme==='winter';
const own=(o,k)=>Object.hasOwn(o,k);
export const choiceTypes=new Set(['quiz','mole']);
const singleColumn=new Set(['wheel','box','order']);
export const sentenceWords=text=>text.trim().split(/\s+/u);
export const groupLabels=rows=>[...new Set(rows.map(r=>r[1]))];
function truth(value){
 const v=value.toLocaleLowerCase('tr');
 if(['doğru','true','d'].includes(v))return 'Doğru';
 if(['yanlış','false','y'].includes(v))return 'Yanlış';
 throw Error('İkinci alana Doğru veya Yanlış yaz.');
}
export function scrambledSentence(text,rng=Math.random){
 const words=sentenceWords(text);
 const pieces=shuffle(words.map((word,id)=>({word,id})),rng);
 if(pieces.length>1&&pieces.every((p,i)=>p.word===words[i])){
   const distinct=pieces.findIndex(p=>p.word!==pieces[0].word);
   if(distinct>0)[pieces[0],pieces[distinct]]=[pieces[distinct],pieces[0]];
 }
 return pieces;
}
export function parseRows(input,type) {
  const rows=input.replace(/^\uFEFF/u,'').split(/\r?\n/u).map(s=>s.trim()).filter(Boolean);
  if(!rows.length) throw Error('En az bir satır ekle.');
  if(rows.length>250) throw Error('Bir oyun en fazla 250 satır alabilir.');
  return rows.map((line,i)=>{
    if(line.length>1500) throw Error(`${i+1}. satır çok uzun.`);
    const cells=singleColumn.has(type)?[line]:line.startsWith('"')?csvLine(line):line.includes('|')?line.split('|'):line.includes('\t')?line.split('\t'):csvLine(line);
    return validateRow(cells,type,i);
  });
}
function csvLine(line) {
  const sep=line.includes(';')&&!line.includes(',')?';':',';
  const cells=[];let s='',quote=false;
  for(let i=0;i<line.length;i++){
    const c=line[i];
    if(c==='"'){if(quote&&line[i+1]==='"'){s+='"';i++}else if(quote||!s.trim())quote=!quote;else s+=c}
    else if(c===sep&&!quote){cells.push(s);s=''}else s+=c;
  }
  if(quote)throw Error('CSV içinde kapanmamış tırnak var.');
  return [...cells,s];
}
function validateRow(cells,type,i){
  if(!Array.isArray(cells)||cells.some(c=>typeof c!=='string'||!c.trim()||c.length>500))throw Error(`${i+1}. satırda boş veya geçersiz alan var.`);
  const row=cells.map(c=>c.trim());
  if(choiceTypes.has(type)&&(row.length<3||row.length>7||new Set(row.slice(1)).size!==row.length-1))throw Error(`${i+1}. satır: soru, doğru cevap ve 1–5 farklı yanlış seçenek yaz.`);
  if((type==='flash'||type==='match')&&row.length!==2)throw Error(`${i+1}. satırda iki alan olmalı.`);
  if(singleColumn.has(type)&&row.length!==1)throw Error(`${i+1}. satırda yalnızca bir öğe olmalı.`);
  if(type==='order'){
    const terms=sentenceWords(row[0]);
    if(terms.length<2||terms.length>20||new Set(terms).size<2)throw Error(`${i+1}. satır: 2–20 kelime ve en az iki farklı kelime yaz.`);
  }
  if(type==='tf'){
    if(row.length!==2)throw Error(`${i+1}. satırda ifade ve doğru/yanlış değeri olmalı.`);
    try{row[1]=truth(row[1])}catch(e){throw Error(`${i+1}. satır: ${e.message}`)}
  }
  if(type==='sort'&&row.length!==2)throw Error(`${i+1}. satırda öğe ve grup adı olmalı.`);
  return row;
}
export function checkedGame(raw){
  if(!raw||!own(types,raw.type)||!own(themes,raw.theme)||(moleOnlyTheme(raw.theme)&&raw.type!=='mole')||typeof raw.title!=='string'||!raw.title.trim()||raw.title.length>100) throw Error('Oyun adı, türü veya teması geçersiz.');
  if(!Array.isArray(raw.rows)||raw.rows.length<1||raw.rows.length>250)throw Error('Oyun içeriği geçersiz.');
  const rows=raw.rows.map((r,i)=>validateRow(r,raw.type,i));
  if(raw.type==='sort'){
    const groups=groupLabels(rows);
    if(groups.length<2||groups.length>12)throw Error('Gruplara ayırma için 2–12 farklı grup adı kullan.');
    const labels=new Map();
    for(const [item,group] of rows){
      if(labels.has(item)&&labels.get(item)!==group)throw Error(`“${item}” birden fazla gruba ait. Tek grup seç.`);
      labels.set(item,group);
    }
  }
  return {title:raw.title.trim(),type:raw.type,theme:raw.theme,rows};
}
export function backupGames(data){
  const raw=JSON.parse(data);
  const games=Array.isArray(raw)?raw:Array.isArray(raw?.games)?raw.games:[raw];
  if(!games.length||games.length>2000)throw Error('Yedek 1–2000 oyun içermeli.');
  return games.map(checkedGame);
}
export function printRows(rows,type){
  if(singleColumn.has(type))return rows.map(([x])=>x).join('\n');
  return rows.map(row=>row.map(cell=>'"'+cell.replaceAll('"','""')+'"').join(',')).join('\n');
}
export function shuffle(arr,rng=Math.random){
  const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a;
}

const marked = /^(?:(?:\*|✓|✔|\[x\])\s*|doğru(?: cevap)?\s*:\s*)(.+)$/iu;
const optionLabel = /^\s*(?:[A-Ha-h][).:]|[-–•])\s+/u;
export function parseQuizBlocks(input) {
  const text=input.replace(/^\uFEFF/u,'').trim();
  if(!text)throw Error('Önce soruları yapıştır.');
  const blocks=text.split(/\r?\n\s*\r?\n/u);
  if(blocks.length>250)throw Error('Bir oyun en fazla 250 soru alabilir.');
  return blocks.map((block,i)=>{
    const [head,...answers]=block.split(/\r?\n/u).map(s=>s.trim()).filter(Boolean);
    const question=head?.replace(/^\d+[).]\s+/u,'');
    const choices=answers.map(s=>{
      const unlabelled=s.replace(optionLabel,'');
      const m=marked.exec(unlabelled);
      return {text:(m?.[1]??unlabelled).replace(optionLabel,''),correct:Boolean(m)};
    });
    const correct=choices.filter(x=>x.correct);
    if(correct.length!==1)throw Error(`${i+1}. soru: bir doğru seçeneğin başına * koy. Her soru bloğunu boş satırla ayır.`);
    return validateRow([question,correct[0].text,...choices.filter(x=>!x.correct).map(x=>x.text)],'quiz',i);
  });
}
const fold = s=>s.trim().toLocaleLowerCase('tr').replace(/\s+/gu,' ');
function stripRowHeader(input,type){
 const lines=input.replace(/^\uFEFF/u,'').trim().split(/\r?\n/u);
 if(lines.length<2||singleColumn.has(type))return input;
 const l=lines[0];
 const cells=(l.startsWith('"')?csvLine(l):l.includes('|')?l.split('|'):l.includes('\t')?l.split('\t'):csvLine(l)).map(fold);
 const first=new Set(['soru','question','ön yüz','front','sol','öğe','ifade','statement']);
 const second=new Set(['cevap','answer','doğru cevap','correct answer','arka yüz','back','sağ','grup','group','doğru/yanlış','doğru / yanlış']);
 const known=first.has(cells[0])&&second.has(cells[1]);
 const quizHeader=known&&cells.length>=3&&cells.slice(2).every(x=>/^(yanlış(?: seçenek| cevap)?|seçenek|incorrect(?: answer)?|distractor)(?: \d+)?$/u.test(x));
 return (choiceTypes.has(type)?quizHeader:known&&cells.length===2)?lines.slice(1).join('\n'):input;
}
export function parseImport(input,{fileName='',type='quiz',theme='forest',title='',format='rows'}={}){
 if(typeof input!=='string'||!input.trim())throw Error('Önce dosya seç veya metin yapıştır.');
 if(fileName.toLowerCase().endsWith('.json')||/^\s*[\[{]/u.test(input))return backupGames(input.replace(/^\uFEFF/u,''));
 if(format==='blocks'&&!choiceTypes.has(type))throw Error('Alt alta soru biçimi Çoktan Seçmeli ve Köstebek Vurmaca için.');
 const rows=format==='blocks'?parseQuizBlocks(input):parseRows(stripRowHeader(input,type),type);
 return [checkedGame({title:title.trim()||fileName.replace(/\.[^.]+$/u,'').slice(0,100)||'Aktarılan etkinlik',type,theme,rows})];
}
