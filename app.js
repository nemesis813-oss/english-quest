import {evaluate} from './evaluate.js'
import {cards,chapters,modes} from './data.js'
import {fresh,summary,save,load,record,validate} from './store.js'
import * as audio from './speech.js'
const $=s=>document.querySelector(s),app=$('#app')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const icon=(i,size=22)=>`<svg aria-hidden="true" width="${size}" height="${size}"><use href="icons.svg#${i}"/></svg>`
const btn=(act,label,cls='',aria='')=>`<button data-do="${act}" class="${cls}" ${aria?'aria-label="'+aria+'"':''}>${label}</button>`
const bar=value=>`<div class="bar"><i style="width:${Math.min(100,value)}%"></i></div>`
const time=t=>t?t+'분':'무제한'
const number=n=>String(n).padStart(2,'0')
let s,volatile=false,screen='home',session,toastTimer,offline='준비 중',busy=false
function toast(msg){
 $('#notice').textContent=msg
 clearTimeout(toastTimer)
 toastTimer=setTimeout(()=>$('#notice').textContent='',3500)
}
async function persist(){
 try{await save(s)}catch{volatile=true;toast('기록 저장 실패 · 설정에서 백업하세요.')}
}
const tabs=[['home','House','홈'],['chapters','Map','챕터'],['review','BookOpen','복습'],['stats','ChartNoAxesColumn','성장'],['settings','Settings','설정']]
const symbols=['Headphones','AudioLines','Mic','MessagesSquare']
const options=[1,3,5,10,15,0]
const rates=()=>`<div class="choices">${[.75,1,1.2].map((r,i)=>btn('speed:'+i,['느리게','보통','빠르게'][i],s.rate===r?'active':'')).join('')}</div>`
const theme=()=>document.documentElement.dataset.theme=s.theme==='auto'?(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):s.theme
function render(page=screen){
 audio.release()
 busy=false
 screen=page
 theme()
 const {days,skills,xp,level}=summary(s)
 const today=days[new Date().toDateString()]||0
 const [title,sub]=chapters[s.week]
 const weak=Object.values(skills).filter(k=>k.streak<3).sort((a,b)=>a.due-b.due)
 const due=weak.filter(k=>k.due<=Date.now())
 const header=`<header><b class="brand"><img src="assets/180.png" alt="">English Quest</b>${btn('stats',icon('Zap',18)+' '+xp+' XP','xp')}</header>`
 const hero=`<section class="hero"><small>CHAPTER ${number(s.week+1)}</small><h1>${title}</h1><div>${sub}</div>${btn('start',icon('Play',17)+' '+time(s.time)+' 학습 시작','primary')}</section>`
 const times=`<div class="heading"><h3>학습 시간</h3><span>${['초단기 회화','듣고 따라 하기','상황별 회화','종합 학습','집중 학습','자유 연습'][options.indexOf(s.time)]}</span></div><div class="choices times">${options.map(t=>btn('time:'+t,time(t),t===s.time?'active':'')).join('')}</div>`
 const home=`${header}${hero}${times}<div class="heading"><h3>바로 연습</h3>${btn('review','복습 '+due.length+'개 '+icon('ChevronRight',15),'link')}</div>
 <div class="tiles">${modes.map((m,i)=>btn('mode:'+i,`<i class="badge c${i}">${icon(symbols[i],24)}</i>${m}${icon('ChevronRight',16)}`,'tile')).join('')}</div>
 <section class="panel goal"><div class="between"><b>${icon('Target',19)} 오늘의 목표</b><strong>${today} / 10문제</strong></div>${bar(today*10)}</section>`
 const list=chapters.map(([t,d],i)=>btn('chapter:'+i,`<em>${number(i+1)}</em><div>${t}<small>${d}</small></div>${icon(i===s.week?'CircleCheck':'ChevronRight')}`,'row '+(i===s.week?'current':''))).join('')
 const review=`<p>어려웠던 표현은 바로, 성공한 표현은 1일과 3일 뒤에 다시 연습해요.</p>${due.length?btn('due','복습 시작 · '+due.length+'개','primary full'):''}${weak.map(k=>btn('retry:'+k.id+','+k.mode,`<div>${cards[k.id].cue}<small>${modes[k.mode]} · ${k.due<=Date.now()?'지금 복습':new Date(k.due).toLocaleDateString('ko-KR')}</small></div>${icon('ChevronRight')}`,'row')).join('')||'<section class="panel">복습할 표현이 없어요. 오늘의 챕터를 시작해 보세요.</section>'}`
 const week=Array.from({length:7},(_,i)=>{let d=new Date();d.setDate(d.getDate()-6+i);return d})
 const stats=`<section class="panel"><small>LEVEL ${level}</small><h1>${xp} XP</h1>${bar(xp%100)}<p>다음 레벨까지 ${100-xp%100} XP</p></section><h3>최근 7일 · 완료한 문제</h3><div class="panel week">${week.map(d=>`<div>${'일월화수목금토'[d.getDay()]}<b>${days[d.toDateString()]||0}</b></div>`).join('')}</div><h3>훈련별 누적 성과</h3><section class="panel">${modes.map((m,i)=>{const a=s.events.filter(e=>e.mode===i);return `<div class="between"><b>${m}</b>${a.filter(e=>e.ok).length} / ${a.length}</div>`}).join('')}<p>듣기는 정답 수, 말하기는 평가 후 성공으로 기록한 수예요. 같은 문제를 바로 반복하면 XP가 추가되지 않아요.</p></section>`
 const settings=`<h3>화면 테마</h3><div class="choices">${['auto','light','dark'].map((v,i)=>btn('theme:'+v,['기기 설정','밝게','어둡게'][i],s.theme===v?'active':'')).join('')}</div>
 <h3>영어 목소리</h3><select id="voice" aria-label="영어 목소리"></select>${rates()}${btn('sample',icon('Volume2')+' 영어 음성 테스트','tile full')}<p id="status" role="status"></p>
 <h3>기기 상태</h3><section class="panel"><div>${navigator.standalone||matchMedia('(display-mode: standalone)').matches?'홈 화면 앱':'브라우저'} · ${isSecureContext?'보안 연결':'HTTPS 필요'}</div>
 <p>오프라인 캐시 · <span id="offline">${offline}</span><br>학습 기록 · ${volatile?'임시 저장':'IndexedDB'}<br>마이크 녹음 · ${audio.canRecord?'기능 감지':'사용 불가'}<br>음성 인식 · ${audio.Recognition?'기능 감지':'사용 불가'}</p>
 <p>기능 감지 후에도 권한이나 연결에 따라 실패할 수 있어요. 섀도잉에서 실제 녹음과 인식을 따로 확인하세요. 녹음은 문제를 떠나면 사라집니다.</p>${btn('diagnose','마이크와 인식 테스트 · 기록 제외','link')}</section>
 <h3>학습 기록</h3>${btn('backup',icon('Download')+' 백업 파일 저장','tile full')}${btn('import',icon('Upload')+' 백업에서 복원','tile full')}<input type="file" id="file" accept=".json,application/json" hidden><p>시간은 문제 수에 따른 예상치이며, 선택 챕터에서 다음 주제로 이어져요. 학습 기록은 이 기기에만 남아요. 앱을 삭제하거나 다른 환경으로 옮기기 전에 백업하세요.</p>`
 app.innerHTML=(volatile?'<p>임시 모드 · 종료 전에 백업하세요.</p>':'')+(page==='home'?home:`<header><h2>${tabs.find(t=>t[0]===page)[2]}</h2>${btn('home',icon('X'),'','닫기')}</header>${({chapters:list,review,stats,settings})[page]}`)+`<nav>${tabs.map(([p,i,t])=>btn(p,icon(i)+t,page===p?'selected':'')).join('')}</nav>`
 if(page==='settings')voiceOptions()
 if(page!== 'home')window.scrollTo(0,0)
}
function voiceOptions(){
 if($('#voice'))$('#voice').innerHTML='<option value="">자동 선택 · 기기 음성 우선</option>'+audio.voices().map(v=>`<option value="${esc(v.name)}" ${s.voice===v.name?'selected':''}>${esc(v.name)} (${esc(v.lang)})${v.localService?' · 로컬':''}</option>`).join('')
}
window.speechSynthesis?.addEventListener('voiceschanged',voiceOptions)
function start(mode,custom){
 const {skills}=summary(s)
 const seq=s.time===3?[0,1]:s.time===5?[0,3,3,0,3,2,0,1,0,2]:[0,1,0,2,3,0,1,2,0,3]
 const length=s.time?2*s.time:Infinity
 let pool=cards.slice(s.week*3).concat(cards.slice(0,s.week*3))
 const queue=[]
 for(let i=0;i<36;i++){
  const c=pool[i]
  const list=mode!=null?[mode]:[...new Set(seq)]
  for(const m of list){
   const k=skills[c.id+'/'+m]
   if(!k||k.due<=Date.now()&&k.streak<3)queue.push({id:c.id,mode:m})
  }
 }
 const plan=[]
 for(let i=0;queue.length;i++){
  const idx=queue.findIndex(x=>x.mode===seq[i%seq.length]&&x.id!==plan.at(-1)?.id)
  plan.push(queue.splice(idx<0?0:idx,1)[0])
 }
 if(!custom&&!plan.length)return toast('오늘의 복습을 마쳤어요. 복습 탭에서 직접 골라 보세요.')
 session={plan:custom||plan,pos:0,total:custom?custom.length:length===Infinity?Infinity:Math.min(length,plan.length),xp:0}
 screen='lesson'
 question()
}
function task(){return session.plan[session.pos%session.plan.length]}
function status(t){if($('#status'))$('#status').textContent=t}
function question(){
 audio.release();busy=false
 const {pos,total}=session,{id,mode:m}=task(),c=cards[id]
 const choices=[c,...cards.filter(x=>x.week===c.week&&x.id!==c.id)]
 for(let i=2;i>0;i--){const j=Math.floor(Math.random()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]]}
 const line=m===1?c.a:c.q
 const test=task().test
 const top=`<header>${btn('exit',icon('X'),'','나가기')}${bar(total===Infinity?0:100*pos/total)}<b>${pos+1} / ${total===Infinity?'∞':total}</b></header>`
 const listen=`${btn('play',icon('Volume2',32),'round','영어 재생')}${rates()}${btn('reveal','영어 자막 보기','link')}<h2 id="caption" lang="en" hidden>${line}</h2>`
 const example=`<div id="answers" hidden><small>응답 예시</small><h3 lang="en">${c.a}</h3><p lang="en">${c.b}</p>${btn('model',icon('Volume2',18)+' 예시 듣기','link')}</div>`
 const talk=`${m===3?btn('hint','상황 힌트','link')+'<p id="hint" hidden>'+c.cue+'</p>':''}
 ${audio.Recognition?btn('recognize',icon('Mic',26)+' 말하고 평가받기','primary full speech')+'<p class="privacy">기기 음성 인식 서비스가 서버로 음성을 보낼 수 있어요.</p>':'<p>음성 인식 미지원 · 키보드 받아쓰기나 직접 입력을 이용하세요.</p>'}
 <div role="status" id="heard"></div>
 <div id="response" ${audio.Recognition?'hidden':''}>
 <label for="answer">내 답변 · 잘못 들린 부분을 고칠 수 있어요</label>
 <textarea rows="2" maxlength="600" id="answer" lang="en" placeholder="영어로 답하기" aria-label="영어 답변"></textarea>
 ${btn('evaluate','입력한 답변 평가','tile full')}
 <div id="compare" aria-live="polite"></div></div>
 ${btn('type','직접 입력하기','link')}
 <div id="recorder">${audio.canRecord?btn('record',icon('Mic',20)+' 녹음해서 듣기','tile full','녹음 시작'):'녹음 미지원 · 소리 내어 읽거나 입력하세요.'}
 <div id="recText">${audio.canRecord?'내 목소리 비교용 · 최대 30초 · 자동 평가 제외':''}</div>
 <audio controls hidden playsinline></audio></div>
 ${btn('show','예시와 비교하기','link')}${example}
 <div id="grade" hidden><p>직접 판정해서 다음으로</p><div class="choices">${btn('grade:0','복습에 추가')}${btn('grade:1','말했어요','active')}</div></div>`
 app.innerHTML=`<article>${top}<small>${test?'기기 테스트 · 학습 기록 제외':modes[m]+' · '+chapters[c.week][0]}</small><h2>${['어떤 뜻으로 말했나요?','듣고 따라 말해 보세요',c.cue,'미아에게 대답해 보세요'][m]}</h2>
 <section class="panel focus">${m===2?'':listen}<div id="status" role="status"></div>${test?'<p>말하고 평가받기와 녹음해서 듣기를 각각 확인하세요.</p>':''}${m===0?choices.map(x=>btn('pick:'+x.id,x.meaning,'tile full')).join('')+'<div id="feedback"></div>':talk}</section></article>`
 window.scrollTo(0,0)
 if(m&& !audio.Recognition)$('[data-do=type]').hidden=true
 if(test){
  $('[data-do=show]').outerHTML=btn('exit','점검 마치기','primary full')
 }
 if(m!==2)audio.speak(line,s,status)
}
function grade(ok){
 const {id,mode}=task()
 session.xp+=record(s,id,mode,ok)
 persist()
 session.pos++
 if(session.pos<session.total)return question()
 finish()
}
function finish(){
 audio.release()
 app.innerHTML=`<article><section class="panel focus"><i class="badge c2">${icon('Trophy',30)}</i><h1>오늘도 해냈어요!</h1><p>${session.pos}문제 완료 · +${session.xp} XP</p>${btn('home','홈으로','primary full')}${btn('review','복습 목록 보기','link')}</section></article>`
 screen='result'
}
function lock(value){
 busy=value
 if($('#answer'))$('#answer').disabled=value
 if($('audio'))$('audio').controls=!value
 for(const b of app.querySelectorAll('button'))b.disabled=value&&!['exit','stop','cancel'].includes(b.dataset.do)
}
function resetMic(){
 const b=$('#recorder button')
 if(b){b.dataset.do='record';b.innerHTML=icon('Mic',20)+' 녹음해서 듣기';b.setAttribute('aria-label','녹음 시작');b.classList.remove('live');$('#recText').textContent='내 목소리 비교용 · 최대 30초 · 자동 평가 제외'}
 const a=$('[data-do=cancel]')
 if(a){$('#response').hidden=false;a.dataset.do='recognize';a.innerHTML=icon('Mic',26)+' 말하고 평가받기'}
 lock(false)
}
function editAnswer(){
 $('#response').hidden=false
 $('[data-do=type]').hidden=true
 $('#compare').textContent=''
 $('#grade').hidden=true
 $('[data-do=evaluate]').hidden=false
}
function compare(){
 const {id,mode,test}=task()
 const result=evaluate(cards[id],mode,$('#answer').value)
 const next=test||result.ok===null?'':btn('grade:'+Number(result.ok),result.ok?'성공 기록 후 다음':'복습에 추가하고 다음','primary full')
 $('#compare').innerHTML=`<section class="assessment ${result.ok?'pass':''}"><b>${esc(result.title)}</b><p>${esc(result.detail)}</p><small>인식문·입력문 기준 규칙 평가예요. 발음은 평가하지 않아요.</small>${next}</section>`
 $('[data-do=evaluate]').hidden=true
 $('#answers').hidden=false
 $('#grade').hidden=!!test
 if($('[data-do=show]'))$('[data-do=show]').hidden=true
 $('#response').scrollIntoView({block:'nearest'})
}
app.oninput=e=>{if(e.target.id==='answer'){editAnswer();$('#heard').textContent=''}}
app.onchange=async e=>{
 const f=e.target
 if(f.id==='voice'){s.voice=f.value;persist()}
 if(f.id!=='file'||!f.files.length)return
 try{
  const file=f.files[0]
  if(file.size>20000000)throw Error()
  const data=validate(JSON.parse(await file.text()),cards.length)
  if(!confirm('현재 기록을 백업의 '+data.events.length+'개 기록으로 교체할까요?'))return
  await save(data)
  s=data;render('settings');toast('복원 완료')
 }catch{toast('복원 실패 · 백업 파일과 저장 공간을 확인하세요.')}finally{f.value=''}
}
app.onclick=async e=>{
 const b=e.target.closest('button')
 if(!b)return
 const [action,v]=b.dataset.do.split(':'), n=Number(v)
 if(tabs.some(([p])=>p===action)){window.scrollTo(0,0);return render(action)}
 switch(action){
 case 'time':s.time=n;persist();return render()
 case 'theme':s.theme=v;persist();return render()
 case 'chapter':s.week=n;await persist();if(screen==='chapters'){window.scrollTo(0,0);render('home')}return
 case 'diagnose':return start(null,[{id:0,mode:1,test:true}])
 case 'mode':return start(n)
 case 'start':return start()
 case 'retry':{const [id,mode]=v.split(',').map(Number);return start(null,[{id,mode}])}
 case 'due':return start(null,Object.values(summary(s).skills).filter(e=>e.streak<3&&e.due<=Date.now()).sort((a,b)=>a.due-b.due))
 case 'speed':
  s.rate=[.75,1,1.2][n];persist()
  b.parentNode.outerHTML=rates()
  if(screen==='lesson')return $('[data-do=play]')?.click()
  return
 case 'sample':return audio.speak("Hi, I'm Mia. Let's practice together!",s,status)
 case 'backup':{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}))
  a.download='EnglishQuest-'+Date.now()+'.json';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);return
 }
 case 'import':return $('#file').click()
 case 'exit':if(task()?.test)return render('settings');return session.pos?finish():render('home')
 }
 const {id,mode}=task(),c=cards[id]
 switch(action){
 case 'play':case 'model':return audio.speak(action==='model'||mode===1?c.a:c.q,s,status)
 case 'reveal':$('#caption').hidden=false;b.hidden=true;return
 case 'hint':$('#hint').hidden=false;b.hidden=true;return
 case 'pick':{
  const ok=n===id
  for(const x of app.querySelectorAll('[data-do^="pick"]')){
   x.disabled=true
   if(x.dataset.do==='pick:'+id)x.classList.add('correct')
   else if(x===b)x.classList.add('wrong')
  }
  $('#feedback').innerHTML=`<p>${ok?'정답이에요!':'다시 들어 보세요. 정답은 ‘'+c.meaning+'’입니다.'}</p>${btn('grade:'+Number(ok),'다음','primary full')}`
  return
 }
 case 'record':
  lock(true);$('#recText').textContent='마이크 권한 확인 중…';status('')
  return audio.capture(()=>{
   b.dataset.do='stop';b.disabled=false;b.setAttribute('aria-label','녹음 중지');b.innerHTML=icon('Square',22)+' 녹음 중지';b.classList.add('live');$('#recText').textContent='녹음 중 · 눌러서 중지'
  },url=>{
   resetMic()
   if(!url)return status('녹음 실패 · 마이크 권한을 확인하거나 직접 입력하세요.')
   $('audio').src=url;$('audio').hidden=false
   status('녹음 완료 · 내 목소리를 들어 보세요.')
  })
 case 'stop':return audio.stopRecording()
 case 'type':editAnswer();return $('#answer').focus()
 case 'evaluate':$('#answer').blur();return compare()
 case 'recognize':
  editAnswer()
  $('#answer').value=''
  $('#response').hidden=true
  $('#answers').hidden=true
  if($('[data-do=show]'))$('[data-do=show]').hidden=false
  $('#heard').textContent=''
  status('')
  b.dataset.do='cancel';b.textContent='듣는 중… 취소';lock(true)
  return audio.recognize(value=>{
   resetMic()
   editAnswer()
   if(value){
    $('#answer').value=value
    $('#heard').textContent='음성 인식 완료'
    b.innerHTML=icon('Mic',26)+' 다시 말하고 평가받기'
    compare()
   }else{
    $('#heard').textContent='인식하지 못했어요. 다시 말하거나 아래에 입력하세요.'
   }
  })
 case 'cancel':audio.silence();return resetMic()
 case 'show':b.hidden=true;$('#answers').hidden=false;$('#grade').hidden=false;$('#grade').scrollIntoView({block:'nearest'});return
 case 'grade':return grade(!!n)
 }
}
function pause(){
 audio.silence()
 if(busy){resetMic();status('화면을 벗어나 마이크를 껐어요. 다시 시작하세요.')}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('pagehide',pause)
app.addEventListener('play',e=>{if(e.target.tagName==='AUDIO')window.speechSynthesis?.cancel()},true)
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{if(s)theme()})
async function init(){
 try{s=await load()}catch{s=fresh();volatile=true}
 render()
 try{
  await navigator.serviceWorker.register('./sw.js')
  await navigator.serviceWorker.ready
  offline='준비 완료'
 }catch{offline='사용 불가'}
 if($('#offline'))$('#offline').textContent=offline
}
init()
