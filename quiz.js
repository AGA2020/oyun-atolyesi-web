import {shuffle,themes} from './model.js';

export function createQuiz(rows,rng=Math.random){
 const items=rows.map(([prompt,...answers])=>({
   prompt,choices:shuffle(answers.map((text,i)=>({text,correct:i===0})),rng)
 }));
 return {items,index:0,score:0,answers:[]};
}
export function createTruth(rows,rng=Math.random){
 const items=shuffle(rows,rng).map(([prompt,answer])=>({
   prompt,choices:['Doğru','Yanlış'].map(text=>({text,correct:text===answer}))
 }));
 return {items,index:0,score:0,answers:[]};
}
export function answerQuiz(state,index){
 const question=state.items[state.index];
 if(!Number.isInteger(index)||!question?.choices[index]||state.answers.length!==state.index)return null;
 const choice=question.choices[index];
 state.answers.push(index);
 if(choice.correct)state.score++;
 return choice.correct?'correct':'wrong';
}
export function nextQuiz(state){
 if(state.index>=state.items.length||state.answers.length!==state.index+1)return false;
 state.index++;
 return true;
}

export function retryMissed(state,type,rng=Math.random){
 if(!['quiz','tf'].includes(type)||state.index!==state.items.length||state.answers.length!==state.items.length)return null;
 const missed=state.items.filter((q,i)=>q.choices[state.answers[i]]?.correct===false);
 if(!missed.length)return null;
 const items=missed.map(({prompt,choices})=>({prompt,choices:type==='tf'?choices.slice():shuffle(choices,rng)}));
 return {items,index:0,score:0,answers:[],practice:true};
}

const symbols={forest:'✿',night:'✦',sun:'☀',berry:'✧',ocean:'≈'};
export function renderQuiz(g,state,stage,{el,button,redraw,restart,retry}){
 const truth=g.type==='tf';stage.className=truth?'quiz-stage truth-stage':'quiz-stage';stage.dataset.theme=g.theme;
 const total=state.items.length, question=state.items[state.index];
 const answered=state.answers.length, complete=!question, picked=state.answers[state.index];
 const hud=el('div',undefined,'quiz-hud'), label=el('span',truth?'●  DOĞRU / YANLIŞ':'●  BİLGİ YARIŞMASI','quiz-brand'), score=el('b',`${state.score} doğru`,'quiz-score');
 const meter=el('progress');meter.max=total;meter.value=answered;meter.setAttribute('aria-label','Cevaplanan sorular');
 hud.append(label,meter,score);stage.append(hud);
 const board=el('div',undefined,'quiz-board'), copy=el('div'), ornament=el('div',symbols[g.theme]??'✦','quiz-ornament');
 ornament.setAttribute('aria-hidden','true');
 const subject=truth?'İFADE':'SORU';
 const kicker=el('p',complete?(state.practice?'TEKRAR SONUCU':'YARIŞMA SONUCU'):(state.practice?'TEKRAR · ':'')+subject+' '+(state.index+1)+' / '+total,'quiz-kicker');
 const heading=el('h3',complete?`${state.score} / ${total} doğru`:question.prompt,'quiz-question');
 heading.id='quiz-question';heading.tabIndex=-1;
 copy.append(kicker,heading);
 if(complete)copy.append(el('p',state.score===total?'Hatasız tamamladın!':`${total-state.score} yanlış cevap. İstersen aşağıdan gözden geçir.`,'quiz-result-note'));
 board.append(copy,ornament);stage.append(board);
 if(complete){
   const foot=el('div',undefined,'quiz-foot'),actions=el('div',undefined,'quiz-result-actions');
   if(state.score<total)actions.append(button('Yanlışları tekrar çöz',retry,'quiz-next quiz-retry'));
   actions.append(button(state.practice?'Tüm soruları oyna':'Yeniden oyna',restart,'quiz-next'));
   foot.append(el('p',themes[g.theme][0]+' teması','quiz-theme'),actions);stage.append(foot);
   if(state.score!==total){
     const review=el('details',undefined,'quiz-review'), list=el('ol');
     review.append(el('summary','Yanlış cevapları gözden geçir'));
     state.items.forEach(({prompt,choices},i)=>{
       const choice=choices[state.answers[i]];
       if(choice.correct)return;
       const li=el('li');li.append(el('b',`${i+1}. ${prompt}`),el('span',`Cevabın: ${choice.text}`),el('span',`Doğru cevap: ${choices.find(c=>c.correct).text}`,'quiz-review-good'));list.append(li);
     });
     review.append(list);stage.append(review);
   }
   return;
 }
 const options=el('div',undefined,'quiz-options');options.setAttribute('role','group');options.setAttribute('aria-labelledby',heading.id);
 for(const [i,choice] of question.choices.entries()){
   const b=button(undefined,()=>{
     if(answerQuiz(state,i)===null)return;
     redraw();document.getElementById('quiz-next')?.focus({preventScroll:true});
   },'quiz-option');
   b.disabled=picked!==undefined;
   if(truth)b.dataset.truth=String(i===0);
   if(picked!==undefined&&(i===picked||choice.correct)){
     b.dataset.result=choice.correct?'correct':'wrong';
     b.setAttribute('aria-label',`${choice.text}, ${choice.correct?'doğru cevap':'yanlış seçim'}`);
   }
   const key=el('span',b.dataset.result==='correct'?'✓':b.dataset.result==='wrong'?'×':truth?(i===0?'✓':'×'):i<26?String.fromCharCode(65+i):String(i+1),'quiz-key');
   key.setAttribute('aria-hidden','true');b.append(key,el('span',choice.text,'quiz-option-text'));options.append(b);
 }
 stage.append(options);
 const foot=el('div',undefined,'quiz-foot');
 if(picked===undefined)foot.append(el('p',truth?'Bu ifade doğru mu, yanlış mı?':'Bir cevap seç.','quiz-theme'));
 else{
   const correct=question.choices[picked].correct;
   const feedback=el('p',correct?'Doğru!':`Doğru cevap: ${question.choices.find(c=>c.correct).text}`,'quiz-feedback');
   feedback.dataset.result=correct?'correct':'wrong';feedback.setAttribute('role','status');
   const next=button(state.index+1===total?'Sonucu gör':truth?'Sonraki ifade':'Sonraki soru',()=>{
     if(!nextQuiz(state))return;
     redraw();document.getElementById('quiz-question')?.focus();
   },'quiz-next');
   next.id='quiz-next';foot.append(feedback,next);
 }
 stage.append(foot);
}
