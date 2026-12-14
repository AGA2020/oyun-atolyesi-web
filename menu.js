import {types,themes,checkedGame,moleOnlyTheme} from './model.js?v=sahne1';
import {examples} from './extra-games.js?v=puzzles1';
export const menuGames=[
 ['mole','✦','#f9d969','#713b61'],
 ['quiz','?','#f1d7fa','#5642a7'],
 ['match','◇','#c6f2a3','#336447'],
 ['wheel','◉','#ffd5a8','#ac5438'],
 ['box','▣','#b5ecfb','#29667d'],
 ['flash','▱','#e5defe','#604f8f'],
 ['tf','✓','#f8d2dc','#9f4863'],
 ['order','Aa','#ffe2a3','#93612e'],
 ['sort','▦','#c9e8ff','#3e6197']
];
const sampleThemes={mole:'forest',quiz:'night',match:'forest',wheel:'sun',box:'ocean',flash:'night',tf:'berry',order:'sun',sort:'ocean'};
export function menuExample(type,theme){
 if(!Object.hasOwn(sampleThemes,type))throw Error('Bu oyun türü bulunamadı.');
 const title=types[type];
 return checkedGame({type,title,theme:theme&&(type==='mole'||!moleOnlyTheme(theme))?theme:sampleThemes[type],rows:examples[type]});
}
export function renderMenu({doc,el,button,games,empty,share,play}){
 const grid=doc.getElementById('menuGames'), saved=doc.getElementById('menuSaved'), select=doc.getElementById('menuTheme');
 if(!select.options.length){
   const defaultOption=el('option','Oyuna göre');defaultOption.value='';
   select.append(defaultOption);
   for(const [id,theme] of Object.entries(themes)){const opt=el('option',theme[0]+(moleOnlyTheme(id)?' · Köstebek':''));opt.value=id;select.append(opt)}
 }
 if(!grid.childElementCount){
   for(const [type,mark,paper,ink] of menuGames){
     const title=types[type],id='menu-play-'+type;
     const tile=button(undefined,()=>play(menuExample(type,select.value),id),'menu-tile');
     tile.id=id;tile.setAttribute('aria-label',title+' oyna');
     tile.dataset.mode=type;tile.style.setProperty('--card-color',paper);tile.style.setProperty('--card-ink',ink);
     const picture=el('span',undefined,'menu-picture');picture.setAttribute('aria-hidden','true');
     if(type==='mole'){
       const img=el('img');img.src='./mole-mascot.svg';img.alt='';img.width=210;img.height=210;picture.append(img);
     }else{
       const art=el('span',mark,'menu-art');
       picture.append(art,el('span','✦','menu-star'));
     }
     const caption=el('span',undefined,'menu-tile-caption'),arrow=el('span','▶','menu-tile-arrow');
     arrow.setAttribute('aria-hidden','true');caption.append(el('b',title),arrow);
     tile.append(picture,caption);grid.append(tile);
   }
 }
 saved.replaceChildren();
 if(!games.length)saved.append(el('p',empty,'menu-empty'));
 for(const g of games){
   const id='menu-saved-'+g.id, row=el('div',undefined,'menu-saved-row'), copy=el('div');
   copy.append(el('strong',g.title),el('span',`${types[g.type]} · ${g.rows.length} öğe`));
   const launch=button('Oyna',()=>play(g,id),'menu-saved-launch');
   launch.id=id;launch.setAttribute('aria-label',g.title+' oyna');
   const actions=el('div',undefined,'menu-saved-actions'), sharing=button('Paylaş',()=>share(g),'menu-saved-share');
   sharing.setAttribute('aria-label',g.title+' paylaş');
   actions.append(sharing,launch);row.append(copy,actions);saved.append(row);
 }
}
