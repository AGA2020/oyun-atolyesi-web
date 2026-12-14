import {checkedGame} from './model.js?v=sahne1';

const PREFIX='#oyun=';
const ENCODE_LIMIT=7000, JSON_LIMIT=60_000;
const asBytes=new TextEncoder();
const LINK_TOO_LARGE='Bu oyun bağlantıya sığmıyor. “Oyunu indir” ile JSON dosyası olarak paylaşabilirsin.';
const BAD_LINK='Bağlantı eksik veya geçersiz. Gönderenden yeni bir bağlantı iste.';

export const hasGameLink=fragment=>typeof fragment==='string'&&fragment.startsWith(PREFIX);

const to64=bytes=>btoa(String.fromCharCode(...bytes)).replace(/\+/gu,'-').replace(/\//gu,'_').replace(/=+$/u,'');
function from64(text){
 if(!/^[A-Za-z0-9_-]+$/u.test(text)||text.length%4===1)throw Error(BAD_LINK);
 return Uint8Array.from(atob(text.replace(/-/gu,'+').replace(/_/gu,'/')),c=>c.charCodeAt(0));
}
async function unpack(bytes){
 const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();
 const parts=[];let size=0;
 try{
   for(;;){
     const {done,value}=await reader.read();
     if(done)break;
     size+=value.byteLength;
     if(size>JSON_LIMIT){await reader.cancel();throw Error(BAD_LINK)}
     parts.push(value);
   }
 }finally{reader.releaseLock()}
 const output=new Uint8Array(size);let offset=0;
 for(const part of parts){output.set(part,offset);offset+=part.byteLength}
 return output;
}
function tokenLength(bytes){return Math.ceil(bytes.length*4/3)+3}
export async function createGameLink(game,base){
 const bytes=asBytes.encode(JSON.stringify(checkedGame(game)));
 if(bytes.length>JSON_LIMIT)throw Error(LINK_TOO_LARGE);
 let data=bytes, version='j1.';
 if(typeof CompressionStream==='function'){
   try{
     const zipped=new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
     if(zipped.length<bytes.length){data=zipped;version='g1.'}
   }catch{/* Small links can still use plain JSON on older browsers. */}
 }
 if(tokenLength(data)>ENCODE_LIMIT)throw Error(LINK_TOO_LARGE);
 const url=new URL(base);
 if(!['http:','https:'].includes(url.protocol))throw Error('Paylaşmak için Oyun Atölyesi’ni web adresinden aç.');
 url.search='';url.hash=PREFIX.slice(1)+version+to64(data);
 return url.href;
}

export async function readGameLink(fragment){
 if(!hasGameLink(fragment))return null;
 const token=fragment.slice(PREFIX.length);
 if(token.length>ENCODE_LIMIT)throw Error(BAD_LINK);
 if(!/^(j1|g1)\./u.test(token))throw Error(BAD_LINK);
 if(token.startsWith('g1.')&&typeof DecompressionStream!=='function')throw Error('Bu bağlantı için güncel bir tarayıcıyla tekrar dene.');
 try{
   const raw=from64(token.slice(3)), bytes=token.startsWith('g1.')?await unpack(raw):raw;
   if(bytes.length>JSON_LIMIT)throw Error(BAD_LINK);
   return checkedGame(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)));
 }catch{throw Error(BAD_LINK)}
}
