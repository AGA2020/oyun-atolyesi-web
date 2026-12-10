import {shuffle} from './model.js';

const sides=['left','right'], batchSize=6;
const identities={forest:['✿','Orman'],night:['☾','Gece'],sun:['☀','Gün ışığı'],berry:['✦','Orman meyvesi'],ocean:['≈','Okyanus']};
function resetBoard(state,randomize){
 const ids=state.order.slice(state.round*batchSize,(state.round+1)*batchSize);
 state.left=randomize([...ids]);state.right=randomize([...ids]);
 state.sealed={left:new Map(),right:new Map()};state.pick=null;state.error=null;state.feedback='';
}
export function createMatch(rows,randomize=shuffle){
 const state={rows,order:randomize(rows.map((_,i)=>i)),round:0,score:0,misses:0};
 resetBoard(state,randomize);return state;
}
export function pickMatch(state,side,id){
 if(!sides.includes(side)||!state[side].includes(id)||state.sealed[side].has(id))return 'ignored';
 const prev=state.pick;state.error=null;state.feedback='';
 if(!prev||prev.side===side){
   state.pick=prev?.id===id&&prev.side===side?null:{side,id};
   return state.pick?'selected':'cleared';
 }
 const left=side==='left'?id:prev.id,right=side==='right'?id:prev.id;
 state.pick=null;
 if(state.rows[left][1]!==state.rows[right][1]){
   state.misses++;state.error={left,right};state.feedback='Bu ikisi eşleşmiyor. Bir daha dene.';return 'wrong';
 }
 const mark=state.sealed.left.size+1;
 state.sealed.left.set(left,mark);state.sealed.right.set(right,mark);state.score++;
 state.feedback='Doğru eşleşme!';return 'right';
}
export function nextMatch(state,randomize=shuffle){
 if(state.sealed.left.size!==state.left.length||state.score===state.rows.length)return false;
 state.round++;resetBoard(state,randomize);return true;
}
export function renderMatch(g,state,box,{el,button,redraw,restart}){
 box.className='match-stage';box.dataset.theme=g.theme;
 const [symbol,world]=identities[g.theme]??identities.forest;
 const fin=state.score===state.rows.length, roundDone=state.sealed.left.size===state.left.length;
 const header=el('div',undefined,'match-banner'), intro=el('div'), logo=el('div',symbol,'match-orbit');
 logo.setAttribute('aria-hidden','true');
 const phase=fin?'Sonuç':`Tur ${state.round+1} / ${Math.ceil(state.rows.length/batchSize)}`;
 intro.append(el('span',`Eşleştirme • ${world}`,'match-kicker'),el('h3',fin?'Tüm çiftler bulundu!':'Çiftleri birleştir','match-heading'),
   el('p',fin?(state.misses?`${state.misses} yanlış deneme`:'Hatasız tamamladın!'):'İki taraftan birer kart seç. Bilgisayarda kartı sürükleyebilirsin.'));
 header.append(intro,logo);
 const hud=el('div',undefined,'match-hud'), count=el('b',`${state.score} / ${state.rows.length} çift`);
 const progress=el('progress');progress.max=state.rows.length;progress.value=state.score;progress.setAttribute('aria-label','Eşleşen çiftler');
 hud.append(el('span',phase),progress,count);box.append(header,hud);
 const actions=el('div',undefined,'match-actions');
 const info=el('p',fin?'Oyun tamamlandı.':roundDone?'Tur tamamlandı.':state.feedback||(state.pick?'Diğer taraftan eşini seç.':'Başlamak için bir kart seç.'),'match-feedback');
 info.setAttribute('role','status');
 if(state.error)info.classList.add('is-wrong');
 else if(state.feedback||roundDone)info.classList.add('is-right');
 if(fin||roundDone){
   const advance=button(fin?'Yeniden oyna':'Sonraki tur',()=>{
     if(fin){restart();return}
     if(nextMatch(state)){redraw();document.querySelector('.match-card:not(:disabled)')?.focus()}
   },'match-cta');advance.id='match-advance';
   actions.append(info,advance);box.append(actions);
   if(fin){
     const review=el('details',undefined,'match-review');
     review.append(el('summary','Eşleşmeleri göster'));
     const list=el('ul');for(const [a,b] of state.rows){const item=el('li');item.append(el('b',a),el('span',b));list.append(item)}
     review.append(list);box.append(review);return;
   }
 }
 const board=el('div',undefined,'match-board');let dragging=null;
 const focus=(target)=>document.getElementById(target)?.focus();
 const activate=(side,id,from)=>{
   if(from){
     if(from.side===side||state.sealed[from.side].has(from.id)||state.sealed[side].has(id))return;
     state.pick=from;
   }
   const outcome=pickMatch(state,side,id);if(outcome==='ignored')return;
   redraw();
   const candidate=document.getElementById(`match-${side}-${id}`);
   (document.getElementById('match-advance')||(candidate&&!candidate.disabled?candidate:document.querySelector('.match-card:not(:disabled)')))?.focus({preventScroll:true});
 };
 for(const [index,side] of sides.entries()){
   const column=el('section',undefined,'match-column');column.dataset.side=side;
   const label=el('h4',index===0?'Sol kartlar':'Sağ kartlar');column.setAttribute('aria-label',label.textContent);column.append(label);
   for(const id of state[side]){
     const match=state.sealed[side].get(id), card=button(undefined,()=>activate(side,id),'match-card');
     const pressed=state.pick?.side===side&&state.pick.id===id;
     card.id=`match-${side}-${id}`;card.dataset.item=String(id);card.disabled=!!match;card.draggable=!match;
     card.setAttribute('aria-pressed',String(pressed));
     if(state.error?.[side]===id)card.classList.add('is-wrong');
     if(match){card.dataset.matched='true';card.setAttribute('aria-label',`${state.rows[id][index]}, eşleşme ${match}`)}
     const badge=el('span',match?`✓ ${match}`:(index===0?'◇':'◆'),'match-badge');badge.setAttribute('aria-hidden','true');
     card.append(badge,el('span',state.rows[id][index],'match-text'));
     card.addEventListener('dragstart',e=>{
       if(card.disabled||!e.dataTransfer){e.preventDefault();return}
       dragging={side,id};e.dataTransfer.setData('text/plain','match-card');e.dataTransfer.effectAllowed='move';card.classList.add('is-dragging');
     });
     card.addEventListener('dragend',()=>{dragging=null;card.classList.remove('is-dragging');board.querySelectorAll('.is-drop').forEach(c=>c.classList.remove('is-drop'))});
     card.addEventListener('dragover',e=>{if(dragging&&dragging.side!==side&&!card.disabled){e.preventDefault();e.dataTransfer.dropEffect='move';card.classList.add('is-drop')}});
     card.addEventListener('dragleave',()=>card.classList.remove('is-drop'));
     card.addEventListener('drop',e=>{if(!dragging||dragging.side===side||card.disabled)return;e.preventDefault();const source=dragging;dragging=null;activate(side,id,source)});
     card.addEventListener('keydown',e=>{
       if(e.key==='Escape'&&state.pick){e.preventDefault();state.pick=null;state.error=null;state.feedback='';redraw();focus(card.id)}
       if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
         const other=sides[1-index], open=state[other].filter(i=>!state.sealed[other].has(i));
         const target=open[Math.min(state[side].indexOf(id),open.length-1)];
         if(target!==undefined){e.preventDefault();focus(`match-${other}-${target}`)}
       }
     });
     column.append(card);
   }
   board.append(column);
 }
 if(roundDone)box.append(board);
 else {actions.append(info);box.append(actions,board)}
}
