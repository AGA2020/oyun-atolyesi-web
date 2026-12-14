// Use the same ink and unlit lamp symbol for every diagram: only continuity differs.
function circuit(angle,interruption=''){
 const right=interruption==='wire'?'M68 13v15m0 23v16':'M68 13v54';
 const lever=interruption==='switch'?'M31 13 49 4':'M31 13H49';
 return '<g transform="rotate('+angle+' 40 40)" fill="none" stroke="#172e49" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round">'+
 '<path d="M15 54V67H31M49 67H68M15 30V13H31M49 13H68'+right+'"/>'+
 '<circle cx="15" cy="42" r="12"/><path d="m10 37 10 10m0-10-10 10"/>'+
 '<path d="M31 67h4m10 0h4M35 56v22m10-17v12'+lever+'"/>'+
 '<circle cx="31" cy="13" r="1.8"/><circle cx="49" cy="13" r="1.8"/></g>';
}
const objects={
 'devre-üst-kapalı':['Üstteki anahtar kapalı',circuit(0),'circuit'],
 'devre-üst-açık':['Üstteki anahtar açık',circuit(0,'switch'),'circuit'],
 'devre-sol-kapalı':['Soldaki anahtar kapalı',circuit(270),'circuit'],
 'devre-sol-açık':['Soldaki anahtar açık',circuit(270,'switch'),'circuit'],
 'devre-alt-kapalı':['Alttaki anahtar kapalı',circuit(180),'circuit'],
 'devre-alt-açık':['Alttaki anahtar açık',circuit(180,'switch'),'circuit'],
 'devre-sağ-sağlam':['Sağda kapalı anahtar, kablo sağlam',circuit(90),'circuit'],
 'devre-sağ-kopuk':['Sağda kapalı anahtar, alttaki kablo kopuk',circuit(90,'wire'),'circuit'],
 'güneş':['Güneş','<g fill="#ffd965" stroke="#f4a247" stroke-width="3"><path d="M40 3v10m0 54v10M3 40h10m54 0h10M14 14l7 7m38 38 7 7m0-52-7 7M21 59l-7 7" stroke-linecap="round"/><circle cx="40" cy="40" r="24"/></g><circle cx="32" cy="31" r="7" fill="#fff1a6" opacity=".75"/>'],
 'dünya':['Dünya','<circle cx="40" cy="40" r="30" fill="#5bb9fc" stroke="#15568d" stroke-width="3"/><path fill="#75cf83" d="M16 27l12-11 12 5-2 8 10 9-12 4-8-8-7 4-5-2zm21 17 15 2 2 12-8 10-9-9zm29-23 4 13-6 7-8-4-4-7 7-10z"/><path fill="none" stroke="#cff7ff" stroke-width="2" stroke-linecap="round" d="M17 39c0-9 4-14 8-17M54 61l6-5"/>'],
 'ay':['Ay','<circle cx="40" cy="40" r="29" fill="#d9e1ef" stroke="#7c8ba6" stroke-width="3"/><g fill="#9daac0" stroke="#c3ccdb" stroke-width="2"><circle cx="26" cy="28" r="8"/><circle cx="48" cy="47" r="10"/><circle cx="54" cy="24" r="5"/><circle cx="29" cy="57" r="4"/></g><path d="M18 46a23 23 0 0 1 7-24" fill="none" stroke="#f6fbff" stroke-width="2" stroke-linecap="round"/>'],
 'satürn':['Satürn','<ellipse cx="40" cy="40" rx="36" ry="11" fill="none" stroke="#8972b1" stroke-width="7" transform="rotate(-21 40 40)"/><circle cx="40" cy="40" r="21" fill="#ecc584" stroke="#ab7658" stroke-width="2"/><path d="M21 34q19 4 38-3M21 44q20 4 39-4" fill="none" stroke="#cf9a61" stroke-width="3"/><path d="M8 53q8 10 39-1 22-8 29-20" fill="none" stroke="#f1ddaf" stroke-width="5" stroke-linecap="round"/>'],
 'mars':['Mars','<circle cx="40" cy="40" r="29" fill="#df8061" stroke="#9b483d" stroke-width="3"/><path fill="#a9564b" d="M14 38q9-14 21-8l12-10 12 6-6 9-14 7-6 11-13-1zm27 18q13-11 22-12l3 10-8 10-13 2z"/><path d="M25 24q12-9 26-4" fill="none" stroke="#ffbd96" stroke-width="4" stroke-linecap="round"/>'],
 'jüpiter':['Jüpiter','<circle cx="40" cy="40" r="28" fill="#e6bd9a" stroke="#9b6155" stroke-width="3"/><path d="M18 24q24 8 44 0M13 37q18-10 54 2M14 48q27 8 52 0M21 59q17-6 37 1" fill="none" stroke="#b97962" stroke-width="5"/><ellipse cx="52" cy="48" rx="10" ry="5" fill="#d17c67" stroke="#844e50" stroke-width="2"/>'],
 'tahterevalli':['Tahterevalli','<path d="M5 66h70" stroke="#546577" stroke-width="3" stroke-linecap="round"/><path d="m27 65 13-25 13 25" fill="#ffc566" stroke="#34445c" stroke-width="3" stroke-linejoin="round"/><path d="m10 52 61-20" stroke="#36465c" stroke-width="11" stroke-linecap="round"/><path d="m10 50 61-20" stroke="#f38165" stroke-width="6" stroke-linecap="round"/><path d="M13 47 10 37m55-2-3-10" stroke="#34445c" stroke-width="4" stroke-linecap="round"/><circle cx="40" cy="41" r="4" fill="#fff0a8" stroke="#34445c" stroke-width="2"/>'],
 'makas':['Makas','<g stroke="#34445c" stroke-width="3" stroke-linejoin="round"><path d="M33 47 62 13q8 10-7 25L43 51Z" fill="#b9d3e0"/><path d="M44 45 16 15q-9 9 6 26L35 54Z" fill="#e6f1f5"/><path d="m35 51-8 10m15-10 9 9" fill="none" stroke-width="8"/><circle cx="39" cy="48" r="5" fill="#ffcb6e"/><circle cx="23" cy="64" r="11" fill="#ff8267"/><circle cx="55" cy="64" r="11" fill="#ff8267"/><circle cx="23" cy="64" r="5" fill="#f8fafd"/><circle cx="55" cy="64" r="5" fill="#f8fafd"/></g>'],
 'levye':['Levye','<path d="M14 66h53" stroke="#546577" stroke-width="3" stroke-linecap="round"/><path d="m28 60 13-22 12 14-7 10Z" fill="#ffc56b" stroke="#34445c" stroke-width="3"/><path d="M9 47q-7 8 2 11l7-1 50-31q9-5 5-12" fill="none" stroke="#34445c" stroke-width="9" stroke-linecap="round"/><path d="m21 54 47-30q9-5 5-10" fill="none" stroke="#f0795f" stroke-width="5" stroke-linecap="round"/><path d="M13 17h21v28H13z" fill="#8ac5c2" stroke="#34445c" stroke-width="3"/>'],
 'sabit makara':['Sabit makara','<path d="M12 8h56m-28 0v11" stroke="#34445c" stroke-width="5" stroke-linecap="round"/><path d="M24 53V35a16 16 0 0 1 32 0v31" fill="none" stroke="#765b47" stroke-width="5" stroke-linecap="round"/><circle cx="40" cy="35" r="13" fill="#84c3d6" stroke="#34445c" stroke-width="3"/><circle cx="40" cy="35" r="5" fill="#fce084" stroke="#34445c" stroke-width="2"/><path d="M13 53h22v18H13z" fill="#f5b76a" stroke="#34445c" stroke-width="3"/>'],
 'vida':['Vida','<g transform="rotate(25 40 40)" stroke="#34445c" stroke-linejoin="round"><path d="M32 22h16v36l-8 12-8-12Z" fill="#91b9cc" stroke-width="3"/><path d="m31 31 20 6m-20 3 20 6m-20 3 20 6m-19 3 14 5" fill="none" stroke-width="3" stroke-linecap="round"/><path d="M24 12h32v13H24z" fill="#f5c577" stroke-width="3"/><path d="M32 17h16" stroke-width="3" stroke-linecap="round"/></g>'],
 'eğik düzlem':['Eğik düzlem','<path d="M8 65 70 28v37Z" fill="#90caba" stroke="#34445c" stroke-width="4" stroke-linejoin="round"/><path d="m16 58 46-27" stroke="#d5f0df" stroke-width="3" stroke-linecap="round"/><path d="m34 36 19-11 9 15-19 11Z" fill="#f8bd69" stroke="#34445c" stroke-width="3" stroke-linejoin="round"/><path d="M5 69h70" stroke="#546577" stroke-width="3" stroke-linecap="round"/>']
};
export function visualMoleAnswer(value){
 const match=/^\[görsel:([^\[\]]+)\]$/iu.exec(value.trim().normalize('NFC'));
 if(!match)return null;
 const key=match[1].trim().toLocaleLowerCase('tr');
 if(!Object.hasOwn(objects,key))return null;
 const [name,shape,kind]=objects[key];
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">'+shape+'</svg>';
 return {name,kind,src:'data:image/svg+xml,'+encodeURIComponent(svg)};
}
export const visualMoleName=value=>visualMoleAnswer(value)?.name??value;

export const moleVisualOptions=()=>Object.entries(objects).map(([key,[name]])=>({name,token:'[görsel:'+key+']'}));
