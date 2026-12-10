import {groupLabels,scrambledSentence,sentenceWords,shuffle} from './model.js';
import {createMole,renderMole} from './mole.js?v=arena1';

export const specialTypes = new Set(['box','order','sort','tf','mole']);
export const examples = {
 quiz:[['Türkiye’nin başkenti?','Ankara','İzmir','Bursa'],['Bir hafta kaç gün?','7','5','9']],
 flash:[['Fotosentez','Bitkilerin ışık enerjisiyle besin üretmesi.'],['Buharlaşma','Sıvının gaz hâline geçmesi.']],
 match:[['Ankara','Türkiye'],['Paris','Fransa'],['Roma','İtalya']],
 wheel:[['Bir hayvan söyle'],['Bir şehir söyle'],['Bir meyve söyle']],
 box:[['En sevdiğin kitabı bir cümleyle anlat.'],['Bir arkadaşına sormak istediğin soruyu seç.'],['Bir hayvanın hareketini taklit et.']],
 order:[['Bugün sınıfta yeni bir oyun oynadık.'],['Kedim pencerenin önünde uyuyor.']],
 sort:[['Elma','Meyve'],['Armut','Meyve'],['Havuç','Sebze'],['Salatalık','Sebze']],
 mole:[['Hangisi bir meyve?','Elma','Havuç','Patates'],['Hangisi bir gezegen?','Mars','Ay','Güneş'],['Hangisi bir taşıt?','Tren','Bulut','Ağaç']],
 tf:[['Dünya Güneş’in etrafında döner.','Doğru'],['Bir hafta sekiz gündür.','Yanlış']]
};
export function modeHelp(type) {
 return {
  mole:'Her satır: Soru | Doğru köstebek | Yanlış köstebek | İsteğe bağlı diğer yanlış cevaplar.',
  wheel:'Her satıra çarkta çıkmasını istediğin bir öğe yaz.',
  box:'Her satıra bir kutunun içeriğini yaz: soru, ipucu veya konuşma konusu olabilir.',
  order:'Her satıra doğru sırayla bir cümle yaz. Oyuncu kelimeleri yeniden dizer.',
  sort:'Her satır: Öğe | Grup adı. Aynı gruptaki öğelere aynı adı ver.',
  tf:'Her satır: İfade | Doğru veya Yanlış.',
  quiz:'Her satır: Soru | Doğru cevap | Yanlış seçenek | İsteğe bağlı diğer seçenekler',
  flash:'Her satır: Ön yüz | Arka yüz.',
  match:'Her satır: Sol öğe | Eşleşen sağ öğe.'
 }[type];
}
export function createSpecial(g){
 if(g.type==='mole')return createMole();
 return {index:0,score:0,order:shuffle(g.rows.map((_,i)=>i)),opened:new Set(),selected:null,marked:null,tokens:[],sequence:[],checked:false};
}
export function renderSpecial(g,st,box,{el,button,redraw,restart}){
 if(g.type==='mole'){renderMole(g,st,box,{el,button,redraw,restart});return}
 const count=g.rows.length;
 const advance=()=>{st.index++;st.marked=null;st.tokens=[];st.sequence=[];st.checked=false;redraw();box.ownerDocument.getElementById('runTitle')?.focus()};
 const done=text=>box.append(el('h3',text),button('Yeniden oyna',restart,'primary'));
 if(g.type==='box'){
   box.append(el('p',`${st.opened.size} / ${count} kutu açıldı`));
   if(st.selected!==null){const content=el('h3',g.rows[st.selected][0]);content.id='box-content';content.tabIndex=-1;box.append(content)}
   const grid=el('div',undefined,'box-grid');
   for(const [number,i] of st.order.entries()){
     const b=button(st.opened.has(i)?`${number+1} · Açık`:`Kutu ${number+1}`,()=>{st.opened.add(i);st.selected=i;redraw();box.ownerDocument.getElementById('box-content')?.focus()});
     b.setAttribute('aria-pressed',String(st.selected===i));grid.append(b);
   }
   box.append(grid);
   if(st.opened.size===count)box.append(button('Yeniden oyna',restart));
   return;
 }
 if(st.index===count){done(`Sonuç: ${st.score} / ${count}`);return}
 const row=g.rows[g.type==='order'?st.index:st.order[st.index]];
 box.append(el('p',`${st.index+1} / ${count}`));
 if(g.type==='order'){
   if(!st.tokens.length)st.tokens=scrambledSentence(row[0]);
   box.append(el('h3','Kelimeleri doğru sıraya koy'));
   const chosen=el('div',undefined,'word-bank sequence');
   chosen.setAttribute('aria-label','Dizilen kelimeler');
   if(!st.sequence.length)chosen.append(el('span','Kelimeler buraya gelir.'));
   for(const token of st.sequence){
     const b=button(token.word,()=>{st.sequence=st.sequence.filter(t=>t.id!==token.id);st.checked=false;redraw();box.ownerDocument.getElementById('word-'+token.id)?.focus()});
     b.disabled=st.marked===true;chosen.append(b);
   }
   box.append(chosen);
   const pool=el('div',undefined,'word-bank');
   for(const token of st.tokens){
     const b=button(token.word,()=>{st.sequence.push(token);st.checked=false;redraw();const doc=box.ownerDocument;const next=st.tokens.find(p=>!st.sequence.some(q=>p.id===q.id));doc.getElementById(next?'word-'+next.id:'check-sentence')?.focus()});
     b.id='word-'+token.id;b.disabled=st.sequence.some(t=>t.id===token.id);pool.append(b);
   }
   box.append(pool);
   const controls=el('div',undefined,'tools');
   if(st.marked===true){controls.append(button('Sonraki',advance,'primary'))}
   else {
     const check=button('Kontrol et',()=>{
       const words=sentenceWords(row[0]);st.checked=true;
       if(words.every((word,i)=>word===st.sequence[i]?.word)){st.marked=true;st.score++}
       redraw();box.ownerDocument.getElementById('order-feedback')?.focus();
     },'primary');
     check.id='check-sentence';check.disabled=st.sequence.length!==st.tokens.length;
     const reset=button('Sıfırla',()=>{st.sequence=[];st.checked=false;redraw()});reset.disabled=!st.sequence.length;controls.append(check,reset);
   }
   if(st.checked){const feedback=el('p',st.marked?'Doğru sıra!':'Henüz değil. Dizdiğin kelimeye dokunarak yerini değiştirebilirsin.');feedback.id='order-feedback';feedback.tabIndex=-1;feedback.setAttribute('role','status');box.append(feedback)}
   box.append(controls);return;
 }
 box.append(el('h3',row[0]));
 const opts=g.type==='sort'?groupLabels(g.rows):['Doğru','Yanlış'];
 const choices=el('div',undefined,'answers');
 for(const label of opts){
   const answer=button(label,()=>{st.marked=label===row[1];if(st.marked)st.score++;redraw();box.ownerDocument.getElementById('mode-next')?.focus()});
   answer.disabled=st.marked!==null;choices.append(answer);
 }
 box.append(choices);
 if(st.marked!==null){
   const feedback=el('p',st.marked?'Doğru!':`Doğru cevap: ${row[1]}`);feedback.setAttribute('role','status');box.append(feedback);
   const next=button('Sonraki',advance,'primary');next.id='mode-next';box.append(next);
 }
}
