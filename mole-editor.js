import {buildMolePool} from './mole-round.js?v=rapor1';

const normalize=text=>text.normalize('NFC').trim().replace(/\s+/gu,' ').toLocaleLowerCase('tr');
export const blankMoleLists=()=>({goal:'',correct:'',incorrect:''});
export function readMoleLists(rows){
 const pool=buildMolePool(rows);
 if(!pool)return null;
 return {goal:pool.goal,correct:pool.entries.filter(e=>e.correct).map(e=>e.text).join('\n'),
   incorrect:pool.entries.filter(e=>!e.correct).map(e=>e.text).join('\n')};
}
function readLines(value,label){
 const entries=new Map();
 for(const text of value.split(/\r?\n/u).map(s=>s.trim()).filter(Boolean)){
   if(text.length>500)throw Error(label+' listesindeki bir köstebek 500 karakterden uzun.');
   const key=normalize(text);
   if(!entries.has(key))entries.set(key,text);
 }
 if(!entries.size)throw Error(label+' listesine en az bir köstebek yaz.');
 if(entries.size>250)throw Error(label+' listesi en fazla 250 farklı köstebek içerebilir.');
 return entries;
}
export function moleRowsFromLists({goal,correct,incorrect}){
 goal=goal.trim();
 if(!goal||goal.length>500)throw Error('1–500 karakterlik bir hedef yaz.');
 const right=readLines(correct,'Doğru'),wrong=readLines(incorrect,'Yanlış');
 for(const key of right.keys())if(wrong.has(key))throw Error('“'+right.get(key)+'” hem doğru hem yanlış olamaz.');
 const a=[...right.values()],b=[...wrong.values()];
 // Store in the existing compatible row format. The shorter list cycles only
 // in the file encoding; the game builds a unique pool before actually playing.
 return Array.from({length:Math.max(a.length,b.length)},(_,i)=>[goal,a[i%a.length],b[i%b.length]]);
}
