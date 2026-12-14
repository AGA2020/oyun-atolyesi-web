const objects={
 'güneş':['Güneş','<g fill="#ffd965" stroke="#f4a247" stroke-width="3"><path d="M40 3v10m0 54v10M3 40h10m54 0h10M14 14l7 7m38 38 7 7m0-52-7 7M21 59l-7 7" stroke-linecap="round"/><circle cx="40" cy="40" r="24"/></g><circle cx="32" cy="31" r="7" fill="#fff1a6" opacity=".75"/>'],
 'dünya':['Dünya','<circle cx="40" cy="40" r="30" fill="#5bb9fc" stroke="#15568d" stroke-width="3"/><path fill="#75cf83" d="M16 27l12-11 12 5-2 8 10 9-12 4-8-8-7 4-5-2zm21 17 15 2 2 12-8 10-9-9zm29-23 4 13-6 7-8-4-4-7 7-10z"/><path fill="none" stroke="#cff7ff" stroke-width="2" stroke-linecap="round" d="M17 39c0-9 4-14 8-17M54 61l6-5"/>'],
 'ay':['Ay','<circle cx="40" cy="40" r="29" fill="#d9e1ef" stroke="#7c8ba6" stroke-width="3"/><g fill="#9daac0" stroke="#c3ccdb" stroke-width="2"><circle cx="26" cy="28" r="8"/><circle cx="48" cy="47" r="10"/><circle cx="54" cy="24" r="5"/><circle cx="29" cy="57" r="4"/></g><path d="M18 46a23 23 0 0 1 7-24" fill="none" stroke="#f6fbff" stroke-width="2" stroke-linecap="round"/>'],
 'satürn':['Satürn','<ellipse cx="40" cy="40" rx="36" ry="11" fill="none" stroke="#8972b1" stroke-width="7" transform="rotate(-21 40 40)"/><circle cx="40" cy="40" r="21" fill="#ecc584" stroke="#ab7658" stroke-width="2"/><path d="M21 34q19 4 38-3M21 44q20 4 39-4" fill="none" stroke="#cf9a61" stroke-width="3"/><path d="M8 53q8 10 39-1 22-8 29-20" fill="none" stroke="#f1ddaf" stroke-width="5" stroke-linecap="round"/>'],
 'mars':['Mars','<circle cx="40" cy="40" r="29" fill="#df8061" stroke="#9b483d" stroke-width="3"/><path fill="#a9564b" d="M14 38q9-14 21-8l12-10 12 6-6 9-14 7-6 11-13-1zm27 18q13-11 22-12l3 10-8 10-13 2z"/><path d="M25 24q12-9 26-4" fill="none" stroke="#ffbd96" stroke-width="4" stroke-linecap="round"/>'],
 'jüpiter':['Jüpiter','<circle cx="40" cy="40" r="28" fill="#e6bd9a" stroke="#9b6155" stroke-width="3"/><path d="M18 24q24 8 44 0M13 37q18-10 54 2M14 48q27 8 52 0M21 59q17-6 37 1" fill="none" stroke="#b97962" stroke-width="5"/><ellipse cx="52" cy="48" rx="10" ry="5" fill="#d17c67" stroke="#844e50" stroke-width="2"/>']
};
export function visualMoleAnswer(value){
 const match=/^\[görsel:([^\[\]]+)\]$/iu.exec(value.trim().normalize('NFC'));
 if(!match)return null;
 const key=match[1].trim().toLocaleLowerCase('tr');
 if(!Object.hasOwn(objects,key))return null;
 const [name,shape]=objects[key];
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">'+shape+'</svg>';
 return {name,src:'data:image/svg+xml,'+encodeURIComponent(svg)};
}
export const visualMoleName=value=>visualMoleAnswer(value)?.name??value;
