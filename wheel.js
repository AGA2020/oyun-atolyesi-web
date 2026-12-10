import {themes} from './model.js';
const wrap=a=>((a%360)+360)%360;
export function createWheel(rows){
 return {entries:rows.map(([text],id)=>({text,id})),removed:new Set(),history:[],rotation:0,last:null,pending:null,timer:null};
}
export const wheelEntries=state=>state.entries.filter(({id})=>!state.removed.has(id));
export function beginWheel(state,rng=Math.random){
 const entries=wheelEntries(state);
 if(state.pending||!entries.length)return null;
 const index=Math.floor(rng()*entries.length);
 if(!entries[index])return null;
 const target=wrap(-index*360/entries.length);
 const rotation=state.rotation+5*360+wrap(target-state.rotation);
 state.pending={id:entries[index].id,rotation};
 return state.pending;
}
export function finishWheel(state){
 if(!state?.pending)return null;
 const {id,rotation}=state.pending;state.pending=null;state.timer=null;
 state.rotation=wrap(rotation);state.last=id;state.history.push(id);
 return state.entries[id];
}
export function removeWheelWinner(state){
 if(state.pending||state.last===null||state.removed.has(state.last)||wheelEntries(state).length<=1)return false;
 state.removed.add(state.last);state.rotation=0;return true;
}
export function stopWheel(state){
 if(!state)return;
 clearTimeout(state.timer);state.timer=null;state.pending=null;
}
const palettes={
 forest:['#cbef8b','#76e2bb','#ffce79','#b5d1a1'],
 night:['#dfc5ff','#92beff','#ffe68b','#f8b3de'],
 sun:['#ffe077','#ffad7e','#ffefd0','#ffa0a0'],
 berry:['#ffb6e1','#ebc8ff','#ffdfaa','#fe99ab'],
 ocean:['#8ae6ff','#aeefd5','#fbe58f','#a9bfff']
};
const ns='http://www.w3.org/2000/svg', R=190, C=200;
const point=a=>[C+R*Math.sin(a*Math.PI/180),C-R*Math.cos(a*Math.PI/180)];
function svgEl(tag,attrs={}){
 const node=document.createElementNS(ns,tag);
 for(const [k,v] of Object.entries(attrs))node.setAttribute(k,String(v));
 return node;
}
function shorten(str,max){
 const units=Array.from(str);return units.length>max?units.slice(0,max-1).join('')+'…':str;
}
function wheelSvg(entries,colors,rotation){
 const face=svgEl('svg',{viewBox:'0 0 400 400','aria-hidden':'true',class:'draw-face'});
 face.style.transform=`rotate(${rotation}deg)`;
 const step=360/entries.length;
 entries.forEach(({text,id},i)=>{
   const angle=i*step, start=point(angle-step/2), end=point(angle+step/2);
   const color=colors[i>0&&i===entries.length-1&&i%4===0?1:i%4];
   const shape=entries.length===1?svgEl('circle',{cx:C,cy:C,r:R,fill:color}):
     svgEl('path',{d:`M ${C} ${C} L ${start.join(' ')} A ${R} ${R} 0 0 1 ${end.join(' ')} Z`,fill:color});
   shape.dataset.slot=String(id);shape.classList.add('draw-slice');
   const title=svgEl('title');title.textContent=text;shape.append(title);face.append(shape);
   if(entries.length>48)return;
   const label=svgEl('text',{x:0,y:0,'dominant-baseline':'central','text-anchor':'middle',transform:`translate(200 200) rotate(${angle-90}) translate(114 0) rotate(${angle>180?-180:0})`});
   label.setAttribute('font-size',entries.length<=12?15:Math.max(9,23-entries.length/3));
   label.textContent=entries.length<=12?shorten(text,17):String(id+1);
   face.append(label);
 });
 return face;
}
export function renderWheel(g,state,stage,{el,button,redraw,restart}){
 stage.className='draw-stage';stage.dataset.theme=g.theme;
 const choices=wheelEntries(state), last=state.last===null?null:state.entries[state.last];
 const colors=palettes[g.theme]??palettes.forest;
 const deck=el('div',undefined,'draw-deck'), frame=el('div',undefined,'draw-frame'), pointer=el('span',undefined,'draw-pointer'), hub=el('span','✦','draw-hub');
 pointer.setAttribute('aria-hidden','true');hub.setAttribute('aria-hidden','true');
 const dial=wheelSvg(choices,colors,state.rotation);
 frame.append(dial,hub,pointer);deck.append(frame);
 const panel=el('div',undefined,'draw-panel'), kicker=el('p',`ÇARK • ${themes[g.theme][0]}`,'draw-kicker');
 const result=el('div',undefined,'draw-result'), phase=el('span',last?'ÇARKTAN ÇIKAN':'HAZIR MISIN?'), heading=el('h3',last?.text??'Şansını çevir');
 heading.id='draw-heading';result.setAttribute('role','status');result.append(phase,heading);
 const controls=el('div',undefined,'draw-controls');
 const spin=button(last?'Tekrar çevir':'Çarkı çevir',()=>{
   const roll=beginWheel(state);if(!roll)return;
   spin.disabled=true;exclude.disabled=true;reset.disabled=true;
   phase.textContent='ÇARK DÖNÜYOR';heading.textContent='Seçiliyor…';
   const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:2450;
   dial.style.transitionDuration=`${duration}ms`;
   dial.style.transform=`rotate(${roll.rotation}deg)`;
   state.timer=setTimeout(()=>{
     if(finishWheel(state)){redraw();document.getElementById('draw-spin')?.focus({preventScroll:true})}
   },duration);
 },'draw-spin');
 spin.id='draw-spin';
 const exclude=button('Çıkanı listeden çıkar',()=>{
   if(removeWheelWinner(state)){redraw();document.getElementById('draw-spin')?.focus({preventScroll:true})}
 },'draw-secondary');
 exclude.hidden=!last||state.removed.has(last.id)||choices.length<2;
 const reset=button('Baştan başla',restart,'draw-secondary');reset.hidden=state.history.length===0;
 controls.append(spin,exclude,reset);
 const chips=el('p',`${choices.length} seçenek • ${state.history.length} çevirme`,'draw-meta');
 panel.append(kicker,result,controls,chips);deck.append(panel);stage.append(deck);
 const list=el('details',undefined,'draw-list'), items=el('ol');
 list.append(el('summary',`Çarktaki seçenekler (${choices.length})`));
 for(const {id,text} of choices){
   const item=el('li');item.value=id+1;item.textContent=text;
   if(last?.id===id)item.classList.add('is-winner');
   items.append(item);
 }
 list.append(items);stage.append(list);
}
