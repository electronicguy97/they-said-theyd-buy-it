// Run with Node and an installed Playwright + Chromium. No server or downloads.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {existsSync, mkdirSync, readFileSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import rules from './game.js'
import content from './items.js'
import shared from './words.js'
import {build,name as oneFile} from './build.mjs'

const {ITEMS,badges,emptyBook,stallItems,deal,begin,factIndex,onlyLeading,stamp,actions,advance,record,pack,unpack,tellings,nextDoorPlan}=rules
const {items}=content
const require=createRequire(import.meta.url)
const installed=['playwright','playwright-core'].find(name=>{try { return !!require.resolve(name) } catch {return false}})
assert(installed,'Install Playwright first: npm install --no-save playwright-core')
const {chromium}=require(installed)
const executablePath=[process.env.CHROME_PATH,chromium.executablePath(),
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium'].find(p=>p && existsSync(p))
const root=fileURLToPath(new URL('.',import.meta.url))
const url=new URL('index.html',import.meta.url).href
const builtUrl=new URL(encodeURIComponent(oneFile),import.meta.url).href
const started=Date.now()
const timeout=setTimeout(()=>{console.error('Test exceeded 150 seconds'); process.exit(1)},150000)
const orders=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]
// Truth, then the rolls for the queue and the festival. These are all the different days.
const days=[[0,true,false],[1,true,true],[1,true,false],[2,true,true],[2,true,false],[2,false,true],[2,false,false]]
const copy=g=>({...g,moves:g.moves.slice(),cards:g.cards.map(c=>({...c})),answers:g.answers.slice()})
const day=(n,[truth,queue,festival],more={})=>begin({...deal(n,emptyBook()),stall:[[0,truth],[1,truth],[2,truth]],queue,festival,...more})

// ---- Texts ----
function texts() {
  const walk=(value,path)=>{
    if(value===null) return
    if(typeof value==='string') return assert(value.trim() && !/undefined|\p{Extended_Pictographic}/u.test(value),path)
    if(Array.isArray(value) && value.length===2 && typeof value[0]==='string') {
      assert(!/[\uac00-\ud7a3]/.test(value[0]),path+' English'); assert(/[\uac00-\ud7a3]/.test(value[1]),path+' Korean')
    }
    for(const [k,v] of Object.entries(value)) walk(v,path+'.'+k)
  }
  walk(items,'items'); walk(shared,'words')
  assert.equal(items.length,ITEMS)
  const bare=s=>s.toLowerCase().replace(/[’']/g,"'").match(/[a-z']+/g).map(w=>w.replace(/'(ve|d|ll|m|s)$/,''))
  const free=new Set(['i','my','me','you','your','it','the','is','was','will','would','have','a'])
  // Verbs change with the speaker. Everything else must be in the question.
  const forms=[['left','leave'],['came','come'],['lost','lose'],['did','do'],['needs','need']]
  // Korean endings change too, so compare each word by its first syllable without the final consonant.
  const stem=w=>{const c=w.charCodeAt(0)-0xac00; return c-c%28}
  const koForms=[['줘','주'],['와요','오'],['쓰','써'],['동안','그동안'],['해요','있어야'],['뒀','둔'],['돼','되'],['써','쓰'],['썼','쓰'],['해','하'],['했','하'],['갔','가'],['지켜','지키'],['게','거']]
  const strange=[], ok=(good,message)=>{ if(!good) strange.push(message) }
  for(const item of items) for(let topic=0;topic<3;topic++) {
    const q=item.questions[topic]
    assert.equal(q.length,4)
    assert.notEqual(q[0][0],q[3][0]); assert.notEqual(q[0][1],q[3][1])
    for(const [en,ko] of q) assert(en.length<=62 && ko.length<=32,en)
    for(const level of [0,1]) {
      const [en,ko]=item.quotes[topic][level], [qen,qko]=q[level+1]
      const asked=bare(qen)
      for(const w of bare(en)) ok(free.has(w)||asked.includes(w)||asked.includes(w.replace(/ed$/,''))||asked.includes(w.replace(/d$/,''))||forms.some(([a,b])=>a===w&&asked.includes(b)),`${en}: "${w}" was not asked`)
      const askedKo=qko.match(/[\uac00-\ud7a3]+/g)
      for(const w of ko.match(/[\uac00-\ud7a3]+/g)) ok(w==='거예요' || askedKo.some(a=>stem(a)===stem(w))||
        koForms.some(([a,b])=>w.startsWith(a)&&askedKo.some(x=>x.startsWith(b))),`${ko}: "${w}" was not asked`)
    }
  }
  assert.deepEqual(strange,[],strange.join('\n'))
  // Tricks that need no reading. None may tell fact from leading much better than a coin.
  const tricks=[{
    shorter:s=>-s.length, longer:s=>s.length, asksWhat:s=>/^(when|what|how|who|where)\b/i.test(s), often:s=>/how often/i.test(s),
    still:s=>/\b(still|ever)\b/i.test(s), when:s=>/\b(last|week|month|lately|days|still|ever)\b/i.test(s), noComma:s=>!/,/.test(s),
    noTag:s=>!/, (right|then|wouldn't you|won't you)\?$/i.test(s), have:s=>/^(have|has|do|does|did)\b/i.test(s), noAgain:s=>!/again|always|for good|keep/i.test(s)
  },{
    shorter:s=>-s.length, longer:s=>s.length, noJyo:s=>!/죠\?$/.test(s), isseo:s=>/(있어요|있으세요|있나요|있었나요)\?$/.test(s), seyo:s=>/세요\?$/.test(s),
    asksWhat:s=>/(언제|어떻게|얼마|며칠|몇|뭘|뭐|누가|누구|왜)/.test(s), noAgain:s=>!/(또|계속|앞으로|언제든)/.test(s), when:s=>/(이번|지난|요즘|최근|마지막)/.test(s)
  }]
  let worst=0
  for(const l of [0,1]) for(const [name,f] of Object.entries(tricks[l])) {
    let right=0,n=0
    for(const item of items) for(const q of item.questions) for(const fact of [0,3]) for(const lead of [1,2]) {
      const a=Number(f(q[fact][l])), b=Number(f(q[lead][l]))
      right+=a>b?1:a===b?.5:0; n++
    }
    worst=Math.max(worst,right/n)
    assert(right/n<.7,`"${name}" tells ${Math.round(100*right/n)}% of ${l?'Korean':'English'} questions apart`)
  }
  console.log('Texts: 6 items in 2 languages, quotes use only asked words, best shortcut',Math.round(worst*100)+'%')
}

// ---- Rules ----
const wrong=[[null,'wanted','neighbor'],['rent',null,'neighbor'],['rent','refund',null]]
const must=[[null,2,1],[2,null,1],[1,1,null]]
let paths=0
const seenStamps=new Set(), firstDay=new Set()
function finish(g,blocked,gold) {
  assert.equal(g.phase,'end')
  assert.deepEqual(actions(g),[])
  const right=g.changed?'saved':blocked<2?['guess','half'][blocked]:gold?'fair':'piece'
  const expected=wrong[g.truth][g.decision]??right
  assert.equal(stamp(g),expected)
  const mark=rules.decisive(g), topic=g.cards[mark]?.topic
  const speaksAgainst=topic=>topic===1 ? (g.truth===2)!==(g.decision===2) : topic===2 ? (g.truth===0)!==(g.decision===0) : !g.queue && g.decision!==2
  if(g.day===1 && g.decision!==g.truth) {
    assert.notEqual(mark,0,'The first day blames the card nobody could avoid')
    if(mark<0) assert(!g.cards.slice(1).some(c=>speaksAgainst(c.topic)),'Another card could take the mark')
  }
  if(g.decision!==g.truth) assert(mark<0 ? g.day===1 : topic===1 ? (g.truth===2)!==(g.decision===2) : topic===2 ? (g.truth===0)!==(g.decision===0) : !g.queue && g.decision!==2,'Wrong card marked')
  else if(g.changed) assert.equal(mark,g.answers.at(-1).index,'The card that changed the decision settled it')
  else if(mark>=0) {
    // What was heard has to leave only one of the three, or the card teaches the wrong lesson.
    const fits=t=>g.heard.every(topic=>topic===1 ? (t===2)===(g.truth===2) : topic===2 ? (t===0)===(g.truth===0) : g.queue || t===2)
    assert(!g.cards[mark].leading && [0,1,2].filter(fits).length===1,'A card that settles nothing is marked')
  }
  seenStamps.add(expected)
  if(g.day===1) firstDay.add(expected)
  paths++
}
function night(g,blocked,gold) {
  const turn=g.answers.length, topic=g.objections[turn]
  for(const [action,i] of actions(g)) {
    assert.equal(action,'answer')
    const c=g.cards[i], a=copy(g)
    const against=topic===0 ? !g.queue : topic===1 ? (g.truth===2)!==(g.decision===2) : (g.truth===0)!==(g.decision===0)
    const ticket=c?.topic===0 && !g.queue && topic===1 && g.decision===2
    const expected=!c?'pass':c.leading?'cut':ticket?'lock':topic!==c.topic?'return':against?'flip':'lock'
    advance(a,'answer',i)
    assert.equal(a.answers[turn].result,expected)
    if(expected==='flip') for(const d of [0,1,2]) if(d!==g.decision) {
      const b=copy(a)
      advance(b,'change'); advance(b,'decide',d)
      finish(b,blocked,gold)
    }
    advance(a,'next')
    const total=blocked+Number(expected==='lock')
    if(turn) finish(a,total,gold)
    else night(a,total,gold)
  }
}
function ruleChecks() {
  for(const kind of days) for(const n of [1,4]) for(const order of orders) {
    if(n===1 && order[0]===0) continue
    for(let mask=0;mask<8;mask++) for(const nights of orders) for(const swap of [0,1]) {
      const g=day(n,kind,{order,night:nights,swap})
      advance(g,'item',0)
      // The first question of the game is a leading one, and the first day has no second chance.
      if(n===1 && !(mask&1)) continue
      const lead=i=>mask>>i&1
      for(let i=0;i<3;i++) { advance(g,'ask',lead(i)); advance(g,'next') }
      assert.equal(g.phase,'dusk')
      assert.deepEqual(g.cards.map(c=>Number(c.leading)),[0,1,2].map(lead))
      for(const d of [0,1,2]) {
        const a=copy(g)
        advance(a,'decide',d)
        const need=must[g.truth][d]
        assert.equal(new Set(a.objections).size,2)
        assert(need===null || a.objections.includes(need))
        assert(d!==2 || !a.objections.includes(0))
        if(n===1) assert.equal(a.objections[0],order[0],'The first night must ask about the first customer')
        night(a,0,mask>0)
      }
    }
  }
  assert.equal(seenStamps.size,9)
  assert(!firstDay.has('piece'),'The first day never earns a piece')
  // Every order of asking, asking again and choosing. Nothing is ever taken away.
  let noons=0
  for(const n of [1,4]) {
    const hands=new Set()
    const noon=(g,chosen)=>{
      if(g.phase==='dusk') { hands.add(g.cards.map(c=>Number(c.leading)).join('')); noons++ }
      assert(g.cards.length>=chosen)
      const list=actions(g)
      if(g.retry || n===1) assert(!list.some(([a])=>a==='again'),'Ask again works once a day')
      // Between "Ask again" and the question there is a way back to exactly where the player was.
      assert.equal(list.some(([a])=>a==='back'),g.moves.at(-1)?.[0]==='again')
      if(n===1 && !g.cards.length && g.phase==='ask') { assert(onlyLeading(g)); assert.deepEqual(list,[['ask',1]]) }
      else if(g.phase==='ask') assert.deepEqual(list.filter(([a])=>a==='ask'),[['ask',0],['ask',1]])
      for(const [a,v] of list) if(a!=='decide' && a!=='back') {
        const b=copy(g), before=b.cards.map(c=>c.leading)
        advance(b,a,v)
        if(a==='again') { const c=copy(b); advance(c,'back'); assert.deepEqual(c,g,'Back changes nothing') }
        if(a==='again' || a==='ask' && b.offer) assert.deepEqual(b.cards.map(c=>c.leading),before)
        if(a==='choose') assert.equal(b.cards[g.turn].leading,(v?g.offer:g.cards[g.turn]).leading)
        noon(b,g.cards.length)
      }
    }
    const g=day(n,days[0]); advance(g,'item',0); noon(g,0)
    assert.equal(hands.size,n===1?4:8,'Every hand is possible, but the first day keeps its gold')
  }
  // Three honest answers always settle the decision, and no single one tells all three truths apart.
  const by=new Map(), seen=[new Set(),new Set(),new Set()]
  for(const kind of days) {
    const g=day(4,kind); advance(g,'item',0)
    const ids=[0,1,2].map(i=>factIndex(g,i)), key=ids.join()
    assert(!by.has(key)||by.get(key)===g.truth); by.set(key,g.truth)
    ids.forEach(id=>seen[g.truth].add(id))
  }
  for(const topic of [[0,1],[2,3],[4,5,6]]) assert(topic.some(id=>seen.filter(s=>s.has(id)).length>1))
  assert.deepEqual([1,2,3,4,5,9].map(n=>deal(n,emptyBook()).hard.length),[0,1,2,3,3,3])
  console.log(`Rules: ${paths} nights and ${noons} noons played, all stamps`)
}

// Every one of the 18 Wednesdays from every kind of book.
function wednesdayChecks() {
  let farthest=0
  for(let kinds=0;kinds<3**ITEMS;kinds++) {
    const rank=[...Array(ITEMS).keys()].map(i=>Math.floor(kinds/3**i)%3)
    const goal=rank.findIndex(r=>r<2)
    if(goal<0) continue
    for(const truth of [0,1,2]) {
      const book=emptyBook()
      rank.forEach((r,i)=>{
        if(r) book.items.push(i)
        for(const d of [0,1,2]) if(r===2 || r===1 && !(i===goal ? d===truth : d===kinds%3)) book.wednesdays.push(i*3+d)
      })
      // The last day was the wanted pair, decided wrongly. That is the worst start.
      if(rank[goal]) Object.assign(book,{last:[goal,truth,(truth+1)%3],streak:2,used:[goal*3+truth]})
      let rounds=0
      for(;!book.wednesdays.includes(goal*3+truth);rounds++) {
        assert(rounds<400,'Unreachable Wednesday')
        const stall=stallItems(book), fresh=[...Array(ITEMS).keys()].filter(i=>!book.items.includes(i))
        assert.equal(new Set(stall.map(s=>s[0])).size,3)
        assert.equal(stall.filter(s=>fresh.includes(s[0])).length,Math.min(3,fresh.length),'New items come first')
        const slot=Math.max(0,stall.findIndex(s=>s[0]===goal))
        const g=begin({...deal(rounds+2,book),stall})
        advance(g,'item',slot)
        while(g.phase!=='end') advance(g,...(g.phase==='dusk'?['decide',g.truth]:actions(g)[0]))
        record(book,g)
      }
      farthest=Math.max(farthest,rounds)
    }
  }
  // A player who is always right, choosing something new, then whatever still misses a Wednesday.
  const totals=[]
  const chosen=[0,0,0]
  for(let k=0;k<400;k++) {
    const book=emptyBook(); let n=0
    while(book.wednesdays.length<18) {
      const g=begin(deal(++n,book))
      const fresh=g.stall.findIndex(([i])=>!book.items.includes(i))
      const missing=g.stall.findIndex(([i])=>[0,1,2].some(d=>!book.wednesdays.includes(i*3+d)))
      advance(g,'item',Math.max(0,fresh<0?missing:fresh))
      chosen[g.truth]++
      while(g.phase!=='end') advance(g,...(g.phase==='dusk'?['decide',g.truth]:actions(g)[0]))
      record(book,g)
      assert(n>6 || book.items.length===n,'Six new items in six days')
      assert(n<1000)
    }
    totals.push(n)
  }
  const total=chosen.reduce((a,b)=>a+b)
  for(const c of chosen) assert(Math.abs(c/total-1/3)<.05,'Truths are even')
  totals.sort((a,b)=>a-b)
  console.log(`Wednesdays: all 18 reachable from 728 kinds of book, all found after ${totals[200]} days (median, no mistakes)`)
}

function saveChecks() {
  for(let k=0;k<300;k++) {
    const book={...emptyBook(),day:1+k%5}
    let g=begin(deal(book.day,book))
    for(;;) {
      const back=unpack(pack(k%2,book,g))
      assert.deepEqual(back,{lang:k%2,book,g,owed:undefined})
      const list=actions(g)
      if(!list.length) break
      advance(g,...list[Math.floor(Math.random()*list.length)]); record(book,g)
    }
  }
  // Broken text must never throw and must always leave a day that can be finished.
  const book={...emptyBook(),day:3}, g=begin(deal(3,book))
  for(const [a,v] of [['item',1],['ask',1],['next',0],['ask',0],['next',0],['again',0],['ask',0],['next',0],['choose',1],['ask',0],['next',0],['decide',0],['answer',-1]]) { advance(g,a,v); record(book,g) }
  const text=pack(1,book,g)
  const junk=[null,'','{','null','5','[]','"x"','{}','{"book":7,"dealt":[],"moves":3}','{"dealt":{"day":1e300}}','{"dealt":{"day":-1}}']
  const values=[null,-1,99,1.5,'x',[],{},true,[[]],[null],[0,0,0]]
  const visit=(node,path)=>{
    if(node===null || typeof node!=='object') return
    for(const key of Object.keys(node)) {
      for(const value of values) { const c=JSON.parse(text); let at=c; for(const p of path) at=at[p]; at[key]=value; junk.push(JSON.stringify(c)) }
      const c=JSON.parse(text); let at=c; for(const p of path) at=at[p]; delete at[key]; junk.push(JSON.stringify(c))
      visit(node[key],[...path,key])
    }
  }
  visit(JSON.parse(text),[])
  for(let i=0;i<text.length;i+=7) junk.push(text.slice(0,i),text.slice(0,i)+'9'+text.slice(i+1))
  for(const bad of junk) {
    const {lang,book,g}=unpack(bad)
    assert(lang===0||lang===1)
    let steps=0
    while(actions(g).length) { advance(g,...actions(g).at(-1)); record(book,g); assert(++steps<40) }
    assert.equal(g.phase,'end')
    const next=begin(deal(g.day+1,book))
    assert.equal(next.stall.length,3)
    JSON.parse(pack(lang,book,next))
  }
  console.log(`Saves: every step of 300 days comes back, ${junk.length} damaged saves survived`)
}

// ---- Next door's plan ----
// The 24 plans once more, straight from the design: nothing gets in the way, "Did anyone pay?" does or "Will it go on?" does.
const planTable=['YYY GYY | YGY GGY | YYE GYE YYG GYG','YYE GYE | YNE GNE YGE GGE |','YNE YNG NNE NNG GNE GNG | YYE YYG GYE GYG |']
  .map(row=>row.split('|').map(list=>list.trim().split(' ').filter(Boolean)))
// Every plan with every item and every telling. Cards come in the order of the topics.
const everyPlan=()=>rules.planList.flatMap(plan=>items.flatMap((_,item)=>{
  const [a,b,c]=[...plan.marks].map((mark,topic)=>tellings(item,plan.decision,topic,mark))
  return a.flatMap(x=>b.flatMap(y=>c.map(z=>({...plan,item,cards:[x,y,z]}))))
}))
const cardText=(item,c)=>{
  const guess=shared.nextDoorWords.guesses[item][c.topic]
  return c.mark!=='G' ? items[item][c.second?'facts2':'facts'][c.fact] : typeof guess==='number' ? items[item].quotes[c.topic][guess] : guess
}
function nextDoorChecks() {
  assert.deepEqual(rules.plans,planTable)
  assert.equal(rules.planList.length,24)
  const kinds=['pass','heard','guess'], of=kind=>rules.planList.filter(plan=>rules.planKind(plan)===kind)
  assert.deepEqual(kinds.map(kind=>of(kind).length),[10,8,6])
  // What a shop, a cart and packing up need, and which cards therefore get in the way.
  for(const {decision,marks,answer} of rules.planList) {
    const [,paid,next]=marks, bad=[decision===2 ? paid==='Y' : paid!=='Y', decision===0 && next!=='Y']
    assert(!(bad[0] && bad[1]),marks+' has two answers')
    assert.equal(answer,bad[0]?1:bad[1]?2:-1,`${decision} ${marks}`)
  }
  const plans=everyPlan()
  for(const l of [0,1]) {
    const answers=new Map(); let clash=0
    for(const plan of plans) {
      const key=plan.decision+plan.cards.map(c=>cardText(plan.item,c)[l]).join('|')
      if(answers.has(key) && answers.get(key)!==plan.answer) clash++
      answers.set(key,plan.answer)
    }
    assert.equal(plans.length,933,'Plans in '+['English','Korean'][l]); assert.equal(answers.size,933,'Two plans look the same')
    assert.equal(clash,0,'The same decision and cards have two answers')
  }
  // A cartload needs something left to sell to.
  const hat=items.findIndex(item=>item.id==='hat')
  for(const {decision,item,cards:[,,next]} of plans) if(decision===1 && next.mark==='E') assert(next.fact===5 && !(item===hat && next.second))
  assert(plans.some(p=>p.decision===2 && p.item===hat && p.cards[2].fact===5 && p.cards[2].second) && plans.some(p=>p.cards[2].fact===6))
  // Facts keep their meaning: queue yes/no, paid yes/no, next month yes/no.
  for(const {cards,marks} of plans) cards.forEach((c,topic)=>{ assert.equal(c.topic,topic); assert.equal(c.mark,marks[topic]); if(c.mark!=='G') assert({Y:[[0],[2],[4]],N:[[1],[3],[]],E:[[],[],[5,6]]}[c.mark][topic].includes(c.fact)) })
  // The order of the draw: the kind of answer, the plan, the item, a telling for each card, the seats.
  const real=Math.random
  const draw=(rolls,seen,last)=>{
    let used=0
    Math.random=()=>rolls[used++] ?? 0
    try { return [nextDoorPlan(seen,last),used] } finally { Math.random=real }
  }
  const nth=(i,n)=>(i+.5)/n
  kinds.forEach((kind,k)=>of(kind).forEach((plan,p)=>[1,2,3,4,5].forEach((item,i)=>{
    const lists=[...plan.marks].map((mark,topic)=>tellings(item,plan.decision,topic,mark))
    for(const end of [0,.999]) for(const seats of [[0,0],[.999,.999],[.5,0]]) {
      const [got,used]=draw([nth(k,3),nth(p,of(kind).length),nth(i,5),end,end,end,...seats],[0,1,2,3,4,5],0)
      assert.equal(used,8,'It rolls eight times')
      assert.deepEqual([got.item,got.decision,got.answer,got.pressed],[item,plan.decision,plan.answer,null])
      assert.deepEqual(got.cards.slice().sort((a,b)=>a.topic-b.topic),lists.map(list=>end?list.at(-1):list[0]))
      assert.deepEqual(got.cards.map(c=>c.topic),{0:[1,2,0],.999:[0,1,2],.5:[2,0,1]}[seats[0]])
    }
  })))
  // A plan does not come again before all with its kind of answer did, whatever the item. Then only that kind starts over.
  for(let n=0;n<200;n++) {
    const shown=new Set(), rounds={pass:[],heard:[],guess:[]}
    for(let i=0,last=0;i<120;i++) {
      const plan=nextDoorPlan([0,1,2,3],last,shown), marks=plan.cards.slice().sort((a,b)=>a.topic-b.topic).map(c=>c.mark).join('')
      rounds[rules.planKind({...plan,marks})].push(plan.decision+marks)
      last=plan.item
    }
    for(const kind of kinds) for(let i=0,size=of(kind).length;i<rounds[kind].length;i+=size) {
      const round=rounds[kind].slice(i,i+size)
      assert.equal(new Set(round).size,round.length,`${kind}: a plan came twice in a round`)
    }
  }
  // Only things from finished days, and never the last one twice unless it is the only one.
  for(let n=0;n<600;n++) {
    assert.equal(nextDoorPlan([4],4).item,4)
    assert.equal(nextDoorPlan([2,4],4).item,2)
    const {item}=nextDoorPlan([1,3,5],3)
    assert([1,5].includes(item))
  }
  const count={kind:{},plan:{},seat:{},item:{}}, add=(list,key)=>{list[key]=(list[key]??0)+1}, N=60000
  for(let n=0;n<N;n++) {
    const plan=nextDoorPlan([0,1,2,3],0), kind=rules.planKind({...plan,marks:plan.cards.slice().sort((a,b)=>a.topic-b.topic).map(c=>c.mark)})
    add(count.kind,kind); add(count.item,plan.item); add(count.seat,plan.cards.map(c=>c.topic).join(''))
    add(count.plan,kind+plan.decision+plan.cards.slice().sort((a,b)=>a.topic-b.topic).map(c=>c.mark).join(''))
  }
  const even=(list,size,share)=>{ assert.equal(Object.keys(list).length,size); for(const [key,n] of Object.entries(list)) assert(Math.abs(n/N/share(key)-1)<.15,`${key} came ${n} times`) }
  even(count.kind,3,()=>1/3); even(count.item,3,()=>1/3); even(count.seat,6,()=>1/6)
  even(count.plan,24,key=>1/3/{pass:10,heard:8,guess:6}[key.match(/^[a-z]+/)[0]])
  console.log(`Next door: 24 plans, ${plans.length} different ones in each language, one answer each`)
}
// Written by the published game (05adab7) and by the version before next door's plan (8156151).
const oldSaves=[
  ['end','{"lang":0,"book":{"pieces":[],"items":[5,4,1,2],"wednesdays":[8],"said":[32,34,28,26,7,9,15,17,13],"stamps":[0,3,2,5],"used":[16,13,5,8],"told":[35,33,28,13,17],"last":[2,2,2],"streak":2,"gained":0,"day":4},"dealt":{"day":4,"stall":[[2,2],[3,2],[0,1]],"order":[1,2,0],"queue":true,"festival":true,"hard":[0,2,1],"leadingFirst":[true,true,false],"wording":[0,1,1],"night":[1,0,2],"swap":0,"told":[35,33,28,13]},"moves":[["item",0],["ask",1],["again",0],["ask",0],["next",0],["choose",1],["ask",1],["next",0],["ask",1],["next",0],["decide",2],["answer",1],["next",0],["answer",2],["next",0]]}'],
  ['night','{"lang":1,"book":{"pieces":[],"items":[3,0],"wednesdays":[],"said":[20,22,4,25,27],"stamps":[2,1],"used":[11,0],"told":[22,4,0,2],"last":[0,0,1],"streak":1,"gained":0,"day":3},"dealt":{"day":3,"stall":[[4,2],[1,2],[5,0]],"order":[0,1,2],"queue":true,"festival":true,"hard":[1,0],"leadingFirst":[true,false,false],"wording":[1,0,1],"night":[2,0,1],"swap":1,"told":[22,4,0,2]},"moves":[["item",0],["ask",1],["next",0],["ask",1],["next",0],["ask",0],["again",0],["ask",1],["next",0],["decide",0],["answer",2],["next",0]]}'],
  ['end','{"lang":1,"book":{"pieces":[],"items":[5,1,3,0,2],"wednesdays":[6],"said":[32,34,30,10,20,3,17,13,15],"stamps":[3,0,5,1],"used":[16,3,10,2,6,0],"told":[11,7,9,23,26,21,6,1,14,0,2,4],"last":[0,0,1],"streak":2,"gained":0,"day":6},"dealt":{"day":6,"stall":[[5,2],[0,0],[4,2]],"order":[0,1,2],"queue":false,"festival":false,"hard":[1,0,2],"leadingFirst":[true,false,true],"wording":[1,1,1],"night":[2,1,0],"swap":0,"told":[11,7,9,23,26,21,6,1,14]},"moves":[["item",1],["ask",0],["next",0],["again",0],["ask",0],["next",0],["ask",0],["next",0],["ask",0],["next",0],["decide",1],["answer",-1],["next",0],["answer",2],["next",0]]}'],
  ['choose','{"lang":0,"book":{"pieces":[],"items":[4,0],"wednesdays":[1],"said":[28,4,19,22],"stamps":[1,6],"used":[12,1],"told":[30,28,0,2],"last":[0,1,1],"streak":1,"gained":0,"day":3},"dealt":{"day":3,"stall":[[5,0],[3,1],[2,1]],"order":[0,2,1],"queue":true,"festival":false,"hard":[0,1],"leadingFirst":[true,false,true],"wording":[0,0,0],"night":[0,1,2],"swap":0,"told":[30,28,0,2]},"moves":[["item",1],["ask",1],["next",0],["ask",1],["again",0],["ask",0],["next",0]]}']
]
function oldSaveChecks() {
  for(const [phase,text] of oldSaves) {
    const {lang,book,g,owed}=unpack(text)
    assert.equal(g.phase,phase); assert.equal(owed,undefined)
    assert.equal(pack(lang,book,g),text,'An old save changes when it is read')
    while(actions(g).length) { advance(g,...actions(g).at(-1)); record(book,g) }
    assert(book.items.includes(g.item))
  }
}

// ---- Faults found while playing, one check each ----
const reported=["So you'll be guarding it for good, then?","If a lid could stop them, would you buy it?","Do you just leave your snacks in the fridge?",
  "Did they give up money or goods to protect a snack?","What if someone's back for it next month?","Next door is having pudding. Lids paid for it.",
  "What did the machine ask for?","Did you do it again because it worked so well?","They already paid for something. That's different.",
  "Both objections answered, and no testimonials.","Do you still feel you owe whoever watched your place?","Every work trip. The kid next door keeps my calendar now.",
  "Do you still go stand in that line?","Too long a wait, so you left the line?","A whole shop? Has anyone spent a penny on a spot?",
  "Do you still do it because it works?","Have you felt bad asking without bringing something?","Did they come back greener, so you asked again?",
  "A whole cartload of thirsty plants?","The rain stopped. The cart is bare and dry.","Is it just easier to fake it again?","Three pieces make one stamp.","Turning point"]
const reportedKorean=['수요일들','한 번 더 묻기','누가 뭘 내줬는지','자리에 값이 붙는다는 건 누가 그래요?','저녁을 값 치르고 찾아왔네요.','손님이 보통 몇 시에 돌아가죠?',
  '피곤한데 손님이 그대로 있으면 뭘 하시죠?','이번 주엔 간식을 지키셨어요, 그냥 믿으셨어요?','와서 보니 그대로던가요?','집 비우기가 불안하면 어떻게 하시죠?','집이 비는 날이 자주 있어요?',
  '이름 묻기가','어쩌다 해요?','화분이 제일 오래 혼자 있던 게 며칠이죠?','화분이 서운하지 않게','화분이 진짜 그렇게 오래 혼자 있어요?','줄 서는 자리를 맡으려고','줄은 한 번으로 끝났어요',
  '토요일은 볼펜으로 적어 두죠.','사촌이 토요일에 배를 타요.','낯선 사람이 인사하던가요?','낯선 분이 인사하던가요?','이웃한테 이름을 물어보세요?','안 알아내요.','제가 배고파서요.','그 얘긴 옆 칸인데요.','들은 건 없습니다.']
// The noun a question has to say, because it may be the first thing anybody says that day.
const subjects=[[/\blin(e|es|ed|ing)\b/i,/줄/],[/\bguests?\b/i,/손님/],[/\b(house|home|place|empty|travel)\b|house-sitter/i,/집/],
  [/\b(snacks?|pudding|food|fridge)\b/i,/간식|푸딩|냉장고/],[/\b(wav(e|es|ing)|strangers?|neighbors?('s)?|names?|hello|street|people)\b/i,/사람|이웃|인사|이름/],[/\bplants?\b/i,/화분/]]
const pronoun=/\b(it|them|they|that|those|this (?!week|month))\b/i
// Whole days by pressing the real buttons, in any tab.
const press=(tab,action,value)=>tab.evaluate(([a,v])=>{ready=0; $(`[data-action="${a}"]`+(v===undefined?'':`[data-value="${v}"]`)).click()},[action,value])
const wholeDay=async tab=>{
  await press(tab,'item',0)
  for(const lead of [1,0,0]) { await press(tab,'ask',lead); await press(tab,'next') }
  await press(tab,'decide',(await state(tab)).g.truth)
  for(let i=0;i<2;i++) { await press(tab,'answer',-1); await press(tab,'next') }
}
const faults=[
  ['24 reported lines are gone',()=>{
    const all=JSON.stringify([items,shared])
    for(const line of reported) assert(!all.includes(JSON.stringify(line).slice(1,-1)),line)
  }],
  ['The Korean lines that sounded translated are gone, and the album has its new name',()=>{
    const all=JSON.stringify([items,shared])+readFileSync(join(root,'README.ko.md'),'utf8')
    assert.deepEqual(reportedKorean.filter(line=>all.includes(line)),[])
    assert.deepEqual([shared.labels.wednesdays,shared.labels.again],[['Wednesdays','수요일 장부'],['Ask again','다시 묻기']])
  }],
  ['"Ask again" can be taken back until a question is chosen',async(page,width,language)=>{
    const f=[['ask',0],['next',0]]
    for(const before of [[['item',0],['ask',0]],[['item',0],...f],[['item',0],...f,...f,...f]]) {
      await scene(page,{language,moves:before})
      const old=await state(page)
      await click(page,'again',0)
      await page.reload()
      await click(page,'back')
      assert.deepEqual(await state(page),old)
      await page.reload()
      assert.deepEqual(await state(page),old,'After a reload')
      await click(page,'again',0); await click(page,'ask',0)
      assert.equal(await page.locator('[data-action=back],[data-action=again]').count(),0)
    }
  }],
  ['The card area shows a new answer as soon as it comes',async(page,width,language)=>{
    for(const lead of [0,1]) {
      await scene(page,{language,moves:[['item',0],['ask',lead],['next',0],['again',0]]})
      const slot=()=>page.evaluate(()=>[$('#hand').children[0].textContent,words(g.offer??g.cards[0])])
      const [old]=await slot()
      await click(page,'ask',1-lead)
      const [text,answer]=await slot()
      assert(text.includes(answer) && text.includes(shared.labels.second[language]),text)
      assert.notEqual(text,old)
      await scene(page,{language,moves:[['item',0],['ask',lead],['next',0],['again',0],['ask',lead]]})
      assert(!(await slot())[0].includes(shared.labels.second[language]),'The same answer is not a new one')
    }
  }],
  ['The stamp button says what it is',async(page,width,language)=>{
    await scene(page,{language,moves:[]})
    assert((await page.locator('#collection').innerText()).includes(shared.labels.book[language]))
    for(const phase of ['morning','end']) assert.deepEqual(await page.evaluate(phase=>{
      document.body.dataset.phase=phase
      Object.assign(book,{pieces:[0,1,2]})
      const over=[]
      for(const time of phase==='end'?times.slice(4):times.slice(0,4)) {
        render(null,false)
        document.body.dataset.phase=phase
        $('#time').textContent=t(time)
        const boxes=[...document.querySelectorAll('header>*')].map(n=>n.getBoundingClientRect())
        if(boxes.some((b,i)=>b.left<0 || b.right>innerWidth || i && b.left<boxes[i-1].right+3 || b.height>44)) over.push(t(time))
      }
      return over
    },phase),[],'The bar at the top is too tight')
    // Small screens shrink the scene, which brings the sign closer to the buttons.
    const f=[['ask',0],['next',0]]
    for(let item=0;item<ITEMS;item++) for(const moves of [[],[['item',0]],[['item',0],['ask',1],['next',0],...f,['again',0]],[['item',0],...f,...f,...f],[['item',0],...f,...f,...f,['decide',0]]]) {
      await scene(page,{language,item,moves})
      assert(await page.evaluate(()=>{
        const s=$('#sign').getBoundingClientRect()
        return [...document.querySelectorAll('header>*')].every(n=>{const b=n.getBoundingClientRect(); return b.right<=s.left||b.left>=s.right||b.bottom<=s.top})
      }),'Something covers the sign, item '+item+' after '+moves.length+' moves')
    }
    const covered=[]
    if(width<1000) for(let item=0;item<ITEMS;item++) for(const truth of [0,1,2]) for(const told of [[],[...Array(42).keys()]]) for(const line of ['','nowhere']) {
      await scene(page,{language,item,truth,told,moves:[['item',0],...f,...f,...f,['decide',0],['answer',1],['next',0],['answer',2],['next',0]]})
      if(await page.evaluate(line=>{
        if(typeof showUnsaved==='function') { unsaved=line; showUnsaved() }
        const s=$('#sign').getBoundingClientRect(), hit=[...document.querySelectorAll('header>*')].some(n=>{const b=n.getBoundingClientRect(); return b.right+2>s.left && b.left-2<s.right && b.bottom+2>s.top})
        if(typeof showUnsaved==='function') { unsaved=''; showUnsaved() }
        return hit
      },line)) covered.push([item,truth,told.length,line].join())
    }
    assert.deepEqual(covered,[],'The bar at the top covers the shop sign on Wednesday')
  }],
  ['Book pages show that there is more below, and end with nothing cut',async(page,width,language)=>{
    await scene(page,{language,moves:[]})
    let long=0
    for(const n of [0,1,2]) {
      const [more,arrow,end,gone]=await page.evaluate(async n=>{
        Object.assign(book,{pieces:[0,1,2],items:[0,1,2,3,4,5],wednesdays:[...Array(18).keys()],said:[...Array(36).keys()],stamps:[...Array(8).keys()]})
        openPage(n)
        const frame=()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
        const shown=()=>{const s=getComputedStyle($('#more')), r=$('#more').getBoundingClientRect(), p=$('#page').getBoundingClientRect(); return s.visibility==='visible' && r.height>15 && Math.abs(r.bottom-p.bottom)<2}
        await frame()
        const box=$('#page'), more=box.scrollHeight>box.clientHeight+1, arrow=shown()
        box.scrollTop=1e6
        await frame()
        const last=Math.max(...[...box.querySelectorAll('li')].map(li=>li.getBoundingClientRect().bottom))
        return [more,arrow,last<=box.getBoundingClientRect().bottom,!shown()]
      },n)
      assert.equal(arrow,more,'page '+n); assert(end,'The last row is cut on page '+n); assert(gone,'Still an arrow at the end of page '+n)
      long+=more
      await page.evaluate(()=>$('#book').close())
    }
    assert(long>0)
  }],
  ['Nothing behind the open book can be reached',async(page,width,language)=>{
    await scene(page,{language,moves:[]})
    for(const close of ['shut','Escape','outside']) {
      await settled(page)
      await page.locator('#rail [data-action=book]').click()
      assert.equal(await page.evaluate(()=>$('main').inert),true)
      // At the very moment the book closes, the page is free and the focus is back on its button.
      await page.evaluate(()=>{
        window.freed=[]
        new MutationObserver((_,watch)=>{ watch.disconnect(); freed.push(!$('main').inert && $('#rail').contains(document.activeElement)) }).observe($('#book'),{attributes:true,attributeFilter:['open']})
      })
      await settled(page)
      if(close==='Escape') await page.keyboard.press('Escape')
      else if(close==='shut') await click(page,'shut')
      else await page.mouse.click(2,2)
      assert(await page.evaluate(()=>freed.length===1 && freed[0]),'The page is still locked when the book closes with '+close)
    }
  }],
  ['Pointing at a button or focusing it does not move it',async(page,width,language)=>{
    await scene(page,{language,moves:[]})
    const still=async selector=>{
      const button=page.locator(selector).first(), before=await button.boundingBox()
      await button.hover(); assert.deepEqual(await button.boundingBox(),before,'Hover '+selector)
      await button.focus(); assert.deepEqual(await button.boundingBox(),before,'Focus '+selector)
    }
    for(const selector of ['#language','#collection','.item','#rail [data-action=book]']) await still(selector)
    await page.evaluate(()=>openPage(0))
    for(const selector of ['#book nav button:nth-child(2)','#book [data-action=shut]']) await still(selector)
  }],
  ['Any question can come first: it names its subject before any "it"',()=>{
    const bad=[]
    items.forEach((item,i)=>item.questions.flat().forEach(([en,ko])=>{
      const at=en.search(subjects[i][0])
      // "Is it awkward" and "a lid that stops" do not point back at anything.
      const loose=en.replace(/\b(is|isn't|was) it\b|\ba \w+ that\b/i,s=>'-'.repeat(s.length)).search(pronoun)
      if(at<0 || loose>=0 && loose<at) bad.push(en)
      if(!subjects[i][1].test(ko)) bad.push(ko)
    }))
    assert.deepEqual(bad,[])
  }],
  ['No "Ask again" on the first day',()=>{
    const walk=g=>{for(const [a,v] of actions(g)) { assert.notEqual(a,'again'); if(g.phase!=='dusk') { const b=copy(g); advance(b,a,v); walk(b) } }}
    walk(begin(deal(1,emptyBook())))
    const g=begin(deal(2,emptyBook())); for(const m of [['item',0],['ask',1]]) advance(g,...m)
    assert(actions(g).some(([a])=>a==='again'))
  }],
  ['Each item uses its three truths before one returns, and none runs three days',()=>{
    for(let k=0;k<300;k++) {
      const book=emptyBook(), laps=items.map(()=>[]), row=[]
      for(let n=1;n<=60;n++) {
        const g=begin(deal(n,book)); advance(g,'item',Math.floor(Math.random()*3))
        const {item,truth}=g, lap=laps[item], filled=t=>book.wednesdays.includes(item*3+t)
        const resting=t=>row.length>1 && row.at(-1)===t && row.at(-2)===t || book.last?.[0]===item && book.last[1]===t
        assert(!(row.at(-1)===truth && row.at(-2)===truth),'Three in a row')
        const left=[0,1,2].filter(t=>!lap.includes(t))
        // A truth may only come early when everything left has to rest.
        assert(!lap.includes(truth) || left.every(resting),'A truth came back early')
        assert(!filled(truth) || left.every(t=>filled(t)||resting(t)),'A filled Wednesday came first')
        if(!lap.includes(truth)) lap.push(truth)
        if(lap.length===3) laps[item]=[]
        row.push(truth)
        while(g.phase!=='end') advance(g,...(g.phase==='dusk'?['decide',k%3?truth:Math.floor(Math.random()*3)]:actions(g)[0]))
        record(book,g)
      }
    }
  }],
  ['Reasons and feelings do not give a question away',()=>{
    const loaded=[/\b(because|so|sad|exhausting|bad|embarrassing|worth|easier|guilty|pain|hate|fun|awkward|tired|nervous|shy|bored|sleepy|worry|hungry|happy)\b/i,
      /(어서요|해서요|없어서|파서요|많아서|걸려서|있어서|해져서|싫|지긋|피곤|미안|재미|민망|창피|곤란|쑥스|불안|지루|걱정|고생|아깝|서운)/]
    for(const l of [0,1]) {
      let right=0,n=0
      for(const item of items) {
        const has=(slots,want)=>item.questions.some(q=>slots.some(i=>loaded[l].test(q[i][l])===want))
        assert(has([0,3],true),item.id+' has no fact question with a reason or feeling in it '+l)
        assert(has([1,2],false),item.id+' has no leading question without one '+l)
        for(const q of item.questions) for(const f of [0,3]) for(const b of [1,2]) {
          const a=loaded[l].test(q[f][l]), c=loaded[l].test(q[b][l])
          right+=a===c?.5:c?1:0; n++
        }
      }
      assert(right/n<.7,'Throwing away loaded words still works '+Math.round(100*right/n)+'%')
    }
  }],
  ['The same fact is told another way next time, and gets its own reply',async(page,width,language)=>{
    const facts=[['item',0],['ask',0],['next',0],['ask',0],['next',0],['ask',0],['next',0]]
    for(let item=0;item<ITEMS;item++) for(const told of [[],[...Array(42).keys()]]) for(const truth of [0,2]) {
      const set=told.length?'2':''
      await scene(page,{language,item,truth,told,moves:[...facts,['decide',truth]]})
      const {g}=await state(page)
      for(const topic of g.objections) {
        const card=await page.evaluate(i=>$('#hand').children[i].querySelector('.words').textContent,topic)
        assert.equal(card,items[item]['facts'+set][factIndex(g,topic)][language])
        const reply=await page.evaluate(i=>{const g0=g; g={...g,answers:[{index:i,result:'lock'}]}; const text=replyText(); g=g0; return text},topic)
        const key=[g.queue?'line':'ticket',truth===2?'free':'paid',truth===0?'regular':'gone'][topic]
        assert.equal(reply,(key==='paid'?items[item].replies:items[item]['replies'+set])[key][language])
      }
    }
    const book=emptyBook(), heard=[]
    for(let n=2;n<6;n++) {
      const g=begin({...deal(n,book),stall:[[0,0],[1,0],[2,0]]}); for(const m of facts) advance(g,...m)
      heard.push(rules.secondTelling(g,0))
      for(const m of [['decide',0],['answer',-1],['next',0],['answer',-1],['next',0]]) advance(g,...m)
      record(book,g)
    }
    assert.deepEqual(heard,[false,true,false,true])
  }],
  ['The mark for a wrong day is on the card that speaks against it',()=>{
    // Needed again and again, packed up, turned over by the payment and then by next month, then one cartload.
    const g=day(3,days[0],{order:[0,1,2],night:[1,2,0]})
    for(const m of [['item',0],['ask',0],['next',0],['ask',0],['next',0],['ask',0],['next',0],['decide',2],['answer',1],['next',0],['answer',2],['change',0],['decide',1]]) advance(g,...m)
    assert.equal(stamp(g),'wanted')
    assert.equal(g.cards[rules.decisive(g)].topic,2)
  }],
  ['A fact that was heard and given up still counts as told',()=>{
    const book=emptyBook(), g=day(2,days[0],{order:[0,1,2]})
    for(const m of [['item',0],['ask',0],['next',0],['again',0],['ask',1],['next',0],['choose',1],['ask',0],['next',0],['ask',1],['next',0],['decide',0],['answer',-1],['next',0],['answer',-1],['next',0]]) { advance(g,...m); record(book,g) }
    assert.deepEqual([...book.told].sort(),[0,2])
  }],
  ['Another tab never undoes anything collected',async(page,width,language)=>{
    const holds=(now,before)=>{ for(const key of ['pieces','items','wednesdays','said','stamps']) for(const n of before[key]) assert(now[key].includes(n),key+' lost '+n) }
    await page.evaluate(()=>{localStorage.clear(); sessionStorage.clear()}); await page.reload()
    const other=await page.context().newPage()
    await other.goto(page.url())
    // Tabs hear about each other's saves a moment later, as with a real player.
    const heard=()=>page.waitForTimeout(300)
    await wholeDay(page)
    const a=await state(page)
    await heard()
    assert.equal(a.book.wednesdays.length,1)
    await press(other,'language')
    await heard()
    await page.reload()
    assert.deepEqual(await state(page),a,'The other tab only changed the language')
    // Both tabs play on at the same moment, too close together to see each other's saves.
    await press(page,'replay')
    await Promise.all([wholeDay(page),wholeDay(other)])
    const [one,two]=[await state(page),await state(other)]
    await heard()
    await page.reload(); await other.reload()
    for(const tab of [page,other]) for(const before of [one,two]) holds((await state(tab)).book,before.book)
    await other.close()
  }],
  ['A tab that waits on its first day hears of the other tab without an error and counts along',async(page,width,language)=>{
    await page.evaluate(()=>{localStorage.clear(); sessionStorage.clear()}); await page.reload()
    const other=await page.context().newPage(), broken=[]
    other.on('pageerror',e=>broken.push(e.message))
    await other.goto(page.url())
    assert.equal((await state(other)).book.last,null)
    const moves=[['item',0],['ask',1],['next'],['ask',0],['next'],['ask',0],['next']]
    const press=(action,value)=>page.evaluate(([a,v])=>{ready=0; $(`[data-action="${a}"]`+(v===undefined?'':`[data-value="${v}"]`)).click()},[action,value])
    for(const move of moves) await press(...move)
    await press('decide',(await state(page)).g.truth)
    for(let i=0;i<2;i++) { await press('answer',-1); await press('next') }
    const {book:won,g}=await state(page)
    const shown=()=>other.evaluate(()=>[$('#rail [data-action=book]').textContent,document.querySelectorAll('.pips .on').length])
    await other.waitForFunction(()=>book.wednesdays.length===1).catch(()=>{})
    await other.waitForTimeout(100)
    const [count,pips]=await shown(), stall=(await state(other)).g.stall
    await other.close()
    assert.deepEqual(broken,[])
    assert(count.includes('1 / 18'),count)
    assert.equal(pips,Number(stall.some(([i])=>i===g.item)))
    assert.equal(won.wednesdays.length,1)
  }],
  ['The two halves of a cut card cover no button and not each other',async(page,width,language)=>{
    const f=[['ask',0],['next',0]], bad=new Set()
    for(let item=0;item<ITEMS;item++) for(const topic of [0,1,2]) for(const hard of [[],[0,1,2]]) {
      const noon=[0,1,2].flatMap(i=>i===topic?[['ask',1],['next',0]]:f)
      await scene(page,{language,item,hard,moves:[['item',0],...noon,['decide',0],['answer',topic]]})
      for(const what of await page.evaluate(()=>{
        const box=n=>n.getBoundingClientRect(), hit=(a,b)=>a.left<b.right && b.left<a.right && a.top<b.bottom && b.top<a.bottom
        const [scrap,yes]=['.scrap','.yes'].map(s=>box($(s))), wrong=[]
        for(const [name,r] of [['scrap',scrap],['yes',yes]]) {
          for(const n of document.querySelectorAll('header>*')) if(hit(r,box(n))) wrong.push(name+' on '+(n.id||n.className))
          if(r.left<0 || r.right>innerWidth || r.bottom>box($('#play')).top) wrong.push(name+' leaves the scene')
        }
        if(hit(scrap,yes)) wrong.push('scrap on yes')
        return wrong
      })) bad.add(what)
    }
    assert.deepEqual([...bad],[])
  }],
  ['Progress survives F5 when the browser cannot save, and one line says it will not last',async(page,width,language)=>{
    if(width!==360) return // The same code at every size.
    const tab=await page.context().newPage(), store=()=>tab.evaluate(k=>localStorage.getItem(k),key)
    const key=await page.evaluate(()=>storageKey)
    const line=()=>tab.evaluate(()=>{const n=$('#unsaved'); return n.hidden ? '' : n.textContent})
    const say=name=>shared.labels[name][language]
    // Full to the last character, or no access at all. The switch lives in the window name, which survives F5.
    await tab.addInitScript(()=>{
      const real=Storage.prototype.setItem
      Storage.prototype.setItem=function(k,v) {
        if(window.name.includes(this===localStorage ? 'local' : 'session')) throw new DOMException('Full','QuotaExceededError')
        real.call(this,k,v)
      }
    })
    await tab.goto(page.url())
    await tab.evaluate(l=>{window.name=''; localStorage.clear(); sessionStorage.clear(); lang=l; Object.assign(book,emptyBook()); g=begin(deal(1,book)); save('round'); render(null,false)},language)
    await wholeDay(tab)
    assert.equal(await line(),'')
    const saved=await store()
    await tab.evaluate(()=>{window.name='local'})
    await press(tab,'replay'); await wholeDay(tab)
    const before=await state(tab)
    assert.equal(before.book.wednesdays.length,2)
    assert.equal(await store(),saved,'The storage is really full')
    assert.equal(await line(),say('tabOnly'))
    await tab.reload()
    assert.deepEqual(await state(tab),before,'F5 with a full storage')
    assert.equal(await line(),say('tabOnly'))
    // Room again, and nothing pressed. Leaving is enough to save it for good.
    await tab.evaluate(()=>{window.name=''})
    await tab.reload()
    assert.equal(await line(),'')
    assert.equal(JSON.parse(await store()).book.wednesdays.length,2)
    // Not even the tab can keep it: the line says so, and it is true.
    await tab.evaluate(()=>{window.name='local session'})
    await press(tab,'replay'); await wholeDay(tab)
    assert.equal(await line(),say('nowhere'))
    await tab.reload()
    assert.equal((await state(tab)).book.wednesdays.length,2)
    // Another tab makes room: the waiting tab hears of it and saves.
    await tab.evaluate(()=>{window.name='local'})
    await tab.reload(); await press(tab,(await state(tab)).g.phase==='end'?'replay':'language')
    if((await state(tab)).g.phase==='morning') await wholeDay(tab)
    const mine=(await state(tab)).book.wednesdays
    assert.equal(await line(),say('tabOnly'))
    await tab.evaluate(()=>{window.name=''})
    await page.evaluate(()=>{localStorage.setItem('other','1'); localStorage.removeItem('other')})
    await tab.waitForFunction(()=>$('#unsaved').hidden)
    for(const n of mine) assert(JSON.parse(await store()).book.wednesdays.includes(n))
    // With a session that cannot be written, an old copy must not bring back an old round.
    await tab.evaluate(()=>{window.name='session'})
    await press(tab,'language')
    if((await state(tab)).g.phase!=='end') await wholeDay(tab)
    await press(tab,'replay'); await press(tab,'item',0)
    const last=await state(tab)
    await tab.reload()
    assert.deepEqual(await state(tab),last)
    await tab.close()
  }],
  ['The line shows whenever F5 would not bring this round back, or closing would lose it, with storage that is really full',async(page,width,language)=>{
    if(width!==360 || language) return // The same code at every size and in both languages.
    const say=name=>shared.labels[name][language], line=tab=>tab.evaluate(()=>{const n=$('#unsaved'); return n.hidden ? '' : n.textContent})
    const round=async tab=>{const {g}=await state(tab); return JSON.stringify([g.dealt,g.moves])}
    // Leave exactly this many characters free. The filling has one key, so taking it out makes room again.
    const fill=(tab,name,left)=>tab.evaluate(([name,left])=>{
      const box=window[name], used=Object.entries(box).reduce((n,[k,v])=>n+k.length+v.length,0)
      box.setItem('fill','x'.repeat(5*1024*1024-used-4-left))
      try { box.setItem('more','x'.repeat(left)) } catch { return }
      throw new Error('The storage is not full')
    },[name,left])
    const clean=()=>page.evaluate(l=>{localStorage.clear(); sessionStorage.clear(); lang=l; Object.assign(book,emptyBook()); g=begin(deal(1,book)); owed=undefined; save('round'); render(null,false)},language)
    // Only this tab's own copy has no room. The shared save works until the other tab plays on.
    await clean()
    const other=await page.context().newPage()
    await other.goto(page.url())
    await fill(page,'sessionStorage',0)
    await press(page,'item',0)
    const mine=await round(page)
    if(await line(page)==='') { await page.reload(); assert.equal(await round(page),mine,'No line, so F5 brings it back') }
    await press(page,'ask',1)
    await press(other,'item',1); await press(other,'ask',1)
    await page.waitForTimeout(200)
    const before=await round(page), said=await line(page)
    await page.reload()
    assert.notEqual(await round(page),before)
    assert.equal(said,say('nowhere'),'Another round came back without a warning')
    await other.close()
    // Nothing fits in the shared save, and almost nothing in the tab's own.
    for(const left of [0,12,60]) {
      await clean()
      await fill(page,'localStorage',0); await fill(page,'sessionStorage',left)
      await press(page,'item',0)
      const played=await round(page), said=await line(page)
      assert(said,'No line with '+left)
      await page.reload()
      const back=await round(page)===played
      assert.equal(back,said===say('tabOnly'),`The line was wrong about F5 with ${left} left`)
      if(back) assert.equal(await line(page),say('tabOnly'),'The line went away with '+left)
      // Room again, one more F5, and a new tab after this one.
      await page.evaluate(()=>{localStorage.removeItem('fill'); sessionStorage.removeItem('fill')})
      await page.reload()
      assert.equal(await line(page),'')
      const last=await round(page), next=await page.context().newPage()
      await next.goto(page.url())
      assert.equal(await round(next),last,'The next tab starts from what was on the screen, with '+left)
      await next.close()
    }
  }],
  ['The line about saving fits on every screen in one or two rows',async(page,width,language)=>{
    await scene(page,{language,moves:[]})
    for(const name of ['tabOnly','nowhere']) {
      const [rows,wide]=await page.evaluate(name=>{
        unsaved=name; showUnsaved()
        const n=$('#unsaved'), r=n.getBoundingClientRect(), row=parseFloat(getComputedStyle(n).lineHeight)
        const out=[Math.round((n.clientHeight-8)/row),n.scrollWidth>n.clientWidth || r.bottom>$('#scene').getBoundingClientRect().top+1]
        unsaved=''; showUnsaved()
        return out
      },name)
      assert(rows<=(width<760?2:1) && !wide,name+' '+rows)
    }
  }],
  ['Each tab keeps its own round, and both count the same days',async(page,width,language)=>{
    if(width!==360) return // The same code at every size.
    await page.evaluate(()=>{localStorage.clear(); sessionStorage.clear()}); await page.reload()
    await wholeDay(page)
    const other=await page.context().newPage()
    await other.goto(page.url())
    assert.equal((await state(other)).g.phase,'end','A new tab picks up the latest round')
    await press(page,'replay'); await press(page,'item',0); await press(page,'ask',0)
    const mine=await state(page)
    await other.waitForFunction(day=>book.day>=day,mine.g.day) // it hears of the other tab a moment later
    await press(other,'replay')
    const theirs=await state(other)
    assert(theirs.g.day>mine.g.day,'The day count goes on')
    await page.waitForTimeout(200)
    await page.reload(); await other.reload()
    assert.deepEqual((await state(page)).g,mine.g)
    assert.deepEqual((await state(other)).g,theirs.g)
    await wholeDay(other)
    await page.waitForTimeout(200)
    await page.reload()
    const now=await state(page)
    assert.deepEqual(now.g,mine.g)
    assert.equal(now.book.wednesdays.length,2,'What the other tab collected is here too')
    assert.equal(now.book.day,theirs.g.day)
    await other.close()
  }],
  ['An open Wednesday ledger fills in when another tab collects one',async(page,width,language)=>{
    if(width!==360) return // The same code at every size.
    await page.evaluate(()=>{localStorage.clear(); sessionStorage.clear()}); await page.reload()
    const other=await page.context().newPage()
    await other.goto(page.url())
    const {g}=await state(page)
    await other.evaluate(l=>{lang=l; render(null,false); openPage(2); $('#page').focus(); $('#page').scrollTop=60},language)
    await wholeDay(page)
    await other.waitForFunction(()=>book.wednesdays.length===1)
    const seen=await other.evaluate(()=>[$('#book-title').textContent,document.querySelectorAll('.week canvas').length,document.activeElement.id,$('#page').scrollTop,
      [...$('.week canvas').getContext('2d').getImageData(0,0,180,88).data].some(Boolean)])
    assert(seen[0].includes('1 / 18'),seen[0])
    assert.deepEqual(seen.slice(1),[1,'page',60,true])
    await other.close()
  }],
  ['Hints never deny a fact that was heard',async(page,width,language)=>{
    if(width!==360) return
    const L=shared.unheard, wrong=await page.evaluate(({language,L})=>{
      lang=language
      const wrong=new Set(), last=()=>g.answers.length
      const hintAt=n=>{hint=n; const box=document.createElement('div'); box.innerHTML=rail(); hint=0; return box.querySelector('span')?.textContent??''}
      const keep=()=>({...g,moves:[],cards:g.cards.map(c=>({...c})),answers:g.answers.slice(),heard:g.heard.slice()})
      // What the customer said on the screen, not what the game says it remembers.
      const walk=told=>{
        if(g.phase==='heard') {
          const c=g.offer??g.cards[g.turn]
          if(!c.leading && $('#speech',$('#play').innerHTML=dialogue())) told=new Set([...told,c.topic])
        }
        if(g.phase==='dusk') {
          const line=hintAt(1)
          for(const i of [0,1,2]) if(line.includes(L.topics[i][language])!==!told.has(i)) wrong.add('dusk '+i+' '+line)
        }
        if(g.phase==='night') {
          const topic=g.objections[last()], line=hintAt(3)
          if(line===L.night[language] && told.has(topic)) wrong.add('night '+topic+' '+line)
          if(line===L.dropped?.[language] && !told.has(topic)) wrong.add('night dropped '+topic)
        }
        for(const [a,v] of actions(g)) {
          if(a==='back' || a==='change' || g.phase==='night' && v!==-1) continue
          const before=keep()
          advance(g,a,v)
          walk(told)
          g=before
        }
      }
      for(const truth of [0,2]) {
        g=begin({...deal(5,emptyBook()),stall:[[0,truth],[1,0],[2,0]],order:[0,1,2],night:[1,2,0]})
        advance(g,'item',0)
        walk(new Set())
      }
      return [...wrong]
    },{language,L})
    assert.deepEqual(wrong,[])
  }],
  ['A missing Wednesday waits only when nothing else fits the stall',()=>{
    // Yawns still miss the shop, and the last two days were shops.
    const book={...emptyBook(),items:[0,1,2,3,4,5],wednesdays:[0,1,2,4,5,6,9,12,15],used:[4,5,6,9,12,15],last:[0,0,0],streak:2}
    for(let k=0;k<200;k++) for(const [i,t] of stallItems(book)) assert(!book.wednesdays.includes(i*3+t),`Item ${i} repeats ${t}`)
    // Random players: no truth three days running, and a collected one early only if the stall could not be filled otherwise.
    let days=0, forced=0, never=0
    for(let k=0;k<1500;k++) {
      const book=emptyBook(), seen=new Set()
      for(let n=1;n<=30;n++) {
        const g=begin(deal(n,book)); days++
        const rests=t=>book.streak===2 && book.last[1]===t
        const lap=i=>[0,1,2].filter(t=>book.used.includes(i*3+t))
        const due=i=>[0,1,2].filter(t=>(lap(i).length===3 || !lap(i).includes(t)) && !book.wednesdays.includes(i*3+t))
        const clash=([i,t])=>book.wednesdays.includes(i*3+t) && due(i).length>0
        for(const [i,t] of g.stall) assert(!rests(t),'Three in a row')
        if(g.stall.some(clash)) {
          forced++
          if(g.stall.some(s=>clash(s) && due(s[0]).some(t=>!seen.has(s[0]*3+t)))) never++
          for(const slot of g.stall.filter(clash)) assert(due(slot[0]).every(t=>rests(t) || book.last[0]===slot[0] && book.last[1]===t),'It could have come today')
          const others=items.map((_,i)=>i).filter(i=>!g.stall.some(s=>s[0]===i))
          for(const i of others) assert(due(i).length && due(i).every(t=>book.last[1]===t),`Item ${i} would have fitted`)
        }
        advance(g,'item',Math.floor(Math.random()*3)); seen.add(g.item*3+g.truth)
        while(g.phase!=='end') advance(g,...(g.phase==='dusk'?['decide',Math.random()<.8?g.truth:Math.floor(Math.random()*3)]:actions(g)[0]))
        record(book,g)
      }
    }
    console.log(`Truths: a collected one came before a missing one on ${forced} of ${days} random days, before one never seen on ${never}`)
  }],
  ['Both READMEs give the real number of questions and objections',()=>{
    const first=begin(deal(1,emptyBook())); advance(first,'item',0)
    assert.equal(actions(first).length,1)
    for(let i=1;i<3;i++) { advance(first,'ask',1); advance(first,'next'); assert.equal(actions(first).length,2) }
    const g=day(2,days[0],{order:[0,1,2],night:[1,2,0]})
    for(const m of [['item',0],['ask',0],['next',0],['ask',0],['next',0],['ask',0],['next',0],['decide',2],['answer',1],['change',0],['decide',0]]) advance(g,...m)
    assert.deepEqual([g.phase,g.answers.length],['end',1])
    const [en,ko]=['README.md','README.ko.md'].map(f=>readFileSync(join(root,f),'utf8'))
    for(const part of ['very first customer','only one question','no second objection','up to two objections']) assert(en.includes(part),part)
    for(const part of ['맨 첫 손님','질문이 하나뿐','둘째 반론은 나오지 않습니다','많아야 두 번']) assert(ko.includes(part),part)
    assert(!en.includes('asks twice') && !ko.includes('두 번 묻습니다'))
  }],
  ['A double click on Next never decides',async(page,width,language)=>{
    await scene(page,{language,moves:[['item',0],['ask',0],['next',0],['ask',0],['next',0],['ask',0]]})
    const box=await page.locator('[data-action=next]').boundingBox()
    await page.mouse.dblclick(box.x+box.width/2,box.y+box.height/2)
    const {g}=await state(page)
    assert.equal(g.phase,'dusk')
    await page.waitForTimeout(420)
    await page.locator('[data-action=decide]').first().click()
    assert.equal((await state(page)).g.phase,'night','After a moment the button works')
  }],
  ['A press in the first 0.4 seconds of a new screen does nothing',async(page,width,language)=>{
    const f=[['ask',0],['next',0]]
    // A finger that lands on the new screen at once, wherever its buttons are.
    for(const [moves,first,second,phase] of [[[['item',0],...f,...f,['ask',0]],'next','decide','dusk'],[[],'item','ask','ask'],
      [[['item',0],...f,...f,...f,['decide',0],['answer',1]],'next','answer','night']]) {
      await scene(page,{language,moves})
      // The clock stands still, so a busy computer cannot turn 0.25 seconds into 0.4.
      const seen=await page.evaluate(([a,b])=>{
        let now=performance.now()
        performance.now=()=>now
        const press=name=>{ $(`#desk [data-action=${name}]`).click(); return g.phase }
        press(a)
        const seen=[press(b)]
        now+=399; seen.push(press(b))
        now+=2; seen.push(press(b))
        delete performance.now
        return seen
      },[first,second])
      assert.deepEqual(seen.slice(0,2),[phase,phase])
      assert.notEqual(seen[2],phase,'After 0.4 seconds it works')
    }
  }],
  ['A decision is never where the last button was',async(page,width,language)=>{
    const boxes=selector=>page.evaluate(s=>[...document.querySelectorAll(s)].map(n=>{const r=n.getBoundingClientRect(); return [r.left,r.top,r.right,r.bottom]}),selector)
    const apart=(a,b)=>a[2]<=b[0]||b[2]<=a[0]||a[3]<=b[1]||b[3]<=a[1]
    for(let item=0;item<ITEMS;item++) for(const truth of [0,2]) for(const last of [0,1]) {
      const noon=[['item',0],['ask',0],['next',0],['ask',0],['next',0],['ask',last]]
      await scene(page,{language,item,truth,moves:noon})
      const [next]=await boxes('[data-action=next]')
      await scene(page,{language,item,truth,moves:[...noon,['next',0]]})
      for(const d of await boxes('[data-action=decide]')) assert(apart(next,d),`${width} next ${next} decide ${d}`)
      if(last) continue
      // Truth 0 packed up, or truth 2 rented: the paid card turns against it.
      const flip=[...noon,['next',0],['decide',2-truth],['answer',1]]
      await scene(page,{language,item,truth,night:[1,2,0],moves:flip})
      const [change]=await boxes('[data-action=change]')
      await scene(page,{language,item,truth,night:[1,2,0],moves:[...flip,['change',0]]})
      for(const d of await boxes('[data-action=decide]')) assert(apart(change,d),`${width} change ${change} decide ${d}`)
    }
  }],
  ['Pressing Enter without looking stops at every choice',async(page,width,language)=>{
    const f=[['ask',0],['next',0]]
    for(const [action,moves] of [['ask',[['item',0]]],['ask',[['item',0],...f]],['choose',[['item',0],['ask',1],['next',0],['again',0],['ask',0],['next',0]]],
      ['decide',[['item',0],...f,...f,...f]],['answer',[['item',0],...f,...f,...f,['decide',0]]],['decide',[['item',0],...f,...f,...f,['decide',2],['answer',1],['change',0]]]]) {
      await scene(page,{language,night:[1,2,0],moves:moves.slice(0,-1)})
      const [a,v]=moves.at(-1)
      await page.evaluate(()=>{ready=0})
      await page.locator(`[data-action="${a}"]${['next','change'].includes(a)?'':`[data-value="${v}"]`}`).first().press('Enter')
      assert.equal(await page.locator(`[data-action=${action}]`).count()>0,true,action)
      await page.waitForTimeout(420)
      const before=await state(page)
      for(let i=0;i<3;i++) await page.keyboard.press('Enter')
      assert.deepEqual(await state(page),before,'Enter chose '+action)
      await page.keyboard.press('Tab')
      assert.equal(await page.evaluate(()=>document.activeElement.dataset.action),action,'One Tab reaches the choice')
    }
  }],
  ['Hints say what was not heard, and never call it a no',async(page,width,language)=>{
    const facts=[['ask',0],['next',0]], gold=[['ask',1],['next',0]]
    const hintAt=async(n,moves,more={})=>{
      await scene(page,{language,moves,...more})
      return page.evaluate(n=>{hint=n; const box=document.createElement('div'); box.innerHTML=rail(); hint=0; return box.querySelector('span').textContent},n)
    }
    const L=shared.unheard
    for(let mask=1;mask<8;mask++) {
      const line=await hintAt(1,[['item',0],...[0,1,2].flatMap(i=>mask>>i&1?gold:facts)])
      for(const i of [0,1,2]) assert.equal(line.includes(L.topics[i][language]),Boolean(mask>>i&1),line)
    }
    const heard=await hintAt(1,[['item',0],...facts,...facts,...facts])
    assert.equal(heard,items[0].duskHint[language])
    const rule=await hintAt(3,[['item',0],...gold,...gold,...gold])
    assert.doesNotMatch(rule,/No payment/)
    const night=await hintAt(1,[['item',0],...facts,...facts,...facts,['decide',0]])
    assert.match(night,language?/맞장구|동의/:/proves/)
    // Packing up is asked about payment, and the only card about it is gold.
    const none=await hintAt(3,[['item',0],...facts,...gold,...facts,['decide',2]],{night:[1,2,0]})
    assert.equal(none,L.night[language])
  }],
  ['The book keeps its size and its tabs keep their place',async(page,width,language)=>{
    await scene(page,{language,moves:[]})
    const places=[]
    for(const full of [false,true]) for(const n of [0,1,2]) places.push(await page.evaluate(([full,n])=>{
      const all=k=>full?[...Array(k).keys()]:[]
      Object.assign(book,{pieces:all(3),items:all(6),wednesdays:all(18),said:all(36),stamps:all(8)})
      openPage(n)
      const at=['#book','#book nav'].map(s=>{const r=$(s).getBoundingClientRect(); return [r.top,r.height]}).join()
      $('#book').close()
      return at
    },[full,n]))
    assert.equal(new Set(places).size,1,places.join(' / '))
  }],
  ['A long gold card does not push the cards down',async(page,width,language)=>{
    if(width<1000) return
    const heights=await page.evaluate(({language})=>{
      lang=language
      const seen={}
      for(let item=0;item<ITEMS;item++) for(const level of [0,1]) for(const lead of [0,1]) for(const late of [0,1]) {
        g=begin({...deal(9,emptyBook()),stall:[[item,1],[(item+1)%6,0],[(item+2)%6,0]],order:[0,1,2],hard:level?[0,1,2]:[]})
        for(const m of [['item',0],['ask',lead],['next',0],['ask',lead],['next',0],['ask',lead],['next',0],...late?[['decide',0]]:[]]) advance(g,...m)
        render(null,false)
        ;(seen[$('#hand').offsetHeight]??=[]).push(items[item].id)
      }
      return seen
    },{language})
    assert.equal(Object.keys(heights).length,1,JSON.stringify(heights))
  }],
  ['Every mark stays on the result, and the key card says what it means',async(page,width,language)=>{
    const facts=[['item',0],['ask',0],['next',0],['ask',0],['next',0],['ask',0],['next',0]]
    const hand=async more=>{ await scene(page,{language,night:[1,2,0],...more}); return page.evaluate(()=>[0,1,2].map(i=>$('#hand').children[i].textContent)) }
    const L=k=>shared.labels[k][language]
    let cards=await hand({truth:0,moves:[...facts,['decide',0],['answer',1],['next',0],['answer',2],['next',0]]})
    assert(cards[1].includes(L('lock')) && cards[2].includes(L('lock')),'Both accepted cards keep their stamp')
    assert(cards[2].includes(L('settled')) && !cards.join().includes(L('wrong')),'Coming back every week is what settles a shop')
    cards=await hand({truth:2,moves:[...facts,['decide',2],['answer',1],['next',0],['answer',2],['next',0]]})
    assert(await page.evaluate(()=>{
      const tag=$('.key em').getBoundingClientRect()
      return [...document.querySelectorAll('#rail button,.card .words,.status')].every(n=>{const r=n.getBoundingClientRect(); return r.right<=tag.left||r.left>=tag.right||r.bottom<=tag.top||r.top>=tag.bottom})
    }),'The tag covers something')
    assert(cards[1].includes(L('settled')),'Solving it for free is what settles packing up')
    cards=await hand({truth:1,moves:[...facts,['decide',2],['answer',0],['next',0],['answer',-1],['next',0]]})
    assert(cards[0].includes(L('return')),'Returned is still there at the end')
    assert(cards[1].includes(L('wrong')) && !cards.join().includes(L('settled')))
    cards=await hand({truth:0,moves:[['item',0],['ask',1],['next',0],['ask',1],['next',0],['ask',1],['next',0],['decide',0],['answer',-1],['next',0],['answer',-1],['next',0]]})
    assert(!cards.join().includes(L('settled')),'Nothing settled a lucky guess')
    // Turned over, then changed to what was right: the card changed the mind, and proved no more than that.
    cards=await hand({truth:0,moves:[...facts,['decide',1],['answer',2],['change',0],['decide',0]]})
    assert(L('turned') && cards.join().includes(L('turned')) && !cards.join().includes(L('settled')),`The card that changed it says ${cards}`)
  }],
  ['Wednesdays look like something to press, and the three boxes are explained',async(page,width,language)=>{
    await scene(page,{language,moves:[]})
    const [chip,hintStyle,count]=await page.evaluate(()=>{
      const chip=$('#rail [data-action=book]')
      return [getComputedStyle(chip,'::after').content,getComputedStyle(chip).backgroundColor,[...document.querySelectorAll('.item')].map(n=>n.textContent)]
    })
    assert.notEqual(chip,'none','No arrow on the button')
    assert.equal(hintStyle,'rgb(255, 207, 87)')
    for(const text of count) assert(text.includes(shared.labels.wednesdays[language]) && text.includes('0 / 3'),text)
  }],
  ['A word won again says something else, and the machine is the one speaking',async(page,width,language)=>{
    const win=[['item',0],['ask',0],['next',0],['ask',0],['next',0],['ask',0],['next',0],['decide',0],['answer',1],['next',0],['answer',2],['next',0]]
    const mark=()=>page.evaluate(()=>[$('.mark').textContent,$('.why').textContent])
    await scene(page,{language,night:[1,2,0],moves:win})
    const [first]=await mark()
    await scene(page,{language,night:[1,2,0],moves:win,book:{pieces:[0]}})
    const [again]=await mark()
    assert.notEqual(first,again)
    await scene(page,{language,night:[1,2,0],moves:win,book:{pieces:[1,2]}})
    const [full]=await mark()
    for(const text of [first,again,full]) assert(text.includes(shared.labels.machine[language]),text)
    await page.reload()
    assert.equal((await mark())[0],full,'Still the same after a reload')
  }],
  ['On the result every card can be read, also one that turned over',async(page,width,language)=>{
    // A regular customer speaks against one cartload, and the player stays with it.
    await scene(page,{language,truth:0,night:[2,1,0],moves:[['item',0],['ask',0],['next',0],['ask',0],['next',0],['ask',0],['next',0],['decide',1],['answer',2]]})
    const turned=()=>page.evaluate(()=>[$('.flip .words'),getComputedStyle($('.flip .words')).transform])
    assert.notEqual((await turned())[1],'none','At night it turns over')
    await page.evaluate(()=>{ advance(g,'next'); advance(g,'answer',-1); advance(g,'next'); render(null,false) })
    assert.equal((await state(page)).g.phase,'end')
    assert.equal((await turned())[1],'none','Its text is upside down')
  }],
  ['A screen reader tells the torn hole, whom to ask again and the language',async(page,width,language)=>{
    const L=k=>shared.labels[k][language]
    await scene(page,{language,moves:[['item',0],['ask',1]]})
    assert.equal(await page.getByRole('img',{name:L('torn'),exact:true}).count(),1,'The hole says nothing')
    await scene(page,{language,moves:[['item',0],['ask',0],['next',0],['ask',0],['next',0],['ask',0],['next',0]]})
    const names=[]
    for(const n of [1,2,3]) names.push(await page.getByRole('button',{name:new RegExp(`${L('again')}.*${L('customer')} ${n}`)}).count())
    assert.deepEqual(names,[1,1,1],'All three sound the same')
    const [mine,text]=await page.evaluate(()=>[$('#language').lang,$('#language').textContent])
    assert.equal(mine,text==='English'?'en':'ko')
  }],
  ['On a phone on its side the answer and Next are on the screen after a card',async(page,width,language)=>{
    if(width!==768) return
    const size=page.viewportSize()
    try {
      for(const height of [300,360]) for(const [truth,answer] of [[0,1],[0,2],[2,2]]) {
        await page.setViewportSize({width:740,height})
        await scene(page,{language,truth,night:[1,2,0],moves:[['item',0],['ask',1],['next',0],['ask',0],['next',0],['ask',0],['next',0],['decide',1]]})
        await page.evaluate(()=>scrollTo(0,1e6))
        await page.locator(`[data-action=answer][data-value="${answer}"]`).click()
        const out=await page.evaluate(()=>[...document.querySelectorAll('#play button')].map(n=>n.getBoundingClientRect()).filter(r=>r.top<0||r.bottom>innerHeight).length)
        assert.equal(out,0,`${height}: a button is off the screen`)
      }
    } finally { await page.setViewportSize(size) }
  }],
  ['The first morning says what the game is about, and no other one does',async(page,width,language)=>{
    const line=shared.labels.about?.[language]
    assert(line,'No such line')
    const shown=()=>page.evaluate(()=>[$('main').innerText,document.documentElement.scrollWidth-innerWidth])
    await page.evaluate(language=>{ localStorage.clear(); sessionStorage.clear(); lang=language; Object.assign(book,emptyBook()); g=begin(deal(1,book)); render(null,false) },language)
    const [words,over]=await shown()
    assert(words.includes(line),'It is not shown'); assert(over<=0,'It is too wide')
    assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('.item')].filter(n=>n.getBoundingClientRect().bottom>innerHeight+scrollY+400).length),0)
    const size=page.viewportSize()
    try {
      for(const [width,height] of [[667,375],[740,360],[844,390]]) {
        await page.setViewportSize({width,height})
        await page.evaluate(()=>scrollTo(0,0))
        assert(await page.evaluate(()=>{ const box=$('#play'), edge=box.getBoundingClientRect().right-parseFloat(getComputedStyle(box).paddingRight); return [...document.querySelectorAll('.item')].every(n=>n.getBoundingClientRect().right<=edge+1 && n.scrollWidth<=n.clientWidth) }),`${width}: a thing is wider than its place`)
        assert(await page.evaluate(line=>[...document.querySelectorAll('#rail span')].find(n=>n.textContent===line).getBoundingClientRect().bottom<=innerHeight,line),`${width}: it is below the screen`)
      }
    } finally { await page.setViewportSize(size) }
    await page.evaluate(()=>{ advance(g,'item',0); render(null,false) })
    assert(!(await shown())[0].includes(line),'It stays after the choice')
    await scene(page,{language,moves:[]})
    assert(!(await shown())[0].includes(line),'It comes back on a later day')
  }],
  ["From the third day on, next door's plan waits beside \"Another day\"",async(page,width,language)=>{
    const shown=()=>page.evaluate(()=>[...document.querySelectorAll('#play button')].map(n=>n.dataset.action))
    for(let n=0;n<dayDone.length;n++) { await scene(page,{language,moves:dayDone.slice(0,n)}); assert(!(await shown()).includes('visit'),'Too early') }
    // The last press of the day leads here, and the focus still goes to the next day.
    await click(page,'next')
    assert.deepEqual(await shown(),['replay','visit'])
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.action),'replay')
    assert.equal(await page.locator('[data-action=visit]').innerText(),next.open[language])
    for(const [day,there] of [[1,false],[2,false],[3,true],[40,true]]) {
      await page.evaluate(day=>{ g.day=day; render(null,false) },day)
      assert.equal((await shown()).includes('visit'),there,'Day '+day)
      if(!there) assert(await page.evaluate(()=>{ const box=$('#play').getBoundingClientRect(), one=$('[data-action=replay]').getBoundingClientRect(); return one.x>box.x+box.width/2 }),'The only button is not under the stamp')
    }
  }],
  ["On a phone on its side next door's button makes the result no longer, and next door's cards can be read",async(page,width,language)=>{
    if(width!==768) return
    const size=page.viewportSize()
    try {
      for(const [w,h] of [[568,320],[600,400],[667,375],[740,360]]) {
        await page.setViewportSize({width:w,height:h})
        await scene(page,{language,moves:dayDone})
        const [one,two]=await page.evaluate(()=>[1,3].map(day=>{ g.day=day; render(null,false); return $('#play').offsetHeight }))
        assert(two<=one+14,`${w}x${h}: ${two-one} px longer`)
      }
      await page.setViewportSize({width:844,height:390})
      await scene(page,{language,moves:dayDone})
      await press(page,'visit')
      assert.equal(await page.evaluate(()=>[...document.querySelectorAll('#hand .words')].filter(n=>n.getBoundingClientRect().top+20>innerHeight).length),0,'No text of a card is on the screen')
      assert(await page.evaluate(()=>['#time','#language'].every(n=>$(n).getBoundingClientRect().bottom<=$('#desk').getBoundingClientRect().top)),'The panel covers the top')
    } finally { await page.setViewportSize(size) }
  }],
  ["Next door's plans don't come again until all of a kind did, also after it was closed; a reload forgets",async(page,width,language)=>{
    if(width!==360) return
    await scene(page,{language,moves:dayDone})
    const seen={}
    for(let n=0;n<36;n++) {
      await press(page,'visit')
      const [kind,plan]=await page.evaluate(()=>{ const marks=visit.cards.slice().sort((a,b)=>a.topic-b.topic).map(c=>c.mark).join(''); return [planKind({marks,answer:visit.answer}),visit.decision+marks] })
      ;(seen[kind]??=[]).push(plan)
      await press(page,'judge',-1)
      if(n%3===0) await press(page,'leave')
    }
    for(const [kind,size] of [['pass',10],['heard',8],['guess',6]]) { const round=(seen[kind]??[]).slice(0,size); assert.equal(new Set(round).size,round.length,`${kind}: ${round}`) }
    assert(await page.evaluate(()=>shownPlans.size)>0)
    await page.reload()
    assert.equal(await page.evaluate(()=>shownPlans.size),0)
  }],
  ["Next door's stall looks the same whatever was decided today",async(page,width,language)=>{
    if(width!==360) return
    await scene(page,{language,moves:dayDone})
    const looks=await page.evaluate(()=>[0,1,2].map(decision=>{ g.decision=decision; visit={item:0,decision:0,answer:-1,cards:[0,1,2].map(topic=>({topic,mark:'Y',fact:topic*2})),pressed:null}; render(null,false); return canvas.toDataURL() }))
    assert.equal(new Set(looks).size,1,'The thing stands differently')
    await page.evaluate(()=>{ visit={...visit,answer:-1,pressed:0}; render(null,false) })
    assert.equal(await page.evaluate(()=>getComputedStyle($('.needs button[disabled]')).cursor),'default')
  }],
  ['Before the press nothing in the page tells which card is a guess',async(page,width,language)=>{
    await scene(page,{language,moves:dayDone})
    const {pages,cards,looks}=await page.evaluate(plans=>{
      const pages={}, cards=new Set(), looks=new Set()
      for(const help of [0,1]) for(const {item,...plan} of plans) {
        visit={item,decision:plan.decision,answer:plan.answer,cards:[2,0,1].map(i=>plan.cards[i]),pressed:null}
        hint=help
        render(null,false)
        for(const card of $('#hand').children) {
          const css=[card,card.querySelector('.words')].map(n=>{const s=getComputedStyle(n), b=[s,getComputedStyle(n,'::before'),getComputedStyle(n,'::after')]; return b.map(s=>[s.color,s.background,s.border,s.font,s.clipPath,s.boxShadow,s.content,s.transform,s.opacity].join()).join()})
          looks.add(css.join())
          card.querySelector('.words').textContent=''
          // All that is left is the seat and the title.
          const bare=card.cloneNode(true); bare.dataset.value=''; bare.querySelector('.num').textContent=''; cards.add(bare.outerHTML)
        }
        // How long the texts are moves the scene, and any reader sees that anyway.
        ;(pages[[help,item,plan.decision]]??=new Set()).add(document.documentElement.outerHTML.replace(/ (width|style)="[^"]*"/g,''))
      }
      visit=null; hint=0; render(null,false)
      return {pages:Object.values(pages).map(set=>set.size),cards:[...cards],looks:looks.size}
    },items.flatMap((_,item)=>rules.planList.map(plan=>({...plan,item,cards:[...plan.marks].map((mark,topic)=>tellings(item,plan.decision,topic,mark)[0])}))))
    assert.deepEqual([...new Set(pages)],[1],'The page is not the same for a guess and a customer')
    assert.equal(cards.length,1,cards.join('\n')); assert.equal(looks,1,'A card looks different')
    assert.equal(pages.length,2*3*ITEMS)
    // What a screen reader says is the title and the text.
    await neighbor(page,language,'GGY')
    const own=await page.evaluate(()=>visit.cards.map(c=>[c.topic,visitWords(c)]))
    for(const [topic,text] of own) assert.equal(await page.getByRole('button',{name:`${next.cards[topic][language]} ${text}`,exact:true}).count(),1,text)
    assert(!(await page.locator('body').innerText()).includes(next.guess[language]))
    for(const line of [next.title,items[0].item,next.machine,next.plans[0],next.aside,next.needs[0],next.task,next.pass]) assert((await page.locator('#desk').innerText()).includes(line[language]),line[0])
  }],
  ['After the press the guesses turn gold, the answer has a frame and the lines say why',async(page,width,language)=>{
    await scene(page,{language,moves:dayDone})
    const plans=rules.planList.flatMap((plan,n)=>[-1,0,1,2].map(topic=>({...plan,topic,item:n%ITEMS,cards:[...plan.marks].map((mark,i)=>tellings(n%ITEMS,plan.decision,i,mark)[0])})))
    const seen=await page.evaluate(plans=>plans.map(({topic,item,decision,answer,cards},n)=>{
      const order=n%2?[2,0,1]:[0,1,2]
      visit={item,decision,answer,cards:order.map(i=>cards[i]),pressed:null}
      hint=1
      render(null,false)
      ready=0
      $(`[data-action=judge][data-value="${topic<0?-1:order.indexOf(topic)}"]`).click()
      const of=(test)=>order.filter((_,i)=>test($('#hand').children[i])).sort()
      return {gold:of(n=>n.querySelector('.gold')??n.matches('.gold')),named:of(n=>n.textContent.includes(t(nextDoorWords.guess))),framed:of(n=>n.matches('.key')),
        frames:[...document.querySelectorAll('.key')].map(n=>getComputedStyle(n).outlineStyle+parseFloat(getComputedStyle(n).outlineWidth)),pass:$('#play .key')?.textContent??'',
        lines:[...document.querySelectorAll('#play .bubble p')].map(n=>n.textContent),needs:$('#play').textContent.includes(t(nextDoorWords.needs[decision])),
        left:document.querySelectorAll('[data-action=judge]:not([disabled]),[data-action=hint]').length,hint,rail:[...document.querySelectorAll('#rail button')].map(n=>n.textContent),
        covered:[...document.querySelectorAll('.status')].some(n=>{
          const a=n.getBoundingClientRect(), range=document.createRange()
          range.selectNodeContents(n.parentNode.querySelector('.words'))
          return [...range.getClientRects()].some(b=>a.left<b.right && b.left<a.right && a.top+2<b.bottom && b.top+2<a.bottom)
        }),focus:document.activeElement.id,live:$('#play').ariaLive,frozen:[item,decision,answer].join()===[visit.item,visit.decision,visit.answer].join()}
    }),plans)
    plans.forEach(({topic,marks,decision,answer},n)=>{
      const got=seen[n], name=[marks,decision,topic].join(' '), mark=marks[topic], what=topic<0?'pass':mark==='G'?'guess':'heard', guesses=[0,1,2].filter(i=>marks[i]==='G')
      const why=answer<0 ? next.why.pass[decision] : answer===2 ? next.why.next[marks[2]] : next.why.paid[marks[1]]
      const lines=topic===answer ? [next.right[what],why] : [next.wrong[what],answer<0?next.fine:next.missed.map((line,l)=>line.replace('{title}',next.cards[answer][l])),why]
      assert.deepEqual(got.lines,lines.map(line=>line[language]),name)
      assert.deepEqual([got.gold,got.named],[guesses,guesses],name)
      assert.deepEqual([got.framed,got.pass],answer<0?[[],next.pass[language]]:[[answer],''],name)
      assert.deepEqual(got.frames,['solid4'],name)
      assert.equal(got.covered,false,name+': the label covers the words')
      assert.deepEqual([got.left,got.hint,got.focus,got.live,got.needs,got.frozen],[0,0,'play','polite',true,true],name)
      assert.deepEqual(got.rail,[next.again[language],next.leave[language]])
    })
  }],
  ["Next door's plan leaves the save, the day and the book as they were",async(page,width,language)=>{
    if(width!==360) return // The same code at every size.
    await scene(page,{language,moves:dayDone})
    const kept=()=>page.evaluate(()=>[JSON.stringify({...localStorage}),JSON.stringify({...sessionStorage}),JSON.stringify([g,book,owed,unsaved])])
    await page.reload()
    const before=await kept(), screen=await page.locator('main').innerHTML()
    const same=async when=>assert.deepEqual(await kept(),before,when)
    await press(page,'visit'); await same('Opened')
    await press(page,'hint'); await press(page,'hint'); await same('Hint')
    for(let n=0;n<4;n++) { await press(page,'judge',n-1); await same('Pressed'); await press(page,'visit'); await same('Another one') }
    await page.reload(); await same('Reloaded')
    assert.equal(await page.locator('main').innerHTML(),screen,'A reload goes back to the result')
    await press(page,'visit'); await press(page,'judge',0); await press(page,'leave'); await same('Back')
    assert.equal(await page.locator('main').innerHTML(),screen,'The result is the same')
    // The language is saved as always, and nothing else with it.
    await press(page,'visit'); await press(page,'language'); await press(page,'language'); await same('Language there and back')
    // The next day starts from here as if nothing had happened.
    await press(page,'judge',0); await press(page,'leave'); await press(page,'replay')
    assert.deepEqual((await state(page)).g.day,6)
  }],
  ['A save from an older version goes on where it was, and is not rewritten',async(page,width)=>{
    if(width!==360) return // The same code at every size.
    for(const [phase,text] of oldSaves) {
      const key=await page.evaluate(()=>storageKey), stored=()=>page.evaluate(k=>localStorage.getItem(k),key)
      await page.evaluate(([k,v])=>{ sessionStorage.clear(); localStorage.clear(); localStorage.setItem(k,v) },[key,text])
      await page.reload()
      assert.equal(await stored(),text)
      const old=JSON.parse(text), {g,book}=await state(page)
      assert.deepEqual([g.phase,g.moves,g.dealt,book.items,book.day],[phase,old.moves,old.dealt,old.book.items,old.book.day])
      if(phase!=='end') continue
      await press(page,'visit'); await press(page,'judge',1); await press(page,'leave')
      assert.equal(await stored(),text)
    }
  }],
  ["The language changes next door's words and nothing else",async(page,width,language)=>{
    if(width!==360) return // The same code at every size.
    await scene(page,{language,moves:dayDone})
    await neighbor(page,language,'GYE',{hint:1})
    const look=()=>page.evaluate(()=>[JSON.stringify([visit,hint]),lang,$('#desk').innerText,[...$('#hand').children].map(n=>n.className).join()])
    for(const seat of [null,1]) {
      if(seat!==null) await press(page,'judge',seat)
      const [plan,,text,classes]=await look()
      await press(page,'language')
      const now=await look()
      assert.deepEqual([now[0],now[1],now[3]],[plan,1-language,classes])
      assert.notEqual(now[2],text)
      assert.equal(/[\uac00-\ud7a3]/.test(now[2]),!language,now[2])
      assert.equal(await page.evaluate(()=>document.activeElement.id),'language')
      await press(page,'language')
      assert.deepEqual(await look(),[plan,language,text,classes])
    }
  }],
  ['One hint: it opens and closes until the press, and another neighbor closes it',async(page,width,language)=>{
    if(width!==360) return // The same code at every size.
    await scene(page,{language,moves:dayDone})
    await press(page,'visit')
    const open=()=>page.evaluate(line=>$('#rail').textContent.includes(line),next.hint[language])
    assert.equal(await open(),false)
    await press(page,'hint'); assert.equal(await open(),true)
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.action),'hint')
    await press(page,'hint'); assert.equal(await open(),false)
    await press(page,'hint'); await press(page,'judge',-1); assert.equal(await open(),false)
    await press(page,'visit'); assert.equal(await open(),false)
    // Back on the result there is no hint left over either.
    await press(page,'hint'); await press(page,'judge',0); await press(page,'leave')
    assert.equal(await page.evaluate(()=>hint),0)
  }],
  ["Next door's screens ignore the first 0.4 seconds too",async(page,width,language)=>{
    await scene(page,{language,moves:dayDone})
    const seen=await page.evaluate(()=>{
      let now=performance.now()+1000
      performance.now=()=>now
      const press=name=>{ const b=$(`#desk [data-action=${name}]`); b?.click(); return visit ? visit.pressed===null ? 'plan' : 'answer' : 'result' }
      const seen=[]
      // A press on the button of the screen before, then one on the new screen just before and just after the time.
      for(const [name,then] of [['visit','judge'],['judge','visit'],['visit','judge'],['judge','leave'],['leave','visit']]) {
        seen.push(press(name)); now+=399; seen.push(press(then)); now+=2
      }
      seen.push(press('visit'))
      delete performance.now
      visit=null
      return seen
    })
    assert.deepEqual(seen,['plan','plan','answer','answer','plan','plan','answer','answer','result','result','plan'])
  }],
  ['Another neighbor brings another thing, and the first one is not from today',async(page,width,language)=>{
    if(width!==360) return // The same code at every size.
    await scene(page,{language,item:2,moves:dayDone,book:{items:[0,4]}})
    let last=2
    await click(page,'visit')
    for(let n=0;n<12;n++) {
      const item=await page.evaluate(()=>{ ready=0; const item=visit.item; $('[data-action=judge]').click(); ready=0; $('[data-action=visit]').click(); return item })
      assert([0,2,4].includes(item)); assert.notEqual(item,last); last=item
    }
    // On the first day with one finished thing there is nothing else to bring.
    await scene(page,{language,item:2,moves:dayDone})
    await click(page,'visit')
    assert.equal(await page.evaluate(()=>visit.item),2)
  }],
  ["On a phone on its side what comes of next door's plan is on the screen",async(page,width,language)=>{
    if(width!==768) return
    const size=page.viewportSize()
    try {
      for(const [w,height] of [[667,375],[740,360],[844,390]]) for(const marks of ['YYY','YYE']) {
        await page.setViewportSize({width:w,height})
        await scene(page,{language,moves:dayDone})
        await neighbor(page,language,marks)
        await page.evaluate(()=>scrollTo(0,1e6))
        await click(page,'judge',2)
        const [out,wide]=await page.evaluate(()=>[[...document.querySelectorAll('#play .bubble p,#rail button')].map(n=>n.getBoundingClientRect()).filter(r=>r.top<0||r.bottom>innerHeight).length,document.documentElement.scrollWidth-innerWidth])
        assert.deepEqual([out,wide],[0,0],`${w} ${marks}: off the screen`)
      }
    } finally { await page.setViewportSize(size) }
  }],
  ["Nothing covers the shop sign at next door's plan",async(page,width,language)=>{
    await scene(page,{language,moves:dayDone})
    const covered=await page.evaluate(()=>{
      const bad=[]
      for(let item=0;item<ITEMS;item++) for(const pressed of [null,1]) {
        visit={...nextDoorPlan([item],item),pressed}
        render(null,false)
        const s=$('#sign').getBoundingClientRect()
        if([...document.querySelectorAll('header>*')].some(n=>{const b=n.getBoundingClientRect(); return b.right>s.left && b.left<s.right && b.bottom>s.top || b.left<0 || b.right>innerWidth || b.height>44})) bad.push(item)
      }
      visit=null
      return bad
    })
    assert.deepEqual(covered,[])
  }],
  ['A link has a picture and a description, and the tab an icon',()=>{
    const html=readFileSync(join(root,'index.html'),'utf8'), base='https://electronicguy97.github.io/they-said-theyd-buy-it/'
    for(const name of ['name="description"','property="og:title"','property="og:description"','property="og:url"','name="twitter:card"']) assert(new RegExp(`<meta ${name} content="[^"]{5,}">`).test(html),name)
    const picture=html.match(/property="og:image" content="([^"]+)"/)?.[1]
    assert(picture?.startsWith(base) && existsSync(join(root,picture.slice(base.length))),'No picture')
    const png=readFileSync(join(root,picture.slice(base.length)))
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1200,630])
    assert(/<link rel="icon" href="data:image\/png;base64,[^"]+">/.test(html),'No icon')
  }],
  ['A finger has 44px for the stamps and the language on a phone',async(page,width,language)=>{
    if(width>760) return
    const size=page.viewportSize()
    try {
      for(const w of [width,375]) {
        await page.setViewportSize({width:w,height:size.height})
        await scene(page,{language})
        const seen=await page.evaluate(()=>['collection','language'].map(id=>{
          const node=$('#'+id), box=node.getBoundingClientRect(), x=box.left+box.width/2
          const hit=(x,y)=>document.elementFromPoint(x,y)?.closest('button')===node
          let height=0
          for(let y=.5;y<90;y++) height+=hit(x,y)
          return {height,top:hit(x,.5),below:hit(x,box.bottom+7),left:hit(box.left-1,box.top+5),right:hit(box.right+1,box.top+5)}
        }))
        for(const one of seen) assert(one.height>=44 && one.top && one.below && one.left && one.right,`${w}: ${JSON.stringify(one)}`)
        // Pressed at the edge of the screen the button moves away under the finger.
        for(const y of [0,1]) {
          for(const [id,done] of [['language',()=>lang],['collection',()=>$('#book').open]]) {
            await scene(page,{language})
            const [x,before]=[await page.evaluate(id=>{const b=$('#'+id).getBoundingClientRect(); return b.left+b.width/2},id),await page.evaluate(done)]
            await page.mouse.click(x,y,{delay:40})
            assert.notEqual(await page.evaluate(done),before,`${w}: ${id} pressed at ${y}`)
          }
          await page.evaluate(()=>shut())
        }
      }
    } finally { await page.setViewportSize(size) }
  }],
  ['The empty book of stamps says what it is for',async(page,width,language)=>{
    const line=()=>page.evaluate(()=>{
      openPage(0)
      const none=$('#page .none'), text=none?.textContent, clear=!none || none.getBoundingClientRect().bottom<=$('#page .slots').getBoundingClientRect().top
      shut()
      return [text,clear]
    })
    await scene(page,{language})
    assert.deepEqual(await line(),[shared.labels.stampsEmpty[language],true])
    for(const kept of [{stamps:[0]},{pieces:[1]}]) {
      await scene(page,{language,book:kept})
      assert.deepEqual(await line(),[undefined,true],JSON.stringify(kept))
    }
  }],
  ['The line under the stall keeps its buttons whole on a phone',async(page,width,language)=>{
    if(width>760) return
    const size=page.viewportSize()
    const look=()=>page.evaluate(()=>{
      const box=$('#rail'), text=box.querySelector('span')?.getBoundingClientRect()
      return {out:[...box.querySelectorAll('button,strong,span')].filter(n=>{const r=n.getBoundingClientRect(); return r.width && (r.left<0 || r.right>innerWidth || n.scrollWidth>n.clientWidth+1)}).length,page:document.documentElement.scrollWidth-innerWidth,text:text?.width}
    })
    try {
      for(const w of [width,375]) {
        await page.setViewportSize({width:w,height:size.height})
        for(const big of [false,true]) {
          await page.evaluate(big=>{ for(const n of document.querySelectorAll('style.big')) n.remove(); if(big) document.head.insertAdjacentHTML('beforeend','<style class="big">#rail *{font-size:26px!important}</style>') },big)
          for(const dealt of ['morning','right','wrong','cart']) {
            await scene(page,{language,truth:dealt==='cart'?1:0,moves:dealt==='morning'?[]:[['item',0],...[0,1,2].flatMap(()=>[['ask',0],['next',0]]),['decide',{right:0,wrong:2,cart:1}[dealt]],['answer',-1],['next',0],['answer',-1],['next',0]]})
            if(dealt==='morning') await page.evaluate(()=>{ g=begin(deal(1,emptyBook())); render(null,false) })
            const seen=await look()
            assert.deepEqual([seen.out,seen.page],[0,0],`${w} ${dealt} ${big}`)
            if(dealt==='morning' && w<=360) assert(seen.text>w*.85,`${w}: the text is ${seen.text}px wide`)
          }
        }
      }
    } finally { await page.setViewportSize(size); await page.evaluate(()=>{ for(const n of document.querySelectorAll('style.big')) n.remove() }) }
  }],
  ['High contrast shows which tab is open and which Wednesdays were seen',async(page,width,language)=>{
    await page.emulateMedia({forcedColors:'active',reducedMotion:'reduce'})
    try {
      await scene(page,{language,book:{items:[0],wednesdays:[0]}})
      const pips=await page.evaluate(()=>[...document.querySelectorAll('.pips i')].slice(0,2).map(n=>getComputedStyle(n).backgroundColor))
      assert.notEqual(pips[0],pips[1])
      for(const n of [0,1,2]) {
        const tabs=await page.evaluate(n=>{ openPage(n); const all=[...document.querySelectorAll('nav button')].map(b=>getComputedStyle(b).backgroundColor); shut(); return all },n)
        assert.deepEqual(tabs.map(color=>tabs.filter(c=>c===color).length),[0,1,2].map(i=>i===n?1:2),`${n}: ${tabs}`)
      }
    } finally { await page.emulateMedia({forcedColors:'none',reducedMotion:'reduce'}) }
  }],
  ['The time on the result touches neither the sign nor the stamp',async(page,width,language)=>{
    if(width>440) return
    for(const book of [{},{gained:5}]) for(let item=0;item<ITEMS;item++) {
      await scene(page,{language,item,book,moves:dayDone})
      const seen=await page.evaluate(()=>{
        const box=node=>node.getBoundingClientRect(), time=box($('#time'))
        const meets=[...document.querySelectorAll('#sign,#effect *,.mark,#collection,#play')].filter(n=>{const b=box(n); return b.width && b.right>time.left && b.left<time.right && b.bottom>time.top && b.top<time.bottom}).map(n=>n.id||n.className)
        return [getComputedStyle($('#time')).fontSize,$('#time').scrollWidth>$('#time').clientWidth+1,meets]
      })
      assert.deepEqual(seen,[width===320 && !language?'10px':'11px',false,[]],`item ${item}`)
    }
  }],
  ['A save brings nothing into the day that no day is dealt',()=>{
    const g=begin(deal(3,emptyBook())), saved=JSON.parse(pack(0,emptyBook(),g))
    Object.assign(saved.dealt,{extra:1,phase:'end',cards:[1]})
    const back=unpack(JSON.stringify(saved))
    assert.deepEqual(back.g,g)
    assert.deepEqual(JSON.parse(pack(0,back.book,back.g)).dealt,JSON.parse(JSON.stringify(g.dealt)))
  }]
]
// One finished day, and next door with exactly these three cards in the order of the topics.
const dayDone=[['item',0],...[0,1,2].flatMap(()=>[['ask',0],['next',0]]),['decide',0],['answer',1],['next',0],['answer',2],['next',0]]
const next=shared.nextDoorWords
const neighbor=(page,language,marks,{decision=0,item=0,hint:help=0}={})=>{
  const plan=rules.planList.find(p=>p.marks===marks && p.decision===decision)
  const cards=[...marks].map((mark,topic)=>tellings(item,decision,topic,mark)[0])
  return page.evaluate(([l,plan,help])=>{ lang=l; visit=plan; hint=help; ready=0; render(null,false) },[language,{item,decision,answer:plan.answer,cards,pressed:null},help])
}
// Put one exact day on the screen by replaying its moves.
async function scene(page,{language=0,item=0,truth=0,night=[1,2,0],told=[],hard=[0,1,2],moves=[],book:kept={}}) {
  await page.evaluate(({language,item,truth,night,told,hard,moves,kept})=>{
    ready=0
    visit=null
    localStorage.clear(); sessionStorage.clear()
    lang=language
    Object.assign(book,emptyBook(),{day:5},kept)
    g=begin({...deal(5,emptyBook()),stall:[[item,truth],[(item+1)%6,0],[(item+2)%6,0]],order:[0,1,2],queue:true,festival:true,hard,leadingFirst:[false,false,false],wording:[0,0,0],night,swap:0,told})
    for(const [a,v] of moves) {advance(g,a,v); record(book,g)}
    save('round')
    render(null,false)
  },{language,item,truth,night,told,hard,moves,kept})
}
async function faultChecks(browser) {
  const failed=[]
  const run=async(name,check,...args)=>{
    try { await check(...args) } catch(e) { failed.push(name+(args.length>1?` (${args[1]}, ${['en','ko'][args[2]]})`:'')+': '+String(e.message).split('\n').slice(0,4).join(' ').slice(0,420)) }
  }
  for(const [name,check] of faults) if(!check.length) await run(name,check)
  await Promise.all([320,360,768,1200].flatMap(width=>[0,1].map(async language=>{
    const page=await open(browser,width,{reducedMotion:'reduce'})
    for(const [name,check] of faults) if(check.length) await run(name,check,page,width,language)
    await page.context().close()
  })))
  assert.equal(failed.length,0,failed.length+' reported faults:\n'+failed.join('\n'))
  console.log(`Reported faults: ${faults.length} checks at four sizes in two languages`)
}

// ---- Screens ----
mkdirSync(join(root,'shots'),{recursive:true})
const errors=[]
async function open(browser,width,options={}) {
  const context=await browser.newContext({viewport:{width,height:{320:568,360:640}[width]??700},offline:true,...options})
  const page=await context.newPage()
  page.setDefaultTimeout(4000)
  page.on('pageerror',e=>errors.push(e))
  page.on('console',m=>{if(m.type()==='error') errors.push(m.text())})
  page.on('request',req=>{if(!req.url().startsWith('file:')) errors.push(req.url())})
  await page.goto(browser.url??url)
  return page
}
const state=page=>page.evaluate(()=>JSON.parse(JSON.stringify({g,book})))
const settled=page=>page.waitForFunction(()=>performance.now()>=ready)
const click=async(page,action,value)=>{await settled(page); return page.locator(`[data-action="${action}"]`+(value===undefined?'':`[data-value="${value}"]`)).first().click()}

// Run side by side, and report everything that failed instead of the first.
async function all(parts) {
  const failed=(await Promise.allSettled(parts)).filter(r=>r.status==='rejected').map(r=>r.reason)
  if(failed.length) throw new Error(failed.map(e=>String(e.stack)).join('\n'))
}

// Collect every panel, card and hint of every path, then measure each different one.
async function everyScreen(browser,width,language) {
  const page=await open(browser,width,{reducedMotion:'reduce'})
  // The line about saving takes room at the top, so measure with it.
  await page.evaluate(language=>{lang=language; unsaved='nowhere'; showUnsaved()},language)
  // Words the browser had to break in the middle take up more than one box.
  await page.evaluate(()=>{window.broken=box=>{
    const words=[], walk=document.createTreeWalker(box,NodeFilter.SHOW_TEXT), range=document.createRange()
    while(walk.nextNode()) for(const m of walk.currentNode.data.matchAll(/[^\s\u00a0-]+/g)) {
      range.setStart(walk.currentNode,m.index); range.setEnd(walk.currentNode,m.index+m[0].length)
      if(range.getClientRects().length>1) words.push(m[0])
    }
    return words
  }})
  const result=await page.evaluate(({days,orders,language,plans})=>{
    lang=language
    const problems=[]
    const top=[2,2,2]
    let states=0, screens=0
    const text=html=>html.replace(/<[^>]*>/g,' ')
    for(let item=0;item<ITEMS;item++) {
      const found={}
      const look=()=>{
        states++
        const f=found[g.phase]??={panel:new Set(),rail:new Set(),slot:[new Set(),new Set(),new Set()],id:g.phase}
        f.panel.add(dialogue())
        for(hint of hints[g.phase] && !onlyLeading(g) ? [0,1,2,3] : [0]) f.rail.add(rail())
        hint=0
        for(let i=0;i<3;i++) f.slot[g.cards[i]?.topic??i].add(cardSlot(i))
      }
      const save=()=>({...g,moves:[],cards:g.cards.map(c=>({...c})),answers:g.answers.slice()})
      const nightfall=()=>{
        look()
        for(const [a,v] of actions(g)) {
          const before=save()
          advance(g,a,v)
          nightfall()
          g=before
        }
      }
      for(const [truth,queue,festival] of days) for(const level of [0,1]) for(let mask=0;mask<8;mask++) for(const first of [2,1]) {
        if(first===1 && mask) continue
        // From the third day on the result has one more button.
        const day={...deal(first===1?1:3,emptyBook()),stall:[[item,truth],[(item+1)%6,0],[(item+2)%6,0]],order:first===1?[1,2,0]:[0,1,2],queue,festival,
          hard:level?[0,1,2]:[],wording:[level,level,level],swap:mask&1,told:level?[...Array(42).keys()]:[]}
        g=begin(day)
        book.gained=0
        look()
        advance(g,'item',0)
        for(let i=0;i<3;i++) { look(); advance(g,'ask',onlyLeading(g)?1:mask>>i&1); look(); advance(g,'next') }
        look()
        // Ask each customer again and get the other answer, or the same one.
        if(first===2) for(let i=0;i<3;i++) for(const other of [0,1]) {
          const before=save()
          advance(g,'again',i); look(); advance(g,'ask',Number(g.cards[i].leading)^other); look(); advance(g,'next'); look()
          g=before
        }
        for(const d of [0,1,2]) for(const night of mask%3?[orders[mask%6]]:orders) {
          const before=save()
          g.night=night
          // A new piece, the piece that completes the speech, or one won before.
          Object.assign(book,[{pieces:[0],gained:g.day},{pieces:[0,1,2],gained:g.day},{pieces:[0],gained:0}][night[0]])
          advance(g,'decide',d)
          nightfall()
          g=before
        }
      }
      // Next door before the press and after each of the four.
      for(const {decision,answer,cards} of plans.filter(plan=>plan.item===item)) for(const pressed of [null,-1,0,1,2]) {
        states++
        visit={item,decision,answer,cards,pressed}
        const f=found[pressed===null?'plan':'judged']??={panel:new Set(),rail:new Set(),slot:[new Set(),new Set(),new Set()],id:'visit'}
        f.panel.add(dialogue())
        for(hint of pressed===null?[0,1]:[0]) f.rail.add(rail())
        hint=0
        for(const i of [0,1,2]) f.slot[i].add(cardSlot(i))
      }
      visit=null
      for(const f of Object.values(found)) {
        document.body.dataset.phase=f.id
        const tallest=(set,put,box)=>{
          let best='',height=-1
          for(const html of set) {
            screens++
            if(/undefined|null|NaN|\[object|>\s*<\/(strong|small|q)>/.test(html)) problems.push(['text',lang,item,f.id,text(html)])
            put(html)
            const h=box().getBoundingClientRect().height
            for(const word of broken(box())) problems.push(['broken',lang,item,f.id,word])
            if(h>height) { height=h; best=html }
            for(const card of box().querySelectorAll('.card')) {
              const [a,b]=['.num','.small,.status'].map(s=>card.querySelector(s)?.getBoundingClientRect())
              if(a && b && a.right>b.left && b.right>a.left && a.bottom>b.top && b.bottom>a.top) problems.push(['covered',lang,item,f.id,card.textContent.trim()])
            }
            for(const node of box().querySelectorAll('button,.card,.bubble,.mark,strong,small,.words,.status')) {
              if(node.scrollWidth>node.clientWidth+1 && getComputedStyle(node).display!=='inline') problems.push(['wide',lang,item,f.id,node.className,node.textContent.trim()])
            }
          }
          put(best)
        }
        $('#hand').innerHTML='<div></div><div></div><div></div>'
        const put=s=>html=>{$(s).innerHTML=html}
        f.slot.forEach((set,i)=>tallest(set,html=>{$('#hand').children[i].outerHTML=html},()=>$('#hand').children[i].parentNode))
        tallest(f.panel,put('#play'),()=>$('#play'))
        tallest(f.rail,put('#rail'),()=>$('#rail'))
        // The tallest panel, hint and three cards together must still fit without scrolling.
        const last=(f.id==='morning' && innerWidth<761?$('#rail'):$('#hand')).getBoundingClientRect().bottom
        if(last>innerHeight || document.documentElement.scrollWidth>innerWidth) problems.push(['tall',lang,item,f.id,Math.ceil(last)])
      }
    }
    return {problems,states,screens}
  },{days,orders,language,plans:everyPlan()})
  assert.deepEqual(result.problems.slice(0,12),[],`${width} ${['en','ko'][language]}: ${result.problems.length} problems\n${result.problems.slice(0,40).map(p=>p.join(' | ')).join('\n')}`)
  // The book, full and empty.
  for(const full of [true,false]) for(const n of [0,1,2]) {
    const bad=await page.evaluate(({language,full,n})=>{
      lang=language
      const all=k=>full?[...Array(k).keys()]:[]
      Object.assign(book,{pieces:all(3),items:all(6),wednesdays:all(18),said:all(36),stamps:all(8),last:null})
      g=begin(deal(9,book))
      render(null,false)
      openPage(n)
      const box=$('#book').getBoundingClientRect(), bad=[]
      if(box.bottom>innerHeight || box.right>innerWidth || $('#page').scrollWidth>$('#page').clientWidth) bad.push(`book ${box.bottom} ${box.right} ${$('#page').scrollWidth}/${$('#page').clientWidth}`)
      for(const node of $('#book').querySelectorAll('button,h2,li,strong,small,q')) if(node.scrollWidth>node.clientWidth+1 && getComputedStyle(node).display!=='inline') bad.push(node.textContent)
      if(/undefined|null/.test($('#book').textContent)) bad.push('text')
      bad.push(...broken($('#book')))
      return bad
    },{language,full,n})
    assert.deepEqual(bad,[],`${width} book ${language} ${n} ${bad.slice(0,6)}`)
    if(full && [360,1200].includes(width) && language===(width===360?1:0)) await page.screenshot({path:join(root,'shots',`book-${['stamps','said','wednesdays'][n]}-${width}.png`)})
    await page.evaluate(()=>$('#book').close())
  }
  await page.context().close()
  console.log(`Screens ${width} ${['English','Korean'][language]}: ${result.states} states, ${result.screens} different pieces of text measured`)
}

// Every phase of every item, as a picture.
async function pictures(browser,width,language) {
  const page=await open(browser,width,{reducedMotion:'reduce'})
  for(let item=0;item<ITEMS;item++) {
    const truth=item%3
    let count=0
    const shot=async name=>page.screenshot({path:join(root,'shots',`${items[item].id}-${String(++count).padStart(2,'0')}-${name}-${width}.png`)})
    const go=(...list)=>page.evaluate(list=>{for(const [a,v] of list) {advance(g,a,v);record(book,g)} render(null,false)},list)
    await page.evaluate(({item,truth,language})=>{
      lang=language
      Object.assign(book,emptyBook(),{last:[(item+5)%6,[1,0,1,2,1,2][item],[0,0,1,1,2,2][item]],items:[(item+5)%6],wednesdays:[(item+5)%6*3+1],pieces:item?[item%3]:[]})
      g=begin({...deal(3,book),stall:[[(item+1)%6,0],[item,truth],[(item+2)%6,0]],order:[0,1,2],hard:[0,2],queue:true,festival:true,leadingFirst:[true,false,true],wording:[0,1,0],night:[2,1,0],swap:0,told:innerWidth>1000?[...Array(42).keys()]:[]})
      render(null,false)
    },{item,truth,language})
    await shot('morning')
    await go(['item',1]); await shot('ask')
    await go(['ask',1]); await shot('torn')
    await go(['next',0],['ask',0]); await shot('fact')
    await go(['next',0],['ask',0],['next',0],['again',0],['ask',0],['next',0]); await shot('choose')
    await go(['choose',0]); await shot('dusk')
    const other=(truth+1)%3
    await go(['decide',other]); await shot('night')
    await go(['answer',0]); await shot('cut')
    await go(['next',0],['answer',(await state(page)).g.objections[1]]); await shot('flip')
    await go(['change',0]); await shot('change')
    await go(['decide',truth]); await shot('saved')
    await page.evaluate(({truth,language})=>{const d=g.dealt; g=begin(d); for(const [a,v] of [['item',1],['ask',0],['next',0],['ask',0],['next',0],['ask',0],['next',0],['decide',truth]]) advance(g,a,v)
      for(const topic of g.objections) {advance(g,'answer',topic); advance(g,'next')} record(book,g); render(null,false)},{truth})
    await shot('piece')
    await page.evaluate(({other})=>{const d=g.dealt; g=begin(d); for(const [a,v] of [['item',1],['ask',0],['next',0],['ask',0],['next',0],['ask',0],['next',0],['decide',other],['answer',-1],['next',0],['answer',-1],['next',0]]) advance(g,a,v)
      record(book,g); render(null,false)},{other})
    await shot('wrong')
  }
  await page.context().close()
}

// The real thing: only keys and clicks from here on.
async function playByKeyboard(browser) {
  const page=await open(browser,360)
  assert.equal(await page.title(),"They Said They'd Buy It",'English first')
  async function key(action,value,press='Enter') {
    await settled(page)
    for(let i=0;i<16;i++) {
      const at=await page.evaluate(([a,v])=>{
        const e=document.activeElement, s=getComputedStyle(e)
        return e.dataset?.action===a && (v===undefined || Number(e.dataset.value)===v) && {
          ring:e.matches(':focus-visible') && s.outlineStyle!=='none' && parseFloat(s.outlineWidth)>=3 || s.boxShadow.includes('rgb(2, 112, 129)')}
      },[action,value])
      if(at) { assert(at.ring,'No visible focus on '+action); await page.keyboard.press(press); return }
      await page.keyboard.press('Tab')
    }
    assert.fail('Unreachable by keyboard '+action+' '+value)
  }
  // Reload and switch the language at every single step of the first day.
  const check=async()=>{
    const before=await state(page)
    await page.reload()
    assert.deepEqual(await state(page),before,'Reload in '+before.g.phase)
    const old=await page.evaluate(()=>lang)
    await key('language')
    assert.deepEqual(await state(page),before,'Language in '+before.g.phase)
    await page.reload()
    assert.equal(await page.evaluate(()=>lang),1-old,'The language is remembered')
    assert.equal(await page.evaluate(()=>document.documentElement.lang),['en','ko'][1-old])
  }
  await check()
  await key('item',0,'Space')
  assert.equal(await page.locator('[data-action=ask]').count(),1,'One leading question first')
  assert.equal(await page.locator('[data-action=hint]').count(),0)
  await page.keyboard.press('Tab')
  await check()
  await key('ask',1); await check()
  assert.equal(await page.locator('.hole').count(),1)
  await key('next')
  for(let i=1;i<3;i++) { await key('ask',0); await check(); await key('next'); await check() }
  assert.equal(await page.locator('[data-action=again]').count(),0,'No second chance on the first day')
  // The first objection asks for the gold card, and the machine cuts it.
  await key('decide',0); await check()
  await key('answer',0); await check()
  assert.equal((await state(page)).g.answers[0].result,'cut')
  assert.equal(await page.locator('.scrap').count(),1)
  await key('next'); await key('answer',-1); await key('next'); await check()
  await key('replay'); await check()
  await key('item',1); await key('ask',1); await check()
  assert.match(await page.locator('[data-action=again]').textContent(),/once today|오늘 한 번/)
  await key('again',0); await check()
  await key('back'); await check()
  assert.equal(await page.locator('[data-action=choose],[data-action=next]').count(),1)
  await key('again',0); await check()
  await key('ask',0); await check()
  await key('next'); await check()
  assert.equal(await page.locator('[data-action=choose]').count(),2,'Both answers are offered')
  await key('choose',1); await check()
  for(let i=1;i<3;i++) { await key('ask',0); await key('next') }
  assert.equal(await page.locator('[data-action=again]').count(),0)
  const {g}=await state(page), wins=(await state(page)).book.wednesdays.length
  await key('decide',g.truth); await check()
  for(let i=0;i<2;i++) {
    const now=(await state(page)).g
    await key('answer',now.cards.findIndex(c=>c.topic===now.objections[i])); await check()
    await key('next'); await check()
  }
  assert.equal(stamp((await state(page)).g),'piece','Asking again does not cost the piece')
  assert.match(await page.locator('.why').textContent(),/own words|손님이 한 말/)
  assert.equal(await page.locator('#rail [data-action=book]').textContent(),await page.evaluate(n=>`${label('wednesdays')} ${n} / 18`,wins+1))
  // The book by keyboard: focus stays inside and comes back.
  await key('book',2)
  assert.equal(await page.locator('.week canvas').count(),wins+1)
  for(let i=0;i<9;i++) { await page.keyboard.press('Tab'); assert(await page.evaluate(()=>!document.activeElement || document.activeElement===document.body || $('#book').contains(document.activeElement))) }
  await key('book',1)
  assert.equal(await page.locator('.said li').count(),(await state(page)).book.said.length)
  await page.keyboard.press('Escape')
  assert(await page.evaluate(()=>!$('#book').open && $('#rail').contains(document.activeElement)))
  await key('replay'); await check()
  assert.equal((await state(page)).book.last[0],g.item)
  await page.context().close()
  console.log((browser.url?'Single file':'Folder')+': keyboard only, reload and language at every step, book')
}

// Next door's plan from the end of the third day, with keys only.
async function visitByKeyboard(browser) {
  const page=await open(browser,360,{reducedMotion:'reduce'})
  await page.evaluate(()=>{
    for(let day=1;day<4;day++) {
      book.day=day; g=begin(deal(day,book))
      for(let list;(list=actions(g)).length;) { advance(g,...list[0]); record(book,g) }
    }
    save('round'); render('#play button',false)
  })
  const on=()=>page.evaluate(()=>[document.activeElement.dataset.action??document.activeElement.id,document.activeElement.dataset.value??''].join(' ').trim())
  const before=await page.evaluate(()=>JSON.stringify([{...localStorage},{...sessionStorage}]))
  assert.equal(await on(),'replay')
  await page.keyboard.press('Tab'); assert.equal(await on(),'visit')
  await page.keyboard.press('Enter')
  // Enter does nothing until the player has gone to a choice. The first Tab goes there.
  for(const [tabs,want,press] of [[1,'judge -1','Enter'],[3,'judge 0','Space'],[5,'judge 2','Enter']]) {
    await settled(page)
    assert.equal(await on(),'play')
    await page.keyboard.press('Enter')
    assert.equal(await page.evaluate(()=>visit.pressed),null)
    const way=[]
    for(let n=0;n<tabs;n++) { await page.keyboard.press('Tab'); way.push(await on()); if(await on()==='hint') await page.keyboard.press('Space') }
    assert.deepEqual(way,['judge -1','hint','judge 0','judge 1','judge 2'].slice(0,tabs))
    assert.equal(await on(),want)
    assert(await page.evaluate(()=>{const s=getComputedStyle(document.activeElement); return document.activeElement.matches(':focus-visible') && s.outlineStyle!=='none' && parseFloat(s.outlineWidth)>=3}),'No visible focus')
    await page.keyboard.press(press)
    assert.equal(await page.evaluate(()=>visit.pressed),Number(want.split(' ')[1]))
    await settled(page)
    assert.equal(await on(),'play')
    await page.keyboard.press('Tab'); assert.equal(await on(),'visit')
    if(tabs<5) await page.keyboard.press('Enter')
  }
  await page.keyboard.press('Tab'); assert.equal(await on(),'leave')
  await page.keyboard.press('Enter')
  assert.equal(await on(),'visit','The focus is back where it started')
  assert.equal((await state(page)).g.phase,'end')
  assert.equal(await page.evaluate(()=>JSON.stringify([{...localStorage},{...sessionStorage}])),before)
  await page.context().close()
  console.log((browser.url?'Single file':'Folder')+": next door's plan with keys only")
}

async function badStorage(browser) {
  const shaky=await open(browser,360,{reducedMotion:'reduce'})
  const name=await shaky.evaluate(()=>storageKey)
  for(const text of ['{','null','[1,2]','{"book":{"pieces":"x","last":[9,9,9]},"dealt":{"day":2},"moves":[["decide",7]]}']) {
    await shaky.evaluate(([k,v])=>{localStorage.setItem(k,v); sessionStorage.clear()},[name,text])
    await shaky.reload()
    await click(shaky,'item',0)
    assert.equal((await state(shaky)).g.phase,'ask')
  }
  await shaky.addInitScript(()=>{for(const name of ['localStorage','sessionStorage']) Object.defineProperty(window,name,{get(){throw new DOMException('Blocked','SecurityError')}})})
  await shaky.reload()
  for(let n=1;n<=3;n++) {
    await click(shaky,'item',0)
    for(let i=0;i<3;i++) { await click(shaky,'ask'); await click(shaky,'next') }
    await click(shaky,'decide',(await state(shaky)).g.truth)
    for(let i=0;i<2;i++) { await click(shaky,'answer',-1); await click(shaky,'next') }
    assert.equal(await shaky.evaluate(()=>document.getAnimations().length),0,'Reduced motion')
    const now=await state(shaky)
    assert.equal(now.book.items.length,n); assert.equal(now.book.wednesdays.length,n)
    await click(shaky,'replay')
  }
  await shaky.context().close()
  console.log((browser.url?'Single file':'Folder')+': damaged and blocked storage')
}

// A phone: only taps on what is really on the screen, two whole days and the book, in both languages.
async function playByTouch(browser) {
  const page=await open(browser,360,{hasTouch:true,isMobile:true,deviceScaleFactor:3})
  assert.equal(await page.evaluate(()=>matchMedia('(pointer:coarse)').matches && innerWidth),360)
  // Watch every frame, because a phone also moves for something that sticks out during an animation.
  await page.evaluate(()=>{
    window.widest=new Set()
    const look=()=>{ if(document.documentElement.scrollWidth>360) widest.add(g.phase); requestAnimationFrame(look) }
    look()
  })
  // Tap the middle of a button by its place on the screen, so anything lying over it would get the tap instead.
  const tap=async(action,value)=>{
    await settled(page)
    const inBook=await page.evaluate(()=>$('#book').open) ? '#book ' : ''
    const box=await page.locator(`${inBook}[data-action="${action}"]`+(value===undefined?'':`[data-value="${value}"]`)).first().boundingBox()
    assert(box.y>=0 && box.y+box.height<=640,action+' is off the screen')
    assert(box.width>=24 && box.height>=24,action+' is too small for a finger')
    await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2)
  }
  const phase=async name=>page.waitForFunction(name=>g.phase===name,name)
  for(const n of [1,2]) {
    await phase('morning')
    if(n===1) await tap('item',0)
    else {
      // The second day starts with a tap on the painted stall.
      await settled(page)
      const [x,y]=await page.evaluate(()=>{const r=canvas.getBoundingClientRect(); return [r.left+r.width/2-10*r.height/124,r.top+72*r.height/124]})
      await page.touchscreen.tap(x,y)
    }
    for(let i=0;i<3;i++) {
      await phase('ask'); await tap('ask',n===1?1:0); await phase('heard')
      if(n===2 && !i) { await tap('again',0); await phase('ask'); await tap('back'); await phase('heard') }
      await tap('next')
    }
    await phase('dusk'); await tap('hint')
    assert.equal(await page.locator('#rail span').count(),1)
    const {g}=await state(page)
    await tap('decide',g.truth)
    for(let i=0;i<2;i++) {
      await phase('night')
      const now=(await state(page)).g
      await tap('answer',now.cards.findIndex(c=>c.topic===now.objections[i]))
      await phase('reply'); await tap('next')
    }
    await phase('end')
    await tap('book',2); await tap('book',0); await tap('shut')
    assert.equal(await page.evaluate(()=>$('#book').open),false)
    await tap('language')
    assert.equal(await page.evaluate(()=>lang),n%2)
    if(n===1) await tap('replay')
  }
  assert.equal((await state(page)).book.wednesdays.length,2)
  await page.waitForTimeout(400)
  assert.deepEqual(await page.evaluate(()=>[visualViewport.scale,scrollX,[...widest]]),[1,0,[]],'The page zooms or moves sideways')
  await page.context().close()
  console.log((browser.url?'Single file':'Folder')+': taps only at 360x640, both languages')
}

async function playByMouse(browser) {
  const page=await open(browser,1200)
  const shot=name=>browser.url || page.screenshot({path:join(root,'shots',name)})
  await page.evaluate(()=>{g=begin(deal(2,book)); render(null,false)})
  const {g}=await state(page)
  // The painted item in the middle of the stall is the second button.
  await page.mouse.click(600-10*322/124,200)
  assert.equal((await state(page)).g.item,g.stall[1][0])
  await page.waitForTimeout(460)
  // It is gone after 0.8 seconds, so it is counted when it comes and not when a busy computer gets to look.
  await page.evaluate(()=>{ window.flights=0; new MutationObserver(all=>{ for(const {addedNodes} of all) for(const node of addedNodes) flights+=Number(node.className?.startsWith('flight')) }).observe(document.body,{childList:true}) })
  await click(page,'ask',1)
  assert.equal(await page.evaluate(()=>flights),1)
  await shot('flight-1200.png')
  await click(page,'next')
  await click(page,'hint')
  assert.equal(await page.locator('#rail span').count(),1)
  for(let i=0;i<2;i++) { await click(page,'ask',0); await click(page,'next') }
  await click(page,'decide',0); await click(page,'answer',0)
  assert.equal(await page.locator(':focus-visible').count(),0,'The ring is for the keyboard, not for the mouse')
  await page.waitForTimeout(1050)
  await shot('cut-1200.png')
  await click(page,'book',0)
  await settled(page)
  await page.mouse.click(5,5)
  assert.equal(await page.evaluate(()=>$('#book').open),false,'A click outside closes the book')
  await page.context().close()
}

try {
  if(!process.argv.includes('faults') && !process.argv.includes('screens')) { texts(); ruleChecks(); wednesdayChecks(); saveChecks(); oldSaveChecks(); nextDoorChecks() }
  // The single file is always built from what is being tested, and plays through the same tests.
  const single=build()
  assert.doesNotMatch(single,/(src|href)=(?!"data:)|@import|url\(/,'The single file points outside itself')
  const browser=await chromium.launch({headless:true,executablePath,args:['--disable-background-networking']})
  try {
    if(process.argv.includes('faults')) await faultChecks(browser)
    else if(process.argv.includes('screens')) await all([320,360,768,1200].flatMap(width=>[0,1].map(language=>everyScreen(browser,width,language))))
    else await all([faultChecks(browser),...[playByKeyboard,visitByKeyboard,badStorage,playByMouse,playByTouch].map(play=>play({url:builtUrl,newContext:o=>browser.newContext(o)})),...[320,360,768,1200].flatMap(width=>[0,1].map(language=>everyScreen(browser,width,language))),pictures(browser,360,1),pictures(browser,1200,0),playByKeyboard(browser),visitByKeyboard(browser),badStorage(browser),playByMouse(browser),playByTouch(browser)])
    assert.deepEqual(errors,[])
  } finally {await browser.close()}
  console.log('All passed in',Math.round((Date.now()-started)/1000)+'s')
} catch(e) {
  console.error(String(e.stack).slice(0,9000))
  process.exitCode=1
} finally {clearTimeout(timeout)}
