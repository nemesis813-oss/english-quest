const synth=window.speechSynthesis
export const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition
export const canRecord=!!(navigator.mediaDevices?.getUserMedia&&window.MediaRecorder)
export const voices=()=>synth?.getVoices().filter(v=>/^en[-_]/i.test(v.lang))||[]
let token=0,stream,rec,asr,url,timer,utterance
export function silence(){
 token++
 clearTimeout(timer)
 synth?.cancel()
 const active=asr
 asr=null
 if(active){
  active.onresult=active.onerror=active.onend=null
  try{active.abort()}catch{}
 }
 if(rec?.state==='recording')rec.stop()
 rec=null
 stream?.getTracks().forEach(t=>t.stop())
 stream=null
 document.querySelector('audio')?.pause()
}
export function release(){
 silence()
 if(url)URL.revokeObjectURL(url)
 url=null
}
export function speak(text,settings,status){
 silence()
 const id=token
 if(!synth||!window.SpeechSynthesisUtterance)return status('음성 합성 미지원 · 자막으로 연습하세요.')
 const u=utterance=new SpeechSynthesisUtterance(text)
 u.voice=voices().find(v=>v.name===settings.voice)||voices().find(v=>v.localService)||null
 u.lang=u.voice?.lang||'en-US'
 u.rate=settings.rate
 u.onstart=()=>{if(token===id){clearTimeout(timer);status('재생 중…')}}
 u.onend=()=>{if(token===id){clearTimeout(timer);status('재생 완료')}}
 u.onerror=()=>{if(token===id){clearTimeout(timer);status('재생 실패 · 자막을 열거나 영어 음성을 확인하세요.')}}
 timer=setTimeout(()=>{if(id===token)status('소리가 없으면 다시 재생하거나 자막을 열어 보세요.')},4000)
 try{synth.speak(u)}catch{u.onerror()}
}
export function stopRecording(){
 if(rec?.state==='recording')rec.stop()
 stream?.getTracks().forEach(t=>t.stop())
 clearTimeout(timer)
}
export async function capture(start,end){
 silence()
 const id=token
 try{
  const input=await navigator.mediaDevices.getUserMedia({audio:true})
  if(id!==token){input.getTracks().forEach(t=>t.stop());return}
  stream=input
  const chunks=[], r=rec=new MediaRecorder(input)
  r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
  r.onerror=()=>{if(id===token){silence();end(null)}}
  r.onstop=()=>{
   if(id!==token)return
   stopRecording()
   if(!chunks.length)return end(null)
   if(url)URL.revokeObjectURL(url)
   url=URL.createObjectURL(new Blob(chunks,{type:r.mimeType||chunks[0].type}))
   end(url)
  }
  r.start()
  timer=setTimeout(stopRecording,30000)
  start()
 }catch{if(id===token){silence();end(null)}}
}
export function recognize(done){
 silence()
 const id=token
 function finish(value){
  if(id!==token)return
  silence()
  done(value)
 }
 try{
  const r=asr=new Recognition()
  r.lang='en-US'
  r.onresult=e=>finish(e.results?.[0]?.[0]?.transcript?.trim()||'')
  r.onerror=r.onend=()=>finish('')
  timer=setTimeout(()=>finish(''),15000)
  r.start()
 }catch{finish('')}
}
