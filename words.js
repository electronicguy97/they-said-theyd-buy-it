const title = ["They Said They'd Buy It", "다들 산다던데요"]
// Lines every item shares. Each item adds its own line, ticket, paid, free, regular and gone.
const replies = {
  cut: ["Funny. This sounds like you.", "이건 사장님 목소리인데요."],
  pass: ["Right. I'll leave that blank.", "그 칸은 비워 둘게요."],
  return: ["Nice story. Wrong slot.", "재미있는 얘긴데, 제가 물은 건 그게 아니에요."],
  shop: ["Isn't this a reason not to rent the shop?", "이거, 가게 얻지 말라는 얘기 아니에요?"],
  cart: ["Does that sound like one cartload to you?", "그런데 한 수레가 맞아요?"],
  close: ["You heard that. And you're going home?", "이 말을 듣고도 집에 가시게요?"]
}
const stamps = {
  rent: [["For Rent", "임대 문의"], ["You can leave the sign.", "간판은 놓고 가셔도 됩니다."]],
  wanted: [["They're Asking for You", "손님이 사장님을 찾습니다"], ["Same time next week. Bring more.", "다음 주 이맘때요. 더 가져오세요."]],
  refund: [["Cart Returned", "수레째 반품"], ["Even the wheels came back.", "바퀴까지 고스란히 왔습니다."]],
  neighbor: [["Sold Next Door", "옆집이 팔았습니다"], ["They send their thanks.", "옆집에서 고맙답니다."]],
  saved: [["Just in Time", "지금이라도 다행입니다"], ["Good thing the ink was wet.", "잉크가 덜 말라서 살았네요."]],
  guess: [["Lucky Guess", "찍으셨죠"], ["Right answer. Keeping the evidence to yourself?", "맞혔습니다. 근거는 주머니에 두셨나요?"]],
  half: [["Half Convinced", "반만 믿겠습니다"], ["One good answer. One blank stare.", "하나는 들었고, 하나는 안 들은 걸로 하죠."]],
  fair: [["That Adds Up", "그럭저럭 말이 됩니다"], ["I'll pretend I didn't see the gold one.", "금색 한 장은 못 본 걸로 하죠."]],
  full: [["I've got nothing.", "흠잡을 데가 없습니다."], ["Is this thing on?", "이거, 전원 들어와 있죠?"]]
}
const pieces = [["I've", "흠잡을"], ["got", "데가"], ["nothing", "없습니다"]]
const pieceLines = [
  ["The first bit of a very short speech.", "짧은 심사평의 첫마디입니다."],
  ["A little something for the middle.", "심사평 가운데에 딱 맞네요."],
  ["That's the last word.", "심사평의 마지막 말입니다."]
]
// The machine has said this word before.
const pieceAgain = [
  ["I've said that one already.", "첫마디는 벌써 했습니다."],
  ["Got that one already.", "가운데 말은 벌써 찍어 드렸습니다."],
  ["Still nothing.", "마지막 말은 벌써 했습니다."]
]
// Why this stamp. rent, wanted, refund and neighbor also depend on the truth.
const nobody = ["Nobody gave up any money or goods.", "돈이나 물건을 내준 사람이 없었습니다."]
const reasons = {
  rent: [null, ["People paid, but nobody came back the next month.", "내준 사람은 있었지만, 다음 달에는 아무도 안 찾았습니다."], nobody],
  wanted: [["People still wanted it the next month.", "다음 달에도 찾는 사람이 있었습니다."]],
  refund: [null, null, nobody],
  neighbor: [
    ["People had paid, and they kept coming back.", "이미 내준 사람이 있었고, 다음 달에도 찾았습니다."],
    ["People had paid. One cartload would have sold.", "이미 내준 사람이 있었습니다. 한 수레는 팔렸을 겁니다."]
  ],
  saved: ["You heard the objection and changed your mind.", "반론을 듣고 바꾼 결정이 맞았습니다."],
  guess: ["Neither objection got an answer.", "반론을 하나도 못 막았습니다."],
  half: ["Only one objection got an answer.", "반론을 하나만 막았습니다."],
  fair: ["One gold card was left in your hand. Those are your own words.", "추천사가 한 장 남아 있었습니다. 그건 사장님 말입니다."],
  piece: ["Both objections answered, all in their own words.", "반론 둘을 모두 손님이 한 말로 막았습니다."],
  full: ["That's the whole speech. The machine is out of objections.", "심사평이 끝까지 나왔습니다. 자판기는 더 할 말이 없답니다."]
}

const choices = [["Rent a shop", "가게 얻기"], ["Sell one cartload", "한 수레만 팔기"], ["Pack up", "접기"]]
const times = [["Morning","아침"],["Noon","낮"],["Sunset","해 질 녘"],["Night","밤"],["Next month, Wednesday","다음 달 수요일"]]
const labels = {
  you: ["You", "나"], customer: ["Customer", "손님"], yes: ["Yes.", "네."],
  again: ["Ask again", "다시 묻기"], once: ["once today", "오늘 한 번"], back: ["Back", "돌아가기"], next: ["Next", "다음"],
  decide: ["Time to decide", "이제 어쩌실래요?"],
  keepOne: ["Which one do you keep?", "어느 쪽을 남길까요?"], first: ["First answer", "처음 답"], second: ["New answer", "새 답"],
  same: ["Same answer as before.", "아까와 같은 답입니다."],
  objection: ["Objection", "반론"], pass: ["Nothing to say", "할 말 없음"],
  change: ["I'll change it", "그럼 바꿀래요"], keep: ["I'll stick with it", "그대로 갈래요"],
  result: ["Next month", "다음 달로"], replay: ["Another day", "하루 더"],
  stall: ["Today's stall", "오늘의 좌판"],
  about: ["Pick a thing and ask three customers. Then rent a shop, sell one cartload or pack up.", "물건을 골라 손님 셋에게 물어보고, 가게를 얻을지 한 수레만 팔지 접을지 정하세요."], hand: ["Your cards", "내 카드"], hint: ["Hint", "힌트"],
  answer: ["Show answer", "답 보기"], hide: ["Close", "닫기"], torn: ["Torn out", "뜯긴 자리"],
  lock: ["Accepted", "통과"], flip: ["Against you", "거꾸로"], cut: ["Cut", "잘림"],
  return: ["Returned", "도로 나옴"], machine: ["Objection machine", "반론 자판기"],
  settled: ["What settled it", "이걸로 정해졌습니다"], turned: ["What changed your mind", "여기서 마음을 바꿨습니다"], wrong: ["Where it went wrong", "여기서 어긋났습니다"],
  book: ["Stamps", "도장첩"], said: ["Things I Said", "내가 한 말"], wednesdays: ["Wednesdays", "수요일 장부"],
  stampsEmpty: ["Every Wednesday ends with a stamp.", "수요일이 끝날 때마다 도장을 찍어 드립니다."],
  saidEmpty: ["Nothing yet. Keep it that way.", "아직 없습니다. 비워 두셔도 됩니다."],
  tabOnly: ["Can't save. Close this tab and new progress is lost.", "저장이 안 됩니다. 이 탭을 닫으면 새로 한 것이 사라집니다."],
  nowhere: ["Can't save. Reload or close, and new progress is lost.", "저장이 안 됩니다. 새로고침하거나 닫으면 새로 한 것이 사라집니다."],
  blank: ["Not seen yet", "아직 못 봤습니다"]
}
// What a gold card leaves out. Not hearing something is not the same as a no.
const unheard = {
  topics: [["whether it really happens", "정말 있는 일인지"], ["whether anyone paid", "돈이나 물건을 내준 사람이 있는지"], ["whether it will last", "다음 달에도 필요한지"]],
  before: ["Not heard yet: ", "아직 못 들은 것: "],
  after: [". That isn't a no.", ". 못 들었을 뿐, 없다는 뜻은 아닙니다."],
  night: ["None of your cards heard about this. Nothing to say.", "이 얘기를 들은 카드가 없습니다. 할 말 없음."],
  // The fact was heard, but the player kept the gold card instead.
  dropped: ["You heard about this, but kept the gold card. Nothing to say.", "들은 얘기지만 금색 카드를 남겼습니다. 할 말 없음."]
}
// The first sunset hint is about what is still missing, or belongs to the item.
const hints = {
  ask: [
    ["Whose words are in that question?", "질문 속에 누구 말이 들어 있나요?"],
    ["Leave the customer room to disagree.", "손님 몫의 대답은 남겨 두세요."]
  ],
  dusk: [
    null,
    ["Will they still need it next month?", "다음 달에도 필요할까요?"],
    ["Solved it for free? Pack up. Paid, but only for now? A cart. Paid and coming back? A shop.", "공짜로 해결했으면 접기. 내준 게 있고 한철이면 수레, 또 오면 가게."]
  ],
  night: [
    ["Which card proves it, not just agrees with it?", "맞장구 말고, 있었던 일이 적힌 카드는 어느 건가요?"],
    ["Match the subject, even if the news is bad.", "나쁜 소식이라도 같은 얘기를 찾으세요."]
  ]
}

// Next door's plan. Lists of three follow the decisions: shop, cart, close.
const nextDoorWords = {
  open: ["Check next door's plan", "옆집 봐 주기"], title: ["Next Door's Plan", "옆집 심사"],
  machine: ["It's my night off. You do the objecting.", "오늘 밤은 제가 쉽니다. 반론 좀 대신 해 주세요."],
  plans: [
    ["I'm renting a shop. I asked three customers.", "저 가게 얻을래요. 손님 셋한테 물어봤거든요."],
    ["I'm selling just one cartload. I asked three customers.", "저 딱 한 수레만 팔래요. 손님 셋한테 물어봤거든요."],
    ["I'm packing up. I asked three customers.", "저 접을래요. 손님 셋한테 물어봤거든요."]
  ],
  aside: ["Some of it might be my own guesses, though. I didn't mark them.", "적다 보니 제 짐작이 섞였을지도 몰라요. 표시는 안 해 놨어요."],
  needs: [
    ["A shop needs a customer who paid, and a problem that keeps coming back.", "가게는 내준 손님이 있고, 계속될 일이어야 합니다."],
    ["One cartload needs a customer who paid, and a problem that ends soon.", "한 수레는 내준 손님이 있고, 곧 끝날 일이어야 합니다."],
    ["Packing up is right when no customer paid.", "접기는 내준 손님이 없을 때 맞습니다."]
  ],
  task: ["Press the card that gets in the way. If nothing does, let it through.", "이 결정에 걸리는 카드를 누르세요. 없으면 통과시키세요."],
  cards: [["Has it happened?", "겪은 적"], ["Did anyone pay?", "내준 것"], ["Will it go on?", "앞으로"]],
  pass: ["Let it through", "통과"], guess: ["Next door's guess", "옆집 짐작"],
  hint: ["Did they do it, or would they do it? Money, food and gifts all count as paying.", "한 일인가요, 하겠다는 말인가요? 돈 말고 음식이나 물건도 내준 것으로 칩니다."],
  again: ["Another neighbor", "다른 옆집"], leave: ["Back to today's result", "오늘 결과로"],
  // What the player pressed: nothing, what a customer said, or a guess.
  right: {
    pass: ['"No objection? Then I\'m off."', '"반론 없죠? 그럼 갑니다."'],
    heard: ['"Oh. I wrote that down and never read it."', '"아차. 적어 놓고 그 줄은 안 읽었네요."'],
    guess: ['"Oh. That one was my guess."', '"아. 그건 제 짐작이었네요."']
  },
  wrong: {
    pass: ["You let it through.", "그냥 보내셨네요."],
    heard: ["A customer did say that. It doesn't get in the way of this plan.", "손님이 한 말은 맞습니다. 이 결정에 걸리는 얘기는 아닙니다."],
    guess: ["That's a guess, all right. This plan doesn't need it.", "옆집 짐작은 맞습니다. 이 결정에는 없어도 되는 말입니다."]
  },
  missed: ['The one to press was "{title}"', "걸리는 것은 '{title}' 카드였습니다."],
  fine: ["This one was fine to let through.", "이번에는 그냥 보내도 됐습니다."],
  why: {
    pass: [
      ["A customer paid, and it keeps happening.", "내준 손님이 있고, 계속되는 일입니다."],
      ["A customer paid, and there's an end in sight.", "내준 손님이 있고, 끝나는 날도 있습니다."],
      ["No customer said they paid. Fine to pack up.", "뭘 내줬다는 손님은 없습니다. 접어도 됩니다."]
    ],
    // The card that got in the way: what it said about paying, or about going on.
    paid: {
      Y: ["A customer already paid, in cash or in kind. Too soon to pack up.", "이미 돈이나 물건을 내준 손님이 있습니다. 접기엔 이릅니다."],
      N: ["The customer got by without paying for anything.", "손님이 돈도 물건도 안 쓰고 넘긴 일입니다."],
      G: ["Next door is guessing that people would pay. No customer said they paid.", "돈을 낼 거라는 건 옆집 짐작입니다. 뭘 내줬다는 손님은 없습니다."]
    },
    next: {
      E: ["It won't last. The rent will.", "오래갈 일이 아닌데 월세는 다달이 나갑니다."],
      G: ["Only next door says it will go on. No customer did.", "계속될 거라는 건 옆집 짐작입니다. 그렇게 말한 손님은 없습니다."]
    }
  },
  // What next door guessed about each thing, card by card. A number is that item's easy or hard quote.
  guesses: [
    [0, ["I'd pay ten bucks for a spot in line.", "자리만 맡아 주면 만 원은 낼 거예요."], ["There will always be a line somewhere.", "줄은 앞으로도 어디에나 있을 거예요."]],
    [1, 0, ["Guests will overstay next month, too.", "다음 달에도 손님들은 눌러앉을 거예요."]],
    [0, 0, ["People will keep leaving their houses empty.", "다들 또 집 비우고 놀러 갈 거예요."]],
    [1, 0, ["A pudding thief never quits.", "푸딩 훔치는 버릇은 못 고칠걸요."]],
    [0, 0, ["Strangers will keep waving next month.", "다음 달에도 모르는 분들이 인사할 거예요."]],
    [1, 0, ["Somebody will always go away and leave a plant.", "화분 두고 여행 가는 분은 늘 있겠죠."]]
  ]
}

if (typeof module !== 'undefined') module.exports = { title, replies, stamps, pieces, pieceLines, pieceAgain, unheard, reasons, choices, times, labels, hints, nextDoorWords }
