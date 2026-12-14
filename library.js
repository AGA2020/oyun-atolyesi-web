import {checkedGame} from './model.js?v=sahne1';

export const libraryKey='oyun-atolyesi-v1';

export function openLibrary(storage,locks,seed){
 function read(){
   const raw=storage.getItem(libraryKey);
   if(raw===null)return seed.slice();
   try{
     const entries=JSON.parse(raw),ids=new Set();
     if(!Array.isArray(entries))throw Error();
     return entries.map(g=>{
       if(typeof g?.id!=='string'||!g.id||ids.has(g.id))throw Error();
       ids.add(g.id);
       return {...checkedGame(g),id:g.id};
     });
   }catch{throw Error('Kayıtlar okunamadı. Üzerine yazılmadı.');}
 }
 async function change(update){
   // Keep the read, edit and write together inside a same-origin lock.
   const write=()=>{
     const next=update(read());
     try{storage.setItem(libraryKey,JSON.stringify(next));}
     catch{throw Error('Tarayıcı kaydedemedi. Mevcut oyunlar değiştirilmedi.');}
     return next;
   };
   return locks?.request?locks.request(libraryKey,write):write();
 }
 const version=g=>JSON.stringify([g.title,g.type,g.theme,g.rows]);
 function checkCurrent(games,original){
   const current=games.find(g=>g.id===original.id);
   if(!current)throw Error('Bu oyun başka bir sekmede silindi. Düzenlemeni “Oyunu indir” ile saklayabilirsin.');
   if(version(current)!==version(original))throw Error('Bu oyun başka bir sekmede değişti. Düzenlemeni “Oyunu indir” ile saklayabilirsin.');
 }
 function append(games,added){
   const ids=new Set(games.map(g=>g.id));
   for(const g of added){
     if(ids.has(g.id))throw Error('Oyun eklenemedi. Tekrar dene.');
     ids.add(g.id);
   }
   return [...games,...added];
 }
 return {
   read,
   add: added=>change(games=>append(games,added)),
   save: (game,original)=>change(games=>{
     if(!original)return append(games,[game]);
     checkCurrent(games,original);
     return games.map(g=>g.id===original.id?game:g);
   }),
   remove: original=>change(games=>{
     checkCurrent(games,original);
     return games.filter(g=>g.id!==original.id);
   })
 };
}
