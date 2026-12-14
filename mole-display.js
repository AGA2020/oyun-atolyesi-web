export const compactBoard=(width,height)=>Math.min(width,height)<=640;
export const initialMoleView=width=>width<=620?'phone':'board';
export const needsLandscape=(view,width,height)=>view==='board'&&compactBoard(width,height)&&width<height;

// A queued start/resume survives the choice of how to leave the portrait guard.
export function runPendingMolePlay(session,blocked,hidden=false){
 if(blocked||hidden||!session?.molePending)return false;
 const play=session.molePending;
 session.molePending=null;
 play();
 return true;
}

export function leaveMoleFullscreen(session,root,doc=document,orientation=screen.orientation){
 if(!session?.ownsFullscreen)return;
 session.ownsFullscreen=false;
 if(doc.fullscreenElement!==root)return;
 try{orientation?.unlock?.();}catch{}
 try{doc.exitFullscreen?.()?.catch(()=>{});}catch{}
}
export async function enterMoleLandscape(session,root,isCurrent,doc=document,orientation=screen.orientation){
 if(session.fullscreenRequest)return;
 session.fullscreenRequest=true;
 try{
   if(!doc.fullscreenElement){
     if(!root.requestFullscreen)return;
     await root.requestFullscreen();
     session.ownsFullscreen=doc.fullscreenElement===root;
   }
   if(!isCurrent()){
     leaveMoleFullscreen(session,root,doc,orientation);
     return;
   }
   if(session.ownsFullscreen)await orientation?.lock?.('landscape');
 }catch{
   // Not all mobile browsers grant either API. The portrait guard remains in effect.
 }finally{
   if(!isCurrent())leaveMoleFullscreen(session,root,doc,orientation);
   session.fullscreenRequest=false;
 }
}
