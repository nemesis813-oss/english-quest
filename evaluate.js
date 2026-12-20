// [guided targets, optional conversational alternative]. Each target is a hint + word pattern.
const intro='my name is [a-z]+|i am (?!from |happy |glad |fine |good |a |not |hungry|tired|sorry|busy|here|okay|ok )[a-z]+|call me [a-z]+|this is [a-z]+'
const rules=[
 [['이름 소개 (My name is …)',intro],['반가운 인사 (Nice to meet you)', '(nice|great|pleased|lovely|good|glad|happy|pleasure) (to )?(meet|see|meeting) you']],
 [['출신지 (Korea)','(south )?korea(n)?'],['출신 표현 (I’m from …)','from|grew up in|born in|i am (south )?korean']],
 [['게임','games?|gaming|playstation|xbox'],['즐겨 하는 활동','play(ing)?|like|enjoy|love|into|hobby|free time']],
 [['라테','lattes?'],['따뜻하게 (hot)','hot|warm'],['주문 표현','please|can i|could i|may i|would like|i will (take|have)|get me|want|could you']],
 [['중간 크기','medium|regular|grande|mid size']],
 [['포장','to go|take ?away|take ?out|take (it|this) with me|carry out']],
 [['검은색','black'],['셔츠','(t )?shirts?']],
 [['피팅룸 또는 입어 보기','(fitting|changing|dressing) rooms?|try .+ on|try on'],['위치 묻기','where|which way|how (can|do) i|location']],
 [['카드 결제','cards?|credit|debit']],
 [['근무 일정','shifts?|work(ing)? (hours|schedule)|work'],['일정에 따라 달라짐','depends?|var(y|ies)|changes?|different|depending']],
 [['음악','music|songs?|playlist'],['듣기','listen(ing)?|put on|play']],
 [['가끔','sometimes|occasionally|once in a while|now and then|at times'],['친구와 함께','friends?|budd(y|ies)|mates?']],
 [['기차역','station|train terminal']],
 [['걷기','walk(ing)?|on foot']],
 [['은행','bank'],['왼쪽','left'],['길 확인','turn|take|go|make|should|do i|is it']],
 [['휴가','vacation|holiday|tourism|sightseeing|leisure|pleasure']],
 [['5일','five days?|five day trip']],
 [['김 씨 성','kim'],['예약 명의','under|name|reservation|book(ed|ing)']],
 [['오전','mornings?|before (lunch|noon)'],['가능 시간 한정','only|just|except|cannot do the afternoon|not (in )?the afternoon']],
 [['점심 후','after (our |a |my )?lunch|after we eat']],
 [['보내기','send|email|share|forward'],['바로','now|right away|immediately|in a (minute|second)|straight away']],
 [['집','home|my place'],['쉰 경험','rested|relaxed|took it easy|chilled|slept|unwound']],
 [['영화','movie|film'],['재미있었다는 표현','funny|great|fun|good|interesting|hilarious|amazing|entertaining|comedy'],['과거 표현','watched|saw|was|enjoyed|did']],
 [['결말','ending|end|finale|twist'],['놀라움','surpris(e|ed|ing)|unexpected|shocking|shocked|did not (see|expect)|blew me away']],
 [['저녁','evening|night|after (six|dinner|work)']],
 [['역','station'],['역 앞','in front of|outside|entrance']],
 [['7시 반 또는 30분 뒤','seven thirty|half past seven|half an hour|thirty minutes|nineteen thirty']],
 [['설렘','excited|looking forward|thrilled|exciting'],['긴장','nervous|anxious|worried|scared|butterflies']],
 [['바다','sea|beach|ocean|coast']],
 [['파도 소리','waves?|sound of the (ocean|sea)'],['편안함','relax(ing|ed)?|calm(ing|s)?|peaceful|sooth(ing|es)|at peace']],
 [['에어컨','air (condition(er|ing)|con)|ac|a c'],['고장','broken|not (working|cooling|work)|stopped working|does not (work|cool)|malfunctioning|out of order|will not (work|turn on)']],
 [['어젯밤','last night|yesterday (night|evening)']],
 [['조용한','quiet(er)?|less noisy|away from (the )?noise'],['방','room|one']],
 [['친구','friends?|buddy|mate'],['방문','visit(ing)?|see(ing)?|meet(ing)?|catch up']],
 [['아직','not yet|have not|no|not really'],['추천 요청','recommend(ations)?|suggest(ions)?|where should|what should|any ideas|where can']],
 [['시장','markets?'],['현지 음식','local (food|dishes|cuisine|snacks|specialties)|street food|local delicacies'],['가정 표현 (I’d …)','would|could|might']]
]
// Open questions do not require the particular choice in the Korean example.
const open=[
 intro,'from [a-z]+|i am (korean|american|japanese|chinese|canadian|british)',
 'i (enjoy|love|like|play|read|watch|go|cook|run|swim|paint|listen to|am into) .+|reading|gaming|swimming',
 '(i would like|can i (have|get)|could i (have|get)|i will (take|have)) (a |an |some |the )?[a-z]+|tea|coffee|water|espresso|cappuccino|latte|sandwich',
 'small|large|tall|venti|extra large','for here|eat in|dine in|here please',
 'just (looking|browsing)|looking for .+|do you (sell|have) .+',
 'yes|no thanks|no thank you|sure|i would love to','cash|apple pay|google pay|with my phone',
 'at (one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|[0-9]+)|around [a-z0-9]+|at noon',
 'i (watch|take|play|read|cook|go|rest|sleep|relax|work out|exercise|meditate|listen to)',
 'yes|never|sometimes|often|i do not|not really|rarely',
 'going to .+|headed (to|for) .+|airport|hotel|home|downtown','bus|both|either',
 'yes|no|i can see|i cannot see','business|work|visiting .+|study|conference',
 '(a|an|[a-z0-9]+) (days?|weeks?|months?|nights?)|until .+','yes|no|i do|i have a booking',
 'sure|yes|sorry|i can|i cannot|not available','tomorrow|after work|at [a-z0-9]+|morning|afternoon|later today',
 'yes|sure|of course|no problem|i will send|sorry','it was .+|great|good|fine|busy|i went .+',
 'yes|no|i (watched|saw) .+','acting|story|actors|music|characters|plot|ending',
 'yes|no|i am (free|busy|available)|afternoon|morning','at (the |a |my )?[a-z]+|outside .+|in front of .+',
 'yes|sure|no|sounds good|works for me|perfect','excited|happy|worried|nervous|scared|thrilled|looking forward',
 'mountains?|both|neither','because .+|i (like|love|enjoy) .+|beautiful|peaceful',
 'no|noisy|dirty|leak(ing)?|too (hot|cold)|broken|does not work|not working',
 'today|yesterday|this morning|ago|at [a-z0-9]+','yes|no|sure|fine|great|i would prefer .+',
 'work|business|vacation|holiday|conference|tourism|visiting .+','yes|no|not yet|i (went|visited|have seen) .+',
 'i (would|might|could) (go|visit|try|eat|sleep|walk|shop|read|explore|see|play|take|relax|spend|stay)'
]
function normalize(text){
 return text.slice(0,600).toLowerCase().replace(/[’‘]/g,"'").replace(/\b(7|19):30\b/g,'seven thirty')
 .replace(/\b30\b/g,'thirty').replace(/\b5\b/g,'five').replace(/\b7\b/g,'seven')
 .replace(/\bi'?m\b/g,'i am').replace(/\bi'd\b/g,'i would').replace(/\bi'll\b/g,'i will')
 .replace(/\bi've\b/g,'i have').replace(/\bit's\b/g,'it is').replace(/\bcan'?t\b/g,'cannot')
 .replace(/\bwon'?t\b/g,'will not').replace(/n['’]t\b/g,' not')
 .replace(/[^a-z0-9]+/g,' ').trim()
}
function shadow(actual,target){
 const a=actual.split(' '),b=target.split(' ')
 // Longest ordered match. Separate extra recognizer tokens from missing target words.
 const dp=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0))
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)
  dp[i][j]=a[i-1]===b[j-1]?dp[i-1][j-1]+1:Math.max(dp[i-1][j],dp[i][j-1])
 let i=a.length,j=b.length
 const missing=[],extra=[]
 while(i||j){
  if(i&&j&&a[i-1]===b[j-1]){i--;j--}
  else if(j&&(!i||dp[i][j-1]>=dp[i-1][j]))missing.unshift(b[--j])
  else extra.unshift(a[--i])
 }
 return {ok:actual===target,title:actual===target?'예시 순서대로 말했어요':'다시 들어 볼 부분이 있어요',
 detail:['순서가 맞은 단어 '+dp[a.length][b.length]+' / '+b.length,
 missing.length?'빠지거나 순서가 다른 단어 · '+missing.join(' '):'',
 extra.length?'추가로 인식된 단어 · '+extra.join(' '):''].filter(Boolean).join('\n')}
}
const fixes=[
 [/\bi from\b/,'출신을 말할 때 I’m from …처럼 am을 넣어 보세요.'],
 [/\bi am come from\b/,'I come from … 또는 I’m from … 중 하나만 써 보세요.'],
 [/\b(i want|i would like|get|have|take) (hot |warm )?latte\b/,'한 잔이면 a hot latte처럼 a를 넣어 보세요.'],
 [/\bi (play|like|love) game\b/,'취미를 말할 때는 games처럼 복수형을 써 보세요.'],
 [/\blisten music\b/,'listen 뒤에 to를 넣어 listen to music이라고 해 보세요.'],
 [/\bi am agree\b/,'동의할 때는 I agree라고 해요.'],
 [/\bi am exciting\b/,'기대되는 내 기분은 I’m excited라고 말해요.'],
 [/\bfive day\b(?! trip)/,'5일은 five days로 말해요.']
]
export function evaluate(c,mode,answer){
 const t=normalize(answer)
 if(!/[a-z]/.test(t))return {ok:null,title:'영어 답변을 확인해 주세요',detail:'직접 입력하거나 다시 말해 보세요.'}
 if(mode===1)return shadow(t,normalize(c.a))
 const has=pattern=>new RegExp('\\b(?:'+pattern+')\\b').test(t)
 const targets=rules[c.id]
 const missing=targets.filter(([,p])=>!has(p))
 const exact=[c.a,c.b].some(x=>normalize(x)===t)
 const fix=fixes.find(([re])=>re.test(t))?.[1]
 const uncertain=has('never|cannot|not|no|instead of|without|anything but|hate|do not')&&
  !(c.id===29&&has('not working|does not work|not cooling|will not turn on')&&!has('not broken'))&&
  !(c.id===34&&has('not yet|have not|no'))&&!(c.id===18&&has('not in the afternoon'))
 if(t===normalize(c.q))return {ok:false,title:'질문을 그대로 말했어요',detail:'이번에는 내 입장에서 답해 보세요. '+c.cue}
 if(!exact&&uncertain)return {ok:null,title:'문맥을 확인해 주세요',detail:'부정이나 대조가 들어 있어 판단을 보류했어요. 예시와 비교한 뒤 직접 선택하세요.'}
 const alternative=mode===3&&has(open[c.id])
 if(!exact&&((c.id===3&&has('iced|cold')&&has('warm|hot'))||(c.id===4&&has('medium')&&has('large|small')))){
  return {ok:null,title:'선택을 확인해 주세요',detail:'서로 다른 조건이 함께 들렸어요. 원하는 조건 하나를 골라 다시 말해 보세요.'}
 }
 if(!exact&&missing.length&&!alternative){
  return {ok:mode===3?null:false,title:mode===3?'다른 표현일 수 있어요':'한 번 더 말해 볼까요?',
   detail:[mode===3?'답변 패턴을 찾지 못했어요. 예시의 핵심은 다음과 같아요.':'인식문에서 확인하지 못한 부분',...missing.map(([label])=>'· '+label),fix].filter(Boolean).join('\n')}
 }
 return {ok:true,title:fix?'뜻이 통해요. 한 곳만 다듬어 봐요':'답변의 핵심을 찾았어요',
  detail:[missing.length?'질문에 답하는 다른 표현을 찾았어요.':targets.map(([label])=>label.split(' (')[0]).join(' · '),fix].filter(Boolean).join('\n')}
}
