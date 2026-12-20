export const fresh=()=>({version:1,week:0,time:5,theme:'auto',rate:1,voice:'',events:[]})
let db
export async function load(){
 db=await new Promise((ok,no)=>{
  const r=indexedDB.open('english-quest',1)
  r.onupgradeneeded=()=>r.result.createObjectStore('profile')
  r.onsuccess=()=>ok(r.result)
  r.onerror=()=>no(r.error)
 })
 return new Promise((ok,no)=>{
  const r=db.transaction('profile').objectStore('profile').get('self')
  r.onsuccess=()=>ok(r.result||fresh())
  r.onerror=()=>no(r.error)
 })
}
export function save(state){
 return new Promise((ok,no)=>{
  const tx=db.transaction('profile','readwrite')
  tx.oncomplete=ok
  tx.onabort=()=>no(tx.error)
  tx.objectStore('profile').put(state,'self')
 })
}
export function validate(s,count){
 const index=(v,n)=>Number.isInteger(v)&&v>=0&&v<n
 if(s?.version!==1||!index(s.week,count/3)||![1,3,5,10,15,0].includes(s.time)||!['auto','light','dark'].includes(s.theme)||![0.75,1,1.2].includes(s.rate)||typeof s.voice!=='string'||!Array.isArray(s.events)||!s.events.every(e=>e&&index(e.id,count)&&index(e.mode,4)&&Number.isSafeInteger(e.at)&&e.at>0&&e.at<=Date.now()+86400000&&typeof e.ok==='boolean'&&[0,2,10].includes(e.xp)))throw Error('backup')
 return s
}
export function summary(s){
 const skills={},days={},xp=s.events.reduce((total,e)=>{
  const k=e.id+'/'+e.mode
  const streak=e.ok?(skills[k]?.streak||0)+1:0
  skills[k]={...e,streak,due:e.at+[0,1,3,7,21][Math.min(4,streak)]*86400000}
  const day=new Date(e.at).toDateString()
  days[day]=(days[day]||0)+1
  return total+e.xp
 },0)
 return {xp,days,skills,level:1+Math.floor(xp/100)}
}
export function record(s,id,mode,ok){
 const last=summary(s).skills[id+'/'+mode],at=Date.now()
 const xp=ok?(!last?10:last.due<=at&&last.streak<3?2:0):0
 s.events.push({id,mode,ok,at,xp})
 return xp
}
