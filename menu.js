import {types,themes,checkedGame} from './model.js';
import {examples} from './extra-games.js?v=puzzles1';
export const menuGames=[
 ['mole','Köstebeği yakala','Doğru cevabı taşıyan köstebeğe vur.','✦','#f9d969','#713b61'],
 ['quiz','Bilgi yarışması','Soruları cevapla, puanını gör.','?','#f1d7fa','#5642a7'],
 ['match','Çiftleri bul','Birbirine uyan iki kartı birleştir.','◇','#c6f2a3','#336447'],
 ['wheel','Çarkı çevir','İbre hangi seçenekte duracak?','◉','#ffd5a8','#ac5438'],
 ['box','Kutuyu Aç','Bir kutu seç, içindekini keşfet.','▣','#b5ecfb','#29667d'],
 ['flash','Bilgi kartları','Kartı çevir, zor gelenleri tekrar et.','▱','#e5defe','#604f8f'],
 ['tf','Doğru mu, yanlış mı?','Her ifade için bir taraf seç.','✓','#f8d2dc','#9f4863'],
 ['order','Cümleyi kur','Karışık kelimeleri sıraya koy.','Aa','#ffe2a3','#93612e'],
 ['sort','Gruplara ayır','Her öğeyi ait olduğu kutuya koy.','▦','#c9e8ff','#3e6197']
];
const sampleThemes={mole:'forest',quiz:'night',match:'forest',wheel:'sun',box:'ocean',flash:'night',tf:'berry',order:'sun',sort:'ocean'};
export function menuExample(type,theme){
 if(!Object.hasOwn(sampleThemes,type))throw Error('Bu oyun türü bulunamadı.');
 const title=types[type];
 return checkedGame({type,title,theme:theme||sampleThemes[type],rows:examples[type]});
}
export function renderMenu({doc,el,button,games,play}){
 const grid=doc.getElementById('menuGames'), saved=doc.getElementById('menuSaved'), select=doc.getElementById('menuTheme');
 if(!select.options.length){
   const defaultOption=el('option','Oyuna göre');defaultOption.value='';
   select.append(defaultOption);
   for(const [id,theme] of Object.entries(themes)){const opt=el('option',theme[0]);opt.value=id;select.append(opt)}
 }
 if(!grid.childElementCount){
   for(const [type,title,detail,mark,paper,ink] of menuGames){
     const id='menu-play-'+type, tile=el('article',undefined,'menu-tile');
     tile.dataset.mode=type;tile.style.setProperty('--card-color',paper);tile.style.setProperty('--card-ink',ink);
     const picture=el('div',undefined,'menu-picture');picture.setAttribute('aria-hidden','true');
     if(type==='mole'){
       const img=el('img');img.src='./mole-mascot.svg';img.alt='';img.width=210;img.height=210;picture.append(img);
     }else{
       const art=el('span',mark,'menu-art');
       picture.append(art,el('i','✦','menu-star'));
     }
     const h=el('h3',title), p=el('p',detail);
     const launch=button('Oyna',()=>play(menuExample(type,select.value),id),'menu-launch');
     launch.id=id;launch.setAttribute('aria-label',title+' oyna');
     tile.append(picture,h,p,launch);grid.append(tile);
   }
 }
 saved.replaceChildren();
 if(!games.length)saved.append(el('p','Henüz kayıtlı oyunun yok. Düzenleyiciden bir oyun oluşturabilir veya içe aktarabilirsin.','menu-empty'));
 for(const [i,g] of games.entries()){
   const id='menu-saved-'+i, row=el('div',undefined,'menu-saved-row'), copy=el('div');
   copy.append(el('strong',g.title),el('span',`${types[g.type]} · ${g.rows.length} öğe`));
   const launch=button('Oyna',()=>play(g,id),'menu-saved-launch');
   launch.id=id;launch.setAttribute('aria-label',g.title+' oyna');
   row.append(copy,launch);saved.append(row);
 }
}
