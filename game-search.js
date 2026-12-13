export function foldTurkish(value){
 return String(value??'').normalize('NFKD').toLocaleLowerCase('tr-TR')
  .replace(/\p{M}/gu,'').replace(/ı/gu,'i').replace(/\s+/gu,' ').trim();
}

export function findGames(games,{query='',type=''}={},labels={}){
 const terms=foldTurkish(query).split(' ').filter(Boolean);
 return games.filter(g=>{
  if(type&&g.type!==type)return false;
  if(!terms.length)return true;
  const text=foldTurkish(g.title+' '+(labels[g.type]??''));
  return terms.every(term=>text.includes(term));
 });
}
