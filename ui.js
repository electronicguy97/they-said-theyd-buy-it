const $ = selector => document.querySelector(selector)
const storageKey = 'they-said-theyd-buy-it-v1'
// Every tab shares one save with the collection and the latest round, and keeps its own round for itself.
// The browser may refuse either, also just for being asked, so they are only named inside a try.
const shared = () => localStorage
const own = () => sessionStorage
function read(storage) {
  try { return storage().getItem(storageKey) } catch { return null }
}
function write(storage, text) {
  try { storage().setItem(storageKey, text); return true } catch { return false }
}
// What a reload brings back.
const saved = () => read(own) ?? read(shared)
let {lang, book, g, owed} = unpack(saved())
// The name of the line that says what could be lost, or '' when all is well.
let unsaved = ''
let hint = 0
// Next door's plan while the player looks at one. No save knows of it, and the finished day under it stays as it is.
let visit = null
const shownPlans = new Set() // next door, until the page is loaded again
let page = 0
// Presses before this moment belong to the screen that has just gone.
let ready = 0
function settle() { ready = performance.now()+400 }
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const timeslot = {morning:0, ask:1, heard:1, choose:1, dusk:2, night:3, reply:3, change:3, end:4}
const pages = ['book','said','wednesdays']
const t = pair => pair[lang]
const label = name => t(labels[name])
const isHard = topic => Number(g.hard.includes(topic))
const question = leading => {
  const topic = g.order[g.turn]
  return t(items[g.item].questions[topic][leading ? 1+isHard(topic) : g.wording[topic]*3])
}
const words = card => card.leading
  ? t(items[g.item].quotes[card.topic][isHard(card.topic)])
  : t(items[g.item][secondTelling(g,card.topic) ? 'facts2' : 'facts'][factIndex(g,card.topic)])
const wednesdayCount = () => `${label('wednesdays')} ${book.wednesdays.length} / ${ITEMS*3}`

// Another tab may have saved since. Its collection is always kept. What this tab has just changed, 'round' or
// 'language', replaces what the shared save had.
function save(changed) {
  const text=read(shared)
  const other=text===null ? {lang,book,g} : unpack(text)
  book=join(book,other.book)
  if(owed!=='round') owed=changed ?? owed
  const [all,day] = owed==='round' ? [book,g] : [join(other.book,book),other.g]
  const kept=write(shared, pack(owed ? lang : other.lang,all,day))
  owed=kept ? undefined : owed ?? 'book'
  // What is owed goes into the copy itself, so neither is ever there without the other.
  const here=write(own, pack(lang,book,g,owed))
  // An old copy must not win over the shared save after a reload.
  if(kept && !here && !isThisRound(read(own))) try { own().removeItem(storageKey) } catch { /* Then there is no copy either. */ }
  check()
}

const isThisRound = text => {
  const day=unpack(text).g
  return JSON.stringify([day.dealt,day.moves])===JSON.stringify([g.dealt,g.moves])
}

// The line goes by what is really in the storage: would a reload bring this round back, and is anything still owed?
function check() {
  unsaved=!isThisRound(saved()) ? 'nowhere' : owed ? 'tabOnly' : ''
  showUnsaved()
}

function showUnsaved() {
  const line=$('#unsaved'), before=line.hidden
  line.hidden=!unsaved
  line.textContent=unsaved && label(unsaved)
  if(line.hidden!==before) paint()
}

// name: what a screen reader says instead of the text
function button(action, text=label(action), value='', style='', name='') {
  return `<button class="${style}" data-action="${action}" data-value="${value}" ${name && `aria-label="${name}"`}>${text}</button>`
}

function answerHint() {
  if (g.phase==='ask') return question(false)
  if (g.phase==='dusk') return t(hints.dusk[2])
  const card = g.cards.find((c,i) => !c.used && ['lock','flip'].includes(verdict(g,i)))
  return card ? words(card) : t(unheard[g.heard.includes(g.objections[g.answers.length]) ? 'dropped' : 'night'])
}

function replyText() {
  const {index,result} = g.answers.at(-1)
  if (result==='flip') return t(replies[['shop','cart','close'][g.decision]])
  if (result!=='lock') return t(replies[result])
  const which = [g.queue?'line':'ticket',g.decision===2?'free':'paid',g.decision===0?'regular':'gone']
  const {topic} = g.cards[index]
  const {[which[topic]]:line} = {...items[g.item].replies, ...secondTelling(g,topic) && items[g.item].replies2}
  return t(line)
}

function decisions() {
  return choices.map((choice,i)=>i===g.decision?'':button('decide',t(choice),i,'choice')).join('')
}

function pips(id) {
  const won=choices.map((_,d)=>book.wednesdays.includes(id*3+d))
  return `${won.map(on=>`<i class="${on?'on':''}"></i>`).join('')}
    <span class="seen">${label('wednesdays')} ${won.filter(Boolean).length} / 3</span>`
}

function dialogue() {
  if(visit) return visitPanel()
  const n = g.turn+1
  const owner = `<b>${label('you')}</b>`
  const guest = `<b>${label('customer')} ${n}</b>`
  const next = button('next',label(g.answers.length===2?'result':'next'),'','go')
  switch(g.phase) {
    case 'morning':
      return `<div class="stall">${g.stall.map(([id],i)=>button('item',`<canvas class="thing" data-thing="${id}" width="56" height="34" aria-hidden="true"></canvas><strong>${t(items[id].item)}</strong>
        <span>${t(items[id].pitch)}</span><span class="pips">${pips(id)}</span>`,i,'item go')).join('')}</div>`
    case 'ask': {
      const options = onlyLeading(g)?[1]:g.leadingFirst[g.turn]?[1,0]:[0,1]
      return `<div class="query"><div class="who"><b>${label('customer')} ${n} / 3</b>${g.from?button('back',label('back'),0,'small'):''}</div>
        ${options.map(i=>button('ask',question(i),i,'choice')).join('')}</div>`
    }
    case 'heard': {
      const card=g.offer ?? g.cards[g.turn]
      const same=g.offer?.leading===g.cards[g.turn].leading ? `<small>${label('same')}</small>` : ''
      const bubble = card.leading
        ? `<div class="bubble">${owner}<span class="hole" role="img" aria-label="${label('torn')}"></span>?</div>
           <div class="bubble">${guest} ${label('yes')}${same}</div>`
        : `<div class="bubble">${guest}<span id="speech">${words(card)}</span>${same}</div>`
      return `<div class="response">${bubble}${next}</div>`
    }
    case 'choose':
      return `<div><b>${label('keepOne')}</b><div class="pair">${[g.cards[g.turn],g.offer].map((card,i)=>
        button('choose',`<span class="num">${label(i?'second':'first')}</span><span class="words">${words(card)}</span>`,
        i,`card ${card.leading?'gold':'fact'}`)).join('')}</div></div>`
    case 'dusk':
    case 'change':
      return `<div class="decide"><div>${decisions()}</div><b>${label('decide')}</b></div>`
    case 'night': {
      const i=g.answers.length
      return `<div class="response"><div class="bubble slip"><b>${label('objection')} ${i+1} / 2</b>
        ${t(items[g.item].challenges[g.decision][g.objections[i]])}</div>${button('answer',label('pass'),-1,'minor')}</div>`
    }
    case 'reply': {
      const {result} = g.answers.at(-1)
      const controls = result==='flip'
        ? `<div class="row">${button('change')}${button('next',label('keep'))}</div>` : next
      return `<div class="response"><div class="bubble"><b>${label('machine')}</b>${replyText()}</div>${controls}</div>`
    }
    case 'end': {
      const badge=stamp(g)
      const isNew=book.gained===g.day
      const full=badge==='piece' && isNew && book.pieces.length===3
      const result=full?'full':badge
      const line = result==='piece' ? (isNew ? pieceLines : pieceAgain)[g.decision] : stamps[result][1]
      const why = typeof reasons[result][0]==='string' ? reasons[result] : reasons[result][g.truth]
      const name = result==='piece' ? `<span class="slots">${pieces.map((p,i)=>
        `<span class="${i===g.decision?'inked':''}">${i===g.decision?t(p):''}</span>`).join('')}</span>` : t(stamps[result][0])
      return `<div class="ending"><div class="mark ${result}">${result==='piece'||full?`<b>${label('machine')}:</b>`:''}<span>${name}</span><small>${t(line)}</small></div>
        <div><strong>${t(items[g.item].endings[g.truth][g.decision])}</strong><small class="why">${t(why)}</small></div>
        <div class="after">${button('replay',label('replay'),'','go')}${g.day>2?button('visit',t(nextDoorWords.open),'','minor'):''}</div></div>`
    }
  }
}

const visitWords = ({topic,mark,fact,second}) => {
  if(mark!=='G') return t(items[visit.item][second ? 'facts2' : 'facts'][fact])
  const guess=nextDoorWords.guesses[visit.item][topic]
  return t(typeof guess==='number' ? items[visit.item].quotes[topic][guess] : guess)
}

// What the press was, which card it should have been, and why.
function judgement() {
  const {decision,answer,cards,pressed} = visit
  const {right,wrong,missed,fine,why} = nextDoorWords
  const card=cards[pressed], key=cards.find(c=>c.topic===answer)
  const what=!card ? 'pass' : card.mark==='G' ? 'guess' : 'heard'
  const reason=t(key ? why[['','paid','next'][answer]][key.mark] : why.pass[decision])
  if((card ? card.topic : -1)===answer) return [t(right[what]),reason]
  return [t(wrong[what]),key ? t(missed).replace('{title}',t(nextDoorWords.cards[answer])) : t(fine),reason]
}

function visitPanel() {
  const {item,decision,answer,pressed} = visit
  const w=nextDoorWords
  // Before the press this must not know the answer.
  const said=pressed===null ? `${t(w.plans[decision])} ${t(w.aside)}` : judgement().map(line=>`<p>${line}</p>`).join('')
  const pass=pressed===null ? button('judge',t(w.pass),-1,'minor')
    : answer<0 ? `<span class="key"><button class="minor" disabled>${t(w.pass)}</button></span>` : ''
  return `<div class="visit"><b>${t(w.title)}: ${t(items[item].item)}</b>
    ${pressed===null?`<p>${label('machine')}: ${t(w.machine)}</p>`:''}
    <div class="bubble">${said}</div>
    <div class="needs"><span>${t(w.needs[decision])}</span>${pass}</div></div>`
}

function visitRail() {
  const w=nextDoorWords
  if(visit.pressed!==null) return `<div class="row">${button('visit',t(w.again),'','go')}${button('leave',t(w.leave),'','minor')}</div>`
  return `<strong>${t(w.task)}</strong>${hint?`<span>${t(w.hint)}</span>`:''}${button('hint',label(hint?'hide':'hint'),'','small')}`
}

function visitSlot(i) {
  const card=visit.cards[i], guess=visit.pressed!==null && card.mark==='G'
  const inner=`<span class="num">${t(nextDoorWords.cards[card.topic])}</span>
    <span class="words">${visitWords(card)}</span>`
  if(visit.pressed===null) return button('judge',inner,i,'card fact')
  const slot=`<div class="card ${guess?'gold':'fact'}">${inner}${guess?`<span class="status">${t(nextDoorWords.guess)}</span>`:''}</div>`
  return card.topic===visit.answer ? `<div class="key">${slot}</div>` : slot
}

// A second answer that differs lies on top of the first until the player keeps one of them.
const isOffered = i => g.phase==='heard' && i===g.turn && g.offer && g.offer.leading!==g.cards[i].leading

function cardSlot(i) {
  if(visit) return visitSlot(i)
  const c=isOffered(i) ? g.offer : g.cards[i]
  const number=`<span class="num"><i>${label('customer')} </i>${i+1}</span>`
  if(!c || g.phase==='choose' && i===g.turn) return `<div class="empty"></div>`
  const latest=g.answers.at(-1)
  const cut=c.used==='cut'
  const key=g.phase==='end' && i===decisive(g)
  const returned=g.phase==='reply' && latest.index===i && latest.result==='return'
  // On the result a card keeps its mark, also when it came back unused.
  const status=isOffered(i) ? 'second' : c.used || (returned || g.phase==='end' && g.answers.some(a=>a.index===i)) && 'return'
  const text = cut ? label('yes') : words(c)
  const cls=`card ${c.leading?'gold':'fact'} ${c.used||''} ${returned?'returned':''}`
  const inner=`${number}<span class="words">${text}</span>`
  if(g.phase==='night' && !c.used) return button('answer',inner,i,cls)
  const again = actions(g).some(([action]) => action === 'again')
  const slot=`<div class="${cls}">${inner}
    ${again?button('again',`<span>${label('again')}</span> <span>${label('once')}</span>`,i,'small',`${label('again')} ${label('once')}: ${label('customer')} ${i+1}`):''}
    ${status?`<span class="status">${label(status)}</span>`:''}</div>`
  if(isOffered(i)) return `<div class="under ${g.cards[i].leading?'on-gold':''}">${slot}</div>`
  return key ? `<div class="key"><em>${label(g.decision!==g.truth?'wrong':g.changed?'turned':'settled')}</em>${slot}</div>` : slot
}

function sceneEffect() {
  if(g.phase==='reply' && g.answers.at(-1).result==='cut') {
    const card=g.cards[g.answers.at(-1).index]
    return `<div class="scrap">${label('you')} &larr; “${words(card)}”</div>
      <div class="yes">${label('yes')}</div><div class="blade"></div>`
  }
  return ''
}

let walking
function paint(offset=0, drop=0) {
  // Next door's thing on an evening stall, beside the machine on its night off.
  if(visit) return drawMarket({item:visit.item,decision:null,phase:'visit',answers:[]},timeslot.night,0,0,null)
  drawMarket(g,timeslot[g.phase],offset,drop,g.phase==='morning'?book.last:null)
}

// At sunset: what nobody has told us, or else the question that decides. A fact counts as heard
// even when the player gave its card up for a gold one.
function missingHint() {
  const topics=[0,1,2].filter(topic=>!g.heard.includes(topic))
  if(!topics.length) return t(items[g.item].duskHint)
  return t(unheard.before)+topics.map(i=>t(unheard.topics[i])).join(', ')+t(unheard.after)
}

function rail() {
  if(visit) return visitRail()
  const here = onlyLeading(g) ? null : hints[g.phase]
  const description=hint===3 ? answerHint() : hint ? here[hint-1] ? t(here[hint-1]) : missingHint() : ''
  const caption = g.phase==='morning' ? label('stall') : g.decision===null ? label('hand') : t(choices[g.decision])
  const about = g.phase==='morning' && g.day===1 ? `<span>${label('about')}</span>` : ''
  return `<strong>${caption}</strong>${about}${hint?`<span>${description}</span>`:''}
    ${here?button('hint',label(['hint','hint','answer','hide'][hint]),'','small'):''}
    ${['morning','end'].includes(g.phase)?button('book',wednesdayCount(),2,'go small'):''}`
}

// Everything that counts the collection. Another tab can add to it without disturbing this one.
function showCounts() {
  $('#collection').innerHTML=label('book')+pieces.map((p,i)=>`<span class="${book.pieces.includes(i)?'inked':''}">${book.pieces.includes(i)?`<span>${t(p)}</span>`:''}</span>`).join('')
  $('#collection').setAttribute('aria-label',`${label('book')} ${book.pieces.length} / 3`)
  const count=$('#rail [data-action=book]')
  if(count) count.textContent=wednesdayCount()
  document.querySelectorAll('.pips').forEach((node,i)=>{ node.innerHTML=pips(g.stall[i][0]) })
}

function render(focus, animate) {
  document.documentElement.lang=lang?'ko':'en'
  document.title=t(title)
  document.body.dataset.phase=visit?'visit':g.phase
  $('#language').textContent=lang?'English':'한국어'
  $('#language').lang=lang?'en':'ko'
  $('#time').textContent=t(times[timeslot[visit?'night':g.phase]])
  $('#effect').innerHTML=sceneEffect()
  $('#play').innerHTML=dialogue()
  $('#rail').innerHTML=rail()
  showCounts()
  $('#hand').innerHTML=[0,1,2].map(cardSlot).join('')
  cancelAnimationFrame(walking)
  things()
  paint()
  if(focus) $(focus)?.focus({preventScroll:true})
  // On a phone on its side the player was down at the cards, and what comes next stands above them.
  if(animate) for(const node of [$('#play'),...document.querySelectorAll('#play .go,#play .row,#rail .row')]) node.scrollIntoView({block:'nearest'})
  if (!animate || motion.matches) return
  if(g.phase==='ask') {
    const start=performance.now()
    function step(now) {
      const left=Math.max(0,1-(now-start)/420)
      paint(Math.round(50*left),g.turn===0 && !g.retry ? Math.round(34*left*left) : 0)
      if(left) walking=requestAnimationFrame(step)
    }
    walking=requestAnimationFrame(step)
  }
  if(g.phase==='heard' && (!g.offer || isOffered(g.turn))) {
    const c=g.offer ?? g.cards[g.turn]
    const source=$(c.leading?'.hole':'#speech')
    const dest=$('#hand').children[g.turn].querySelector('.words')
    fly(source,dest,c.leading?question(true):words(c),c.leading)
  }
}

function fly(from,to,text,gold) {
  const a=from.getBoundingClientRect(), b=to.getBoundingClientRect()
  const paper=document.createElement('div')
  paper.className='flight'+(gold?' gold':'')
  paper.textContent=text
  document.body.append(paper)
  const pos=rect=>`translate(${rect.x+rect.width/2}px,${rect.y+rect.height/2}px) translate(-50%,-50%)`
  const animation=paper.animate([
    {transform:pos(a)}, {transform:pos(a)+' rotate(-6deg)',offset:.26},
    {transform:pos(b)+' rotate(3deg)'}, {transform:pos(b),opacity:0}
  ],{duration:830,easing:'ease-in-out'})
  animation.onfinish=()=>paper.remove()
}

// The stamp book. A real Wednesday is painted on the main canvas and copied small.
function openPage(next) {
  page=next
  const tab=(name,i)=>`<button class="small" data-action="book" data-value="${i}" ${i===page?'aria-current="page"':''}>${label(name)}</button>`
  $('#book').innerHTML=`<div class="top"><h2 id="book-title"></h2>
    ${button('shut',label('hide'),'','small')}</div>
    <nav>${pages.map(tab).join('')}</nav>
    <div id="page" tabindex="0"></div><div id="more" aria-hidden="true"></div>`
  fillPage()
  $('main').inert=true
  if(!$('#book').open) $('#book').showModal()
  $('#page').onscroll=showMore
  showMore()
  $('#book [aria-current]').focus()
}

// Only the title and the page itself, so another tab can add to an open book without moving anything.
function fillPage() {
  const box=$('#page'), top=box.scrollTop
  $('#book-title').textContent=page===2?wednesdayCount():label(pages[page])
  box.innerHTML=[stampPage,saidPage,wednesdayPage][page]()
  box.scrollTop=top
  showMore()
  if(page!==2) return
  for(const small of document.querySelectorAll('#page canvas')) {
    const cell=Number(small.dataset.cell), d=cell%3
    drawMarket({item:Math.floor(cell/3),truth:d,decision:d,phase:'end',answers:[]},4,0,0,null)
    small.width=180
    small.height=88
    small.getContext('2d').drawImage(canvas,Math.ceil(canvas.width/2)-78,28,180,88,0,0,180,88)
  }
  paint()
}

// The page has to be free before the book closes, or the browser cannot give the focus back to it.
function shut() {
  settle()
  $('main').inert=false
  $('#book').close()
}

// An arrow over the last row for as long as something is still below it.
function showMore() {
  const box=$('#page')
  if(box) $('#more').classList.toggle('on',box.scrollTop+box.clientHeight<box.scrollHeight-4)
}

function things() {
  for(const small of document.querySelectorAll('.thing')) {
    ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,56,34); drawItem(Number(small.dataset.thing),28,32,.8)
    small.getContext('2d').clearRect(0,0,56,34); small.getContext('2d').drawImage(canvas,0,0,56,34,0,0,56,34); ctx.restore()
  }
}

function stampPage() {
  const blank=`<li class="blank" aria-label="${label('blank')}"></li>`
  const none=book.pieces.length+book.stamps.length ? '' : `<p class="none">${label('stampsEmpty')}</p>`
  return `${none}<ol class="slots">${pieces.map((p,i)=>book.pieces.includes(i)?`<li class="inked">${t(p)}</li>`:blank).join('')}</ol>
    <ul class="stamps">${badges.map((name,i)=>book.stamps.includes(i)
      ? `<li><strong>${t(stamps[name][0])}</strong><small>${t(stamps[name][1])}</small></li>`:blank).join('')}</ul>`
}

function saidPage() {
  if(!book.said.length) return `<p>${label('saidEmpty')}</p>`
  return `<ul class="said">${book.said.map(n=>`<li><b>${label('customer')}: ${label('you')}</b>
    <q>${t(items[Math.floor(n/6)].quotes[Math.floor(n/2)%3][n%2])}</q></li>`).join('')}</ul>`
}

function wednesdayPage() {
  return items.map((item,id)=>`<h3>${book.items.includes(id)?t(item.item):'?'}</h3>
    <ul class="week">${choices.map((choice,d)=>`<li><b>${t(choice)}</b>${book.wednesdays.includes(id*3+d)
      ? `<canvas data-cell="${id*3+d}" aria-hidden="true"></canvas><small>${t(item.endings[d][d])}</small>`
      : `<div class="blank" role="img" aria-label="${label('blank')}"></div>`}</li>`).join('')}</ul>`).join('')
}

document.addEventListener('click',e=>{
  const btn=e.target.closest('button')
  if(!btn || performance.now()<ready) return
  const action=btn.dataset.action
  const value=Number(btn.dataset.value)
  if(action==='book') {
    if(!$('#book').open) settle()
    openPage(value)
    return
  }
  if(action==='shut') {
    shut()
    return
  }
  document.querySelectorAll('.flight').forEach(node=>node.remove())
  if(action==='language') {
    lang=1-lang
    save('language')
    render('#language',false)
    return
  }
  if(action==='hint') {
    hint=(hint+1)%(visit?2:4)
    render('[data-action=hint]',false)
    return
  }
  hint=0
  if(['visit','judge','leave'].includes(action)) {
    // None of this is a move in the day, so nothing is saved.
    if(action==='judge') visit.pressed=value
    else visit=action==='visit' ? nextDoorPlan(book.items,(visit ?? g).item,shownPlans) : null
    settle()
    render(visit?'#play':'[data-action=visit]',true)
    return
  }
  const oldCard=action==='answer' && value>=0 ? btn.getBoundingClientRect() : null
  if(action==='replay') {
    book.day++
    g=begin(deal(book.day,book))
  } else {
    advance(g,action,value)
    record(book,g)
  }
  save('round')
  settle()
  // Only a lone button takes the focus. At a choice it stays on the panel, one Tab away.
  const lone=['heard','end'].includes(g.phase) || g.phase==='reply' && g.answers.at(-1).result!=='flip'
  render(lone?'#play button':'#play',true)
  if(oldCard && !motion.matches) {
    const card=$('#hand').children[value]
    const scene=canvas.getBoundingClientRect()
    const result=g.answers.at(-1).result
    // The page may have moved since the press. A cut card starts where it was pressed.
    const from=result==='cut' ? oldCard : card.getBoundingClientRect()
    const dx=scene.x+scene.width/2+47*scene.height/124-from.x-from.width/2
    const dy=scene.y+scene.height*.7-from.y-from.height/2
    const slot=`translate(${dx}px,${dy}px) scale(.25)`
    if(result==='cut') {
      // Send the intact gold paper in. Only the customer's words come back.
      const paper=btn.cloneNode(true)
      paper.inert=true
      paper.classList.add('entry')
      Object.assign(paper.style,{left:oldCard.x+'px',top:oldCard.y+'px',width:oldCard.width+'px',height:oldCard.height+'px'})
      document.body.append(paper)
      paper.animate([{transform:'none'},{transform:slot,offset:.78},
        {transform:slot+' scaleY(.05)'}],{duration:510,easing:'ease-in'}).onfinish=()=>paper.remove()
      card.animate([{opacity:0},{opacity:1}],{delay:490,duration:260,fill:'backwards'})
    } else {
      card.animate([{transform:'none'}, {transform:slot,offset:.5},
        {transform:'none'}],{duration:650,easing:'ease-in-out'})
      if(result==='flip') card.querySelector('.words').animate(
        [{transform:'none',offset:0},{transform:'none',offset:.42},{transform:'rotate(180deg)'}],650)
    }
  }
})

// The painted items are second pointer targets for the same keyboard buttons.
canvas.addEventListener('click',event=>{
  if(g.phase!=='morning') return
  const x=(event.offsetX-canvas.clientWidth/2)*124/canvas.clientHeight
  const y=event.offsetY*124/canvas.clientHeight
  if(x>=-43 && x<23 && y>=52 && y<=90) document.querySelectorAll('.item')[Math.floor((x+43)/22)].click()
})
$('#book').addEventListener('click',event=>{ if(event.target===$('#book') && performance.now()>=ready) shut() })
// Escape says "cancel" before the book closes and "close" a moment after.
for(const type of ['cancel','close']) $('#book').addEventListener(type,()=>{ $('main').inert=false })
window.addEventListener('resize',()=>{ paint(); showMore() })
// Two tabs can save at the same moment without seeing each other. Whoever hears of a save with
// something missing puts it back.
window.addEventListener('storage',event=>{
  // Whatever changed, there may be room now.
  if(unsaved) save()
  if(event.key!==storageKey || event.newValue===null) return
  const theirs=unpack(event.newValue).book
  const more=collected.some(key=>theirs[key].some(n=>!book[key].includes(n)))
  book=join(book,theirs)
  showCounts()
  if(more && $('#book').open) fillPage()
  if(collected.some(key=>book[key].length>theirs[key].length)) save()
  else check()
})
// The last chances to save what could not be saved before.
document.addEventListener('visibilitychange',()=>{ if(unsaved) save() })
window.addEventListener('pagehide',()=>{ if(unsaved) save() })
save()
render(null,false)
