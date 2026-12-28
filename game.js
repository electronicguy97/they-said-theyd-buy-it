// Decisions and truths share the same order: shop, cart, close.
// Topics are queue, money or goods given away and demand next month.
const ITEMS = 6
const badges = ['rent', 'wanted', 'refund', 'neighbor', 'saved', 'guess', 'half', 'fair']

function pick(list) {
  return list[Math.floor(Math.random() * list.length)]
}

function shuffle(list) {
  for (let i = list.length - 1; i > 0; --i) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}

// Everything collected across days. Lists hold numbers, so a merge is harmless.
function emptyBook() {
  // used: truths already dealt in an item's current lap. told: facts due their second wording.
  // streak: days in a row with one truth. gained: the day the newest piece was won. day: the last day begun in any tab.
  return { pieces: [], items: [], wednesdays: [], said: [], stamps: [], used: [], told: [], last: null, streak: 0, gained: 0, day: 1 }
}

// An item deals each truth once before any returns, and a missing Wednesday before a filled one.
// Yesterday's exact pair rests, and so does a truth that came up two days in a row.
// When nothing else is left in the lap, that rest wins and the lap waits. waits: a missing one has to rest today.
function truths(book, item) {
  const all = [0, 1, 2]
  const used = all.filter(t => book.used.includes(item * 3 + t))
  const left = all.filter(t => used.length === 3 || !used.includes(t))
  const awake = t => book.last?.[1] !== t || book.last[0] !== item && book.streak < 2
  const missing = t => !book.wednesdays.includes(item * 3 + t)
  const fresh = left.filter(t => awake(t) && missing(t))
  if (fresh.length) return { fresh: true, waits: false, from: fresh }
  const rest = [left.filter(awake), all.filter(t => awake(t) && missing(t)), all.filter(awake)]
  return { fresh: false, waits: left.some(missing), from: rest.find(list => list.length) }
}

// Items nobody has tried come first, then items that can still fill a Wednesday today.
// An item whose missing Wednesday has to rest stays home if three others can come.
function stallItems(book) {
  const rank = i => {
    if (!book.items.includes(i)) return 0
    const { fresh, waits } = truths(book, i)
    return (fresh ? 1 : waits ? 3 : 2) + (book.last?.[0] === i ? .5 : 0)
  }
  const ids = shuffle([...Array(ITEMS).keys()]).sort((a, b) => rank(a) - rank(b)).slice(0, 3)
  return shuffle(ids).map(i => [i, pick(truths(book, i).from)])
}

// A deal holds all the chance in a day, so a saved day is the deal and the moves.
function deal(day, book) {
  const order = shuffle([0, 1, 2])
  // Packing up is never questioned about the queue, and the first night
  // has to ask about the first customer.
  if (day === 1 && order[0] === 0) order.push(order.shift())
  return {
    day, stall: stallItems(book), order,
    queue: Math.random() < .5, festival: Math.random() < .5,
    hard: shuffle([0, 1, 2]).slice(0, Math.min(3, day - 1)),
    leadingFirst: [0, 1, 2].map(() => Math.random() < .5),
    wording: [0, 1, 2].map(() => pick([0, 1])),
    night: shuffle([0, 1, 2]), swap: pick([0, 1]), told: book.told.slice()
  }
}

function begin(dealt) {
  return {
    ...dealt, dealt, moves: [], item: null, truth: null,
    phase: 'morning', cards: [], turn: 0, retry: false, from: null, offer: null,
    heard: [], decision: null, changed: false, objections: [], answers: []
  }
}

function factIndex(g, topic) {
  return [g.queue ? 0 : 1, g.truth === 2 ? 3 : 2, g.truth === 0 ? 4 : g.festival ? 5 : 6][topic]
}

// Which of the two tellings of a fact the customer uses today.
function secondTelling(g, topic) {
  return g.told.includes(g.item * 7 + factIndex(g, topic))
}

// The very first question of the game can only be a leading one.
function onlyLeading(g) {
  return g.phase === 'ask' && g.day === 1 && !g.cards.length
}

function required(g, decision) {
  if (decision === g.truth) return null
  return decision === 2 || g.truth === 2 ? 1 : 2
}

function objections(g, decision) {
  const topics = g.night.filter(topic => decision !== 2 || topic !== 0)
  const first = g.day === 1 ? g.order[0] : topics[0]
  const pair = [first, topics.find(topic => topic !== first)]
  const must = required(g, decision)
  if (must !== null && !pair.includes(must)) pair[g.day === 1 ? 1 : g.swap] = must
  return pair
}

// Whether the fact about this topic speaks for the decision.
function supports(g, topic, decision) {
  return [g.queue, decision === 2 ? g.truth === 2 : g.truth !== 2,
    decision === 0 ? g.truth === 0 : g.truth !== 0][topic]
}

function verdict(g, index) {
  if (index === -1) return 'pass'
  const card = g.cards[index]
  if (card.leading) return 'cut'
  const challenge = g.objections[g.answers.length]
  if (g.decision === 2 && challenge === 1 && card.topic === 0 && !g.queue) return 'lock'
  if (card.topic !== challenge) return 'return'
  return supports(g, card.topic, g.decision) ? 'lock' : 'flip'
}

function stamp(g) {
  if (g.decision !== g.truth) return ['rent', g.truth === 0 ? 'wanted' : 'refund', 'neighbor'][g.decision]
  if (g.changed) return 'saved'
  const count = g.answers.filter(a => a.result === 'lock').length
  if (count < 2) return count ? 'half' : 'guess'
  return g.cards.some(card => card.leading) ? 'fair' : 'piece'
}

// The card that settled a right decision, made the player change to it, or shows why it was wrong. -1 when nothing did.
function decisive(g) {
  // A card may have turned over against an earlier decision, so ask it about the last one.
  const turned = g.answers.filter(a => a.result === 'flip')
  const topic = required(g, g.decision)
  if (topic !== null) {
    const flipped = turned.find(a => !supports(g, g.cards[a.index].topic, g.decision))
    if (flipped) return flipped.index
    // Nobody could avoid the first card of the first day, so another one takes the blame or none does.
    return [topic, 2, 0].map(t => g.order.indexOf(t)).find(i => (g.day > 1 || i) && !supports(g, g.order[i], g.decision)) ?? -1
  }
  if (turned.length) return turned.at(-1).index
  // A shop or a cart is settled by next month, packing up by nobody having paid or by nobody standing in line.
  const proof = (g.truth !== 2 ? [2] : g.queue ? [1] : [1, 0]).map(t => g.order.indexOf(t)).find(i => !g.cards[i].leading)
  // Without that the decision was a lucky one, and so it is when nobody said whether a cart that went once was ever paid for.
  return proof === undefined || g.truth === 1 && !g.heard.includes(1) ? -1 : proof
}

// Every move the player can make now, as [action, value].
function actions(g) {
  // The first day has to reach the night with its gold card.
  const again = g.retry || g.day === 1 ? [] : g.cards.map((_, i) => ['again', i])
  switch (g.phase) {
    case 'morning': return [0, 1, 2].map(i => ['item', i])
    case 'ask': return [...(g.from ? [['back', 0]] : []), ...(onlyLeading(g) ? [1] : [0, 1]).map(i => ['ask', i]), ...again]
    case 'heard': return [['next', 0], ...again]
    case 'choose': return [['choose', 0], ['choose', 1]]
    case 'dusk': return [...[0, 1, 2].map(i => ['decide', i]), ...again]
    case 'night': return [['answer', -1], ...g.cards.flatMap((card, i) => card.used ? [] : [['answer', i]])]
    case 'reply': return [['next', 0], ...(g.answers.at(-1).result === 'flip' ? [['change', 0]] : [])]
    case 'change': return [0, 1, 2].filter(i => i !== g.decision).map(i => ['decide', i])
  }
  return []
}

function nextCustomer(g) {
  g.offer = null
  g.turn = g.cards.length
  g.phase = g.turn === 3 ? 'dusk' : 'ask'
}

function advance(g, action, value = 0) {
  g.moves.push([action, value])
  switch (action) {
    case 'item':
      ;[g.item, g.truth] = g.stall[value]
      g.queue ||= g.truth !== 2
      g.phase = 'ask'
      break
    case 'again':
      g.from = [g.phase, g.turn]
      g.retry = true
      g.turn = value
      g.phase = 'ask'
      break
    case 'back':
      // As if "Ask again" had never been pressed, also in the save.
      g.moves.splice(-2)
      ;[g.phase, g.turn] = g.from
      g.from = null
      g.retry = false
      break
    case 'ask': {
      const card = { topic: g.order[g.turn], leading: Boolean(value) }
      if (!card.leading && !g.heard.includes(card.topic)) g.heard.push(card.topic)
      if (g.cards[g.turn]) g.offer = card
      else g.cards[g.turn] = card
      g.from = null
      g.phase = 'heard'
      break
    }
    case 'choose':
      if (value) g.cards[g.turn] = g.offer
      nextCustomer(g)
      break
    case 'next':
      if (g.phase === 'reply') g.phase = g.answers.length === 2 ? 'end' : 'night'
      else if (g.offer && g.offer.leading !== g.cards[g.turn].leading) g.phase = 'choose'
      else nextCustomer(g)
      break
    case 'decide':
      g.decision = value
      if (g.phase === 'change') {
        g.changed = true
        g.phase = 'end'
      } else {
        g.objections = objections(g, value)
        g.phase = 'night'
      }
      break
    case 'answer': {
      const result = verdict(g, value)
      g.answers.push({ index: value, result, decision: g.decision })
      if (result !== 'pass' && result !== 'return') g.cards[value].used = result
      g.phase = 'reply'
      break
    }
    case 'change':
      g.phase = 'change'
      break
  }
}

// Write a finished day, or a line the player just put in a customer's mouth.
function record(book, g) {
  const add = (list, n) => { if (!list.includes(n)) list.push(n) }
  const spoken = g.phase === 'heard' && (g.offer ?? g.cards[g.turn])
  if (spoken?.leading) add(book.said, g.item * 6 + spoken.topic * 2 + Number(g.hard.includes(spoken.topic)))
  if (g.phase !== 'end') return
  const result = stamp(g)
  add(book.items, g.item)
  book.streak = book.last?.[1] === g.truth ? 2 : 1
  book.last = [g.item, g.truth, g.decision]
  const lap = book.used.filter(n => Math.floor(n / 3) === g.item)
  if (lap.length === 3) book.used = book.used.filter(n => !lap.includes(n))
  add(book.used, g.item * 3 + g.truth)
  // The next customer with the same story tells it the other way, also when the card was given up.
  for (const topic of g.heard) {
    const fact = g.item * 7 + factIndex(g, topic)
    book.told = book.told.includes(fact) ? book.told.filter(n => n !== fact) : [...book.told, fact]
  }
  if (g.decision === g.truth) add(book.wednesdays, g.item * 3 + g.decision)
  if (result !== 'piece') add(book.stamps, badges.indexOf(result))
  else if (!book.pieces.includes(g.decision)) {
    book.pieces.push(g.decision)
    book.gained = g.day
  }
}

// Next door's plan. Each word is three cards: has it happened, did anyone pay, will it go on.
// Y yes, N no (paid: solved it for free), E it ends, G next door's own guess.
// For a shop, a cart and packing up: nothing gets in the way, the card about paying does, or the one about going on.
const plans = [
  [['YYY', 'GYY'], ['YGY', 'GGY'], ['YYE', 'GYE', 'YYG', 'GYG']],
  [['YYE', 'GYE'], ['YNE', 'GNE', 'YGE', 'GGE'], []],
  [['YNE', 'YNG', 'NNE', 'NNG', 'GNE', 'GNG'], ['YYE', 'YYG', 'GYE', 'GYG'], []]
]
// answer: the topic of the card that gets in the way, or -1.
const planList = plans.flatMap((row, decision) => row.flatMap((list, i) => list.map(marks => ({ decision, marks, answer: [-1, 1, 2][i] }))))

function planKind({ marks, answer }) {
  return answer < 0 ? 'pass' : marks[answer] === 'G' ? 'guess' : 'heard'
}

// Every card that can say this about the topic.
function tellings(item, decision, topic, mark) {
  if (mark === 'G') return [{ topic, mark }]
  // A cartload needs something left to sell to: not what happened once, and not the hat's election tomorrow.
  const facts = mark === 'E' ? decision === 1 ? [5] : [5, 6] : [topic * 2 + Number(mark === 'N')]
  return facts.flatMap(fact => [false, true].map(second => ({ topic, mark, fact, second })))
    .filter(card => !(decision === 1 && item === 4 && card.fact === 5 && card.second))
}

// seen: things from finished days. last: the thing to leave out, unless it is the only one.
// shown: the plans that came already. None comes again before all with its kind of answer did.
function nextDoorPlan(seen, last, shown = new Set()) {
  const kind = pick(['pass', 'heard', 'guess'])
  const all = planList.filter(plan => planKind(plan) === kind)
  if (all.every(plan => shown.has(plan))) all.forEach(plan => shown.delete(plan))
  const plan = pick(all.filter(plan => !shown.has(plan)))
  shown.add(plan)
  const { decision, marks, answer } = plan
  const others = seen.filter(item => item !== last)
  const item = others.length ? pick(others) : last
  const cards = [...marks].map((mark, topic) => pick(tellings(item, decision, topic, mark)))
  return { item, decision, answer, cards: shuffle(cards), pressed: null }
}

const collected = ['pieces', 'items', 'wednesdays', 'said', 'stamps']

// Put what two tabs collected together. Everything else is taken from the first.
function join(book, other) {
  const joined = { ...book }
  for (const key of collected) joined[key] = [...new Set([...book[key], ...other[key]])]
  joined.day = Math.max(book.day, other.day)
  return joined
}

// owed: what a tab's own copy still has to bring to the shared save, if anything.
function pack(lang, book, g, owed) {
  return JSON.stringify({ lang, book, dealt: g.dealt, moves: g.moves, owed })
}

// Saved text comes from outside. Keep whatever still makes sense and replay the day.
function unpack(text) {
  let saved
  try { saved = JSON.parse(text) } catch { /* Not our text any more. */ }
  const below = max => n => Number.isInteger(n) && n >= 0 && n < max
  const list = (value, max) => Array.isArray(value) ? [...new Set(value.filter(below(max)))] : []
  const tuple = (value, maxes) => Array.isArray(value) && value.length === maxes.length && value.every((n, i) => below(maxes[i])(n))
  const isDay = n => Number.isSafeInteger(n) && n > 0
  const old = saved?.book
  const book = {
    pieces: list(old?.pieces, 3), items: list(old?.items, ITEMS), wednesdays: list(old?.wednesdays, ITEMS * 3),
    said: list(old?.said, ITEMS * 6), stamps: list(old?.stamps, badges.length),
    used: list(old?.used, ITEMS * 3), told: list(old?.told, ITEMS * 7),
    last: tuple(old?.last, [ITEMS, 3, 3]) ? old.last : null, streak: 0, gained: isDay(old?.gained) ? old.gained : 0, day: 1
  }
  if (book.last) book.streak = old.streak === 2 ? 2 : 1
  const d = saved?.dealt
  const day = isDay(d?.day) ? d.day : book.items.length ? 2 : 1
  const perm = value => tuple(value, [3, 3, 3]) && new Set(value).size === 3
  const flags = value => Array.isArray(value) && value.length === 3 && value.every(v => typeof v === 'boolean')
  const sound = isDay(d?.day) && Array.isArray(d.stall) && d.stall.length === 3
    && d.stall.every(slot => tuple(slot, [ITEMS, 3])) && new Set(d.stall.map(slot => slot[0])).size === 3
    && perm(d.order) && (day > 1 || d.order[0] !== 0) && perm(d.night) && flags(d.leadingFirst)
    && tuple(d.wording, [2, 2, 2]) && below(2)(d.swap) && typeof d.queue === 'boolean' && typeof d.festival === 'boolean'
    && Array.isArray(d.told) && list(d.told, ITEMS * 7).length === d.told.length
    && Array.isArray(d.hard) && d.hard.length === Math.min(3, day - 1) && list(d.hard, 3).length === d.hard.length
  // Only what a day is dealt, whatever else stands there.
  const { stall, order, queue, festival, hard, leadingFirst, wording, night, swap, told } = d ?? {}
  const dealt = sound ? { day, stall, order, queue, festival, hard, leadingFirst, wording, night, swap, told } : deal(day, book)
  let g = begin(dealt)
  book.day = Math.max(day, isDay(old?.day) ? old.day : 1)
  if (sound && Array.isArray(saved.moves)) for (const move of saved.moves) {
    if (!actions(g).some(([action, value]) => action === move?.[0] && value === move[1])) {
      g = begin(dealt)
      break
    }
    advance(g, move[0], move[1])
  }
  return { lang: saved?.lang === 1 ? 1 : 0, book, g, owed: ['round', 'language', 'book'].find(what => what === saved?.owed) }
}

if (typeof module !== 'undefined') module.exports = {
  ITEMS, badges, emptyBook, stallItems, deal, begin, factIndex, secondTelling, onlyLeading, objections, stamp, decisive, actions, advance, record, join, pack, unpack,
  plans, planList, planKind, tellings, nextDoorPlan
}
