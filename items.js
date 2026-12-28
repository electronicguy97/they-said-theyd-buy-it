// Six items. Pairs are [English, Korean]. The array position is the item number in saves.
// questions[topic]: fact, easy leading, hard leading, second wording of the fact.
// quotes[topic]: what the easy and hard leading questions print. Only words from the question.
// facts: queue yes/no, paid yes/no, again yes/ends soon/only once. facts2 is the second telling,
// and replies2 is what the machine says to it. paid is shared by both tellings.
// challenges[decision][topic], endings[truth][decision]. duskHint is the first hint at sunset.
const items = [
  {
    id: 'shadow',
    item: ["Stand-In Shadow", "줄 대신 서 주는 그림자"],
    pitch: ["It queues. You sit.", "본인은 앉아 계세요."],
    questions: [
      [
        ["I hate lines. When did you last stand in one?", "저는 줄이 싫어서요. 마지막으로 서신 게 언제예요?"],
        ["Don't you just hate standing in line?", "줄 서는 거 지긋지긋하시죠?"],
        ["I just got here. There's a line everywhere this week, right?", "제가 방금 왔는데, 이번 주엔 어딜 가나 줄이죠?"],
        ["Do you still wait in line for things?", "요새도 직접 줄을 서시나요?"]
      ],
      [
        ["Do you do anything to keep your spot in line?", "줄 자리를 안 뺏기려고 하시는 게 있어요?"],
        ["Was it a real pain, keeping your spot in line?", "줄 서서 자리 맡느라 고생 많이 하셨어요?"],
        ["Have you ever thought ten bucks was fair for a spot in line?", "줄 자리 하나에 만 원이면 괜찮겠다 싶으셨어요?"],
        ["When you need the bathroom, who keeps your place in line?", "줄 서다 화장실이 급하면 자리는 누가 지키죠?"]
      ],
      [
        ["Is there a line you keep going back to?", "자꾸 다시 서게 되는 줄이 있어요?"],
        ["You'll be back in line next month, right?", "다음 달에도 며칠은 줄 서실 거죠?"],
        ["Have you ever lined up again just for the fun of it?", "줄 서는 게 재미있어서 또 서셨어요?"],
        ["I get bored in line. Do you line up a lot?", "저는 줄 서면 지루해서요. 요즘도 또 서세요?"]
      ]
    ],
    quotes: [
      [
        ["I just hate standing in line.", "줄 서는 거 지긋지긋해요."],
        ["There's a line everywhere this week.", "이번 주엔 어딜 가나 줄이에요."]
      ],
      [
        ["It was a real pain, keeping my spot in line.", "줄 서서 자리 맡느라 고생 많이 했어요."],
        ["I thought ten bucks was fair for a spot in line.", "줄 자리 하나에 만 원이면 괜찮겠다 싶었어요."]
      ],
      [
        ["I'll be back in line next month.", "다음 달에도 며칠은 줄 설 거예요."],
        ["I've lined up again just for the fun of it.", "줄 서는 게 재미있어서 또 섰어요."]
      ]
    ],
    facts: [
      ["This morning. Thirty people ahead of me.", "오늘 아침이요. 앞에 서른 명쯤 있었어요."],
      ["Spring, maybe? These days I take a number and sit down.", "봄이었나. 요즘은 번호표 받고 앉아 있어요."],
      ["I put my nephew there. He charged me two plates of dumplings.", "조카한테 만두 두 판을 사 주고 세워 놨어요."],
      ["I left my bag there. Nobody touched it.", "가방만 놓고 왔어요. 아무도 안 건드리던데요."],
      ["Every Saturday. My nephew gets there before I do now.", "토요일마다요. 이제 조카가 먼저 나와 있어요."],
      ["Three days running! The festival ends this Sunday.", "사흘 내리 갔죠. 축제는 이번 일요일까지예요."],
      ["No. I did it once. Now I eat at home.", "아니요. 한 번 서 보고 그다음부터는 집에서 먹어요."]
    ],
    facts2: [
      ["Today, at the bank. The people ahead of me were already on a first-name basis.", "오늘 은행에서요. 앞사람들끼리 벌써 말을 놨더라고요."],
      ["No line at six a.m. Just me and the street sweeper.", "안 서요. 새벽 여섯 시엔 저랑 청소차뿐이에요."],
      ["I bought the guy behind me a coffee to hold my spot. He moved up one.", "뒷분께 커피를 사 드리고 맡겼어요. 제 자리에 서 계시던데요."],
      ["I left one shoe there. People stood well back.", "신발 한 짝을 벗어 놓고 갔어요. 다들 멀찍이 서던데요."],
      ["Every payday. The guy behind me and I take turns. We do birthdays now.", "월급날마다요. 뒷분이랑 번갈아 서다가 이젠 생일도 챙겨요."],
      ["Every morning this week. The bakery closes for good on Friday.", "이번 주는 아침마다요. 빵집이 금요일에 아예 문을 닫는대요."],
      ["No, just once. I got to the front and forgot what I came for.", "아니요, 딱 한 번이요. 제 차례가 됐는데 뭘 사러 왔는지 잊었어요."]
    ],
    challenges: [
      [
        ["Have you ever seen anyone in a line?", "줄 서는 사람을 본 적은 있고요?"],
        ["A whole shop? Has anyone paid a cent for a spot?", "가게까지요? 자리에 십 원이라도 쓴 사람이 있어요?"],
        ["Will anyone still want this next month?", "다음 달에도 누가 찾을까요?"]
      ],
      [
        ["Where's this line you're wheeling it to?", "수레 끌고 갈 만한 줄이 있긴 해요?"],
        ["What makes you think a spot is worth anything?", "줄 자리가 돈이 된다고 누가 그래요?"],
        ["If it's going to sell, why bring just one cartload?", "잘 팔릴 텐데 왜 한 수레만 떼 왔어요?"]
      ],
      [
        null,
        ["Why quit? I hear there's no way around paying.", "꼭 돈까지 써야 할 일이라던데, 접어요?"],
        ["What if someone wants one next month?", "다음 달에 하나 달라는 사람이 오면요?"]
      ]
    ],
    replies: {
      line: ["Thirty? That's a line all right.", "서른 명이면 줄 맞네요."],
      ticket: ["Hard to sell a seat to someone sitting down.", "앉아 있는 분한테 의자를 팔 뻔했네요."],
      paid: ["A spot in line with a price on it. Fine, that's real.", "줄 자리에 값이 붙었네요. 이건 진짜네요."],
      free: ["Hard to beat a bag on price.", "가방보다 싸긴 어렵겠네요."],
      regular: ["All right. I'll put Saturdays in ink.", "토요일은 안 지워지게 볼펜으로 적어 두죠."],
      gone: ["So much for the regulars.", "단골 명부는 필요 없겠네요."]
    },
    replies2: {
      line: ["Long enough to make friends, then.", "친구가 될 만큼 길었네요."],
      ticket: ["Two of you isn't a line. It's a date.", "둘이면 줄이 아니라 데이트죠."],
      free: ["Beaten by a shoe.", "신발 한 짝한테 졌네요."],
      regular: ["A shift change every payday.", "월급날마다 교대 근무네요."],
      gone: ["I'll leave this one off next month's list.", "이분은 다음 달 예약에서 뺄게요."]
    },
    endings: [
      [
        ["There's a line outside your shop. Your shadow's in it.", "가게 앞에 줄이 생겼습니다. 사장님 그림자도 서 있습니다."],
        ["The cart sold out. The line is still there.", "수레는 비었고, 줄은 그대로입니다."],
        ["Next door is already booking next month.", "옆집은 벌써 다음 달 예약을 받습니다."]
      ],
      [
        ["The line is gone. Your shop is full. It's all stock.", "줄은 사라졌는데, 가게는 꽉 찼습니다. 전부 재고입니다."],
        ["The line is gone. So is everything in your cart.", "줄도 사라졌고, 수레도 다 팔려서 비었습니다."],
        ["Next door sold out in time. Today they're feeding pigeons.", "옆집은 제때 다 팔고 오늘은 비둘기 모이를 줍니다."]
      ],
      [
        ["You open at nine. The line is you.", "문을 열었습니다. 줄은 사장님 혼자 섰습니다."],
        ["Same cart. Same stock. New blisters.", "수레도 그대로, 물건도 그대로. 물집만 새로 생겼습니다."],
        ["Nothing happened. You still have your money.", "아무 일도 없었습니다. 돈도 그대로 있습니다."]
      ]
    ],
    duskHint: ["Has anyone actually paid to hold a spot in line? Food counts.", "누가 진짜 줄 자리 때문에 뭘 내준 적이 있나요? 먹을 것도 칩니다."]
  },
  {
    id: 'yawns',
    item: ["Jar of Yawns", "하품 보관병"],
    pitch: ["Open one. Watch it go round the room.", "뚜껑을 열면 옆 사람부터 합니다."],
    questions: [
      [
        ["When do your guests usually head home?", "댁에 온 손님은 보통 몇 시에 가죠?"],
        ["Are guests who won't leave exhausting?", "밤늦게까지 안 가는 손님, 피곤하시죠?"],
        ["I'm in bed by ten. Isn't midnight late enough for a guest?", "저는 열 시면 자요. 자정이면 손님이 갈 시간이죠?"],
        ["I'm always sleepy. When did your last guest leave?", "제가 잠이 많아서요. 마지막 손님은 언제 가셨어요?"]
      ],
      [
        ["What do you do if a guest stays late?", "손님이 늦게까지 안 가면 어떻게 하세요?"],
        ["Is a guest's quiet goodbye worth paying for?", "조용히 가 주는 손님이면 돈도 안 아깝죠?"],
        ["When you stand up, should the guest get up, too?", "주인이 일어날 땐 손님도 일어나야 맞는 거죠?"],
        ["I can't say no to people. Is there a way to get a guest to go?", "제가 거절을 못 해서요. 손님 보내는 방법이 있어요?"]
      ],
      [
        ["Do you have to send guests home often?", "손님 보낼 일이 자주 있으세요?"],
        ["Will a guest who takes a hint once always take it?", "손님은 한 번 눈치를 주면 다음부터 알아서 가죠?"],
        ["Do guests come back every week because you spoil them?", "너무 잘해 주셔서 손님이 매주 오는 거예요?"],
        ["Is sending a guest home a regular thing, or was it just once?", "손님을 먼저 보낸 게 몇 번쯤 되겠어요?"]
      ]
    ],
    quotes: [
      [
        ["Guests who won't leave are exhausting.", "밤늦게까지 안 가는 손님, 피곤해요."],
        ["Midnight is late enough for a guest.", "자정이면 손님이 갈 시간이에요."]
      ],
      [
        ["A guest's quiet goodbye is worth paying for.", "조용히 가 주는 손님이면 돈도 안 아까워요."],
        ["When I stand up, the guest should get up, too.", "주인이 일어날 땐 손님도 일어나야 맞는 거예요."]
      ],
      [
        ["A guest who takes a hint once will always take it.", "손님은 한 번 눈치를 주면 다음부터 알아서 가요."],
        ["Guests come back every week because I spoil them.", "너무 잘해 줘서 손님이 매주 와요."]
      ]
    ],
    facts: [
      ["Last night? At two he got out the photo album. My photo album.", "어젯밤에는 새벽 두 시에 앨범을 꺼내더라고요. 제 앨범을요."],
      ["Can't remember. These days I go to their place.", "기억도 안 나요. 요즘은 제가 놀러 가거든요."],
      ["I gave him cab fare. He lives upstairs.", "택시비를 쥐여 줬어요. 위층 사는데요."],
      ["I turned off the lights. He left.", "불을 껐더니 가던데요."],
      ["Every Friday. The cab just waits outside now.", "금요일마다요. 이젠 택시가 먼저 와 있어요."],
      ["Every night this week. My cousin ships out Saturday.", "이번 주는 매일이요. 사촌이 토요일이면 배 타러 떠나요."],
      ["Once. He hasn't been over since.", "한 번이요. 그 뒤로 안 놀러 와요."]
    ],
    facts2: [
      ["Past one, last Saturday. He asked what was for breakfast.", "지난 토요일에 한 시 넘어서요. 아침은 뭐냐고 묻던데요."],
      ["They're gone by eight. I do card tricks.", "여덟 시면 다 가요. 제가 카드 마술을 보여 주거든요."],
      ["I gave her the lamp she kept admiring. She rushed home to plug it in.", "자꾸 예쁘다던 스탠드를 드렸어요. 켜 본다고 바로 가시던데요."],
      ["I vacuumed right under his chair. He lifted his feet, and then he left.", "의자 밑까지 청소기를 돌렸어요. 발만 드시더니 가시던데요."],
      ["Every Sunday. I put her coat on her while she's still talking.", "일요일마다요. 말씀하시는 동안 제가 외투를 입혀 드려요."],
      ["I flick the porch light every night. He gets his own keys on the 30th.", "밤마다 현관 불을 깜빡여요. 30일이면 그분도 새집 열쇠를 받아요."],
      ["Once. It was my birthday, and I'm the one who fell asleep.", "한 번이요. 제 생일이었는데, 제가 먼저 잠들었어요."]
    ],
    challenges: [
      [
        ["Is there really a guest who won't leave?", "안 가는 손님이 있기는 해요?"],
        ["A whole shop? Has anyone paid to lose a guest?", "가게까지요? 손님 보내는 데 돈 쓴 사람이 있어요?"],
        ["Will anyone still want this next month?", "다음 달에도 누가 찾을까요?"]
      ],
      [
        ["Do guests really stay that late?", "손님이 진짜 그렇게 늦게까지 있어요?"],
        ["Since when does it cost money to say goodnight?", "잘 가라는 말에 언제부터 돈이 들었죠?"],
        ["If it's going to sell, why bring just one cartload?", "잘 팔릴 텐데 왜 한 수레만 떼 왔어요?"]
      ],
      [
        null,
        ["Why quit? I hear there's no way around paying.", "꼭 돈까지 써야 할 일이라던데, 접어요?"],
        ["What if someone wants one next month?", "다음 달에 하나 달라는 사람이 오면요?"]
      ]
    ],
    replies: {
      line: ["Two a.m.? He lives there now.", "새벽 두 시면 손님이 아니라 식구네요."],
      ticket: ["So you're the guest.", "그럼 안 가는 손님이 본인이시네요."],
      paid: ["They paid to get their evening back. That's not just talk.", "내줄 건 내주고 저녁을 되찾았네요. 말뿐이 아니네요."],
      free: ["You're up against a light switch.", "전등 스위치랑 싸우시게요?"],
      regular: ["Fridays, then. I'll tell the cab.", "금요일은 기사님도 아시는 걸로 하죠."],
      gone: ["Then there's nobody left to yawn at.", "그럼 하품할 상대가 없네요."]
    },
    replies2: {
      line: ["Breakfast? He never planned to leave.", "아침을 물었으면 갈 생각이 없었네요."],
      ticket: ["Card tricks beat my jar.", "마술이 병보다 세네요."],
      free: ["No money down. Just feet up.", "돈은 안 들고 발만 들었네요."],
      regular: ["Every Sunday, mid-sentence. Got it.", "일요일은 말하다 외투 입는 날이네요."],
      gone: ["Sounds like the late nights are over.", "이제 늦게 주무실 일은 없겠네요."]
    },
    endings: [
      [
        ["The shop is full. Nobody will leave.", "가게에 손님이 가득합니다. 아무도 안 갑니다."],
        ["The jars sold out. Nobody's guest has gone home.", "병은 다 팔렸는데, 손님들은 아직 안 갔습니다."],
        ["Next door does live demos. The crowd is asleep.", "옆집은 시범을 보입니다. 구경꾼이 다 잡니다."]
      ],
      [
        ["The guests finally went home. The yawns are staying with you.", "밤새우던 손님들은 돌아갔고, 하품만 사장님 곁에 남았습니다."],
        ["You opened the last jar yourself. Slept like a log.", "마지막 병은 사장님이 땄습니다. 푹 주무셨습니다."],
        ["Next door sold out and slept in.", "옆집은 다 팔고 늦잠을 잡니다."]
      ],
      [
        ["A month in, the only one yawning is you.", "한 달째 사장님만 하품합니다."],
        ["Same cart. Same stock. New blisters.", "수레도 그대로, 물건도 그대로. 물집만 새로 생겼습니다."],
        ["Nothing happened. You still have your money.", "아무 일도 없었습니다. 돈도 그대로 있습니다."]
      ]
    ],
    duskHint: ["Has anyone actually paid to get a guest out? Small change and gifts count.", "누가 진짜 손님 보내려고 뭘 내준 적이 있나요? 잔돈도 물건도 칩니다."]
  },
  {
    id: 'shoes',
    item: ["Footstep Shoes", "발소리만 나는 구두"],
    pitch: ["Nobody's in them.", "신은 사람은 없습니다."],
    questions: [
      [
        ["How many nights was your place empty last month?", "지난달에 집이 빈 날이 며칠이나 되죠?"],
        ["Wherever you go, do you worry about the house?", "어디 가도 집 걱정부터 되세요?"],
        ["The whole street knew your place was empty last time, right?", "지난번에 집 비웠을 때 이웃이 다 알았죠?"],
        ["What's the longest your place has been empty?", "집이 제일 오래 비어 있던 게 며칠이에요?"]
      ],
      [
        ["What do you do to the house before you go away?", "집을 비우실 땐 뭘 해 두고 나가세요?"],
        ["Would you pay anything to make an empty house sound busy?", "빈집에 누가 있는 척해 주면 얼마든 내시겠어요?"],
        ["Do you still feel guilty about your last house-sitter?", "지난번에 집 봐 준 분한테 아직도 미안하세요?"],
        ["I'm nervous about burglars. How do you leave your house?", "제가 걱정이 많아서요. 집 비울 땐 어떻게 하세요?"]
      ],
      [
        ["Are you away from home a lot?", "집을 자주 비우시는 편이에요?"],
        ["When you go out, someone should always stay home, right?", "나가실 땐 언제든 누가 집에 있어야겠죠?"],
        ["Do you travel less because the house is empty?", "빈집이 마음에 걸려서 덜 나가세요?"],
        ["Will your place be empty again soon?", "조만간 또 집 비우실 일이 있으시겠어요?"]
      ]
    ],
    quotes: [
      [
        ["Wherever I go, I worry about the house.", "어디 가도 집 걱정부터 돼요."],
        ["The whole street knew my place was empty last time.", "지난번에 집 비웠을 때 이웃이 다 알았어요."]
      ],
      [
        ["I'd pay anything to make an empty house sound busy.", "빈집에 누가 있는 척해 주면 얼마든 낼 거예요."],
        ["I still feel guilty about my last house-sitter.", "지난번에 집 봐 준 분한테 아직도 미안해요."]
      ],
      [
        ["When I go out, someone should always stay home.", "나갈 땐 언제든 누가 집에 있어야겠어요."],
        ["I travel less because the house is empty.", "빈집이 마음에 걸려서 덜 나가요."]
      ]
    ],
    facts: [
      ["Four. I came home to eight pizza flyers.", "나흘이요. 돌아오니 문에 전단이 여덟 장이었어요."],
      ["There are seven of us. It's never been empty.", "식구가 일곱이에요. 빈 적이 없어요."],
      ["I bought the kid upstairs tap shoes. To wear at my place.", "윗집 애한테 탭댄스 구두를 사 줬어요. 우리 집에서 신으라고요."],
      ["I left the radio on. They argued all night.", "라디오를 켜 놓고 갔어요. 밤새 토론하던데요."],
      ["Every work trip. The kid upstairs keeps my calendar now.", "출장 때마다요. 이젠 윗집 애가 제 일정을 챙겨요."],
      ["Out all week. The builders finish Friday, then I'm back.", "이번 주 내내 비워요. 금요일이면 공사가 끝나서 들어가요."],
      ["I left once. Nobody noticed, so I stopped going out.", "한 번 비웠는데 아무도 몰랐대요. 그래서 이제 안 나가요."]
    ],
    facts2: [
      ["Two. A spider had moved into the doorway.", "이틀이요. 그새 거미가 현관에 집을 지었어요."],
      ["None. My mother-in-law came for the weekend. That was in March.", "하루도 없어요. 장모님이 주말만 계신댔죠. 그게 3월이었어요."],
      ["I paid my barber in fruit to sit in my window. He opened for business.", "이발사님께 과일을 드리고 창가에 앉아 계시랬어요. 영업을 하시던데요."],
      ["I propped my coat up by the window. The neighbors said hi to it.", "창가에 외투를 세워 놨어요. 이웃이 인사까지 했대요."],
      ["Every weekend. A friend sits in my window. He brings a cushion now.", "주말마다 친구를 창가에 앉혀 놔요. 이젠 방석도 챙겨 와요."],
      ["I leave a light on every night through Thursday. That's my last late shift.", "목요일까지는 밤마다 불을 켜 두고 나가요. 야간 근무가 그날 끝나요."],
      ["Once, to see the sea. The couch is better.", "한 번 바다 보러 갔어요. 소파가 낫더라고요."]
    ],
    challenges: [
      [
        ["Does anyone actually leave the house?", "집을 비우는 사람이 있긴 해요?"],
        ["Someone spent money on an empty house?", "빈집에 돈을 쓴 사람이 있다고요?"],
        ["Will anyone still want this next month?", "다음 달에도 누가 찾을까요?"]
      ],
      [
        ["Has anyone's house actually been empty?", "진짜로 비어 있던 집이 있기는 해요?"],
        ["Who's ever paid to look like they're home?", "집에 있는 척하는 데 뭘 내준 사람이 있어요?"],
        ["If it's going to sell, why bring just one cartload?", "잘 팔릴 텐데 왜 한 수레만 떼 왔어요?"]
      ],
      [
        null,
        ["Why quit? I hear there's no way around paying.", "꼭 돈까지 써야 할 일이라던데, 접어요?"],
        ["What if someone wants one next month?", "다음 달에 하나 달라는 사람이 오면요?"]
      ]
    ],
    replies: {
      line: ["Eight flyers. Nobody's home.", "전단 여덟 장이면 빈집 맞네요."],
      ticket: ["Seven people. You're fine for footsteps.", "일곱 명이면 발소리는 남아돌겠네요."],
      paid: ["That's a lot to spend on an empty house. They mean it.", "빈집에 그만큼 들였으면 진심이네요."],
      free: ["The radio does voices, too.", "라디오는 말까지 하네요."],
      regular: ["Sounds like the kid runs your life now.", "일정까지 맡기셨으면 열쇠도 맡기셨겠네요."],
      gone: ["Then the shoes can go home.", "그럼 구두도 집에 가야겠네요."]
    },
    replies2: {
      line: ["The spider noticed, too.", "거미가 제일 먼저 알았네요."],
      ticket: ["That's a long weekend. You've got footsteps.", "주말이 기네요. 발소리는 충분하겠어요."],
      free: ["An old coat did it for nothing.", "외투가 공짜로 집을 다 봤네요."],
      regular: ["Brings his own cushion? That's a regular.", "방석까지 챙겨 오면 단골이네요."],
      gone: ["Then your own footsteps will do.", "그럼 본인 발소리로 되겠네요."]
    },
    endings: [
      [
        ["The shop is full of footsteps. Some of them are customers.", "가게가 발소리로 붐빕니다. 손님도 섞여 있습니다."],
        ["The shoes sold out. People keep knocking on the cart.", "구두는 다 나갔는데, 빈 수레를 자꾸 두드립니다."],
        ["Next door sounds packed. This time it's people.", "옆집이 시끄럽습니다. 이번에는 진짜 사람입니다."]
      ],
      [
        ["Everyone's home again. Only the shoes pace your shop.", "다들 집에 돌아왔고, 구두만 밤새 가게를 돕니다."],
        ["The last pair sold. All you could hear was the wheels.", "마지막 한 켤레가 팔리자 바퀴 소리만 났습니다."],
        ["Next door sold every pair. The owner's barefoot now.", "옆집은 구두를 다 팔고 맨발로 다닙니다."]
      ],
      [
        ["The landlord knocked. You hid. The shoes answered the door.", "집주인이 와서 없는 척했는데, 구두가 문을 열었습니다."],
        ["Same cart. Same stock. New blisters.", "수레도 그대로, 물건도 그대로. 물집만 새로 생겼습니다."],
        ["Nothing happened. You still have your money.", "아무 일도 없었습니다. 돈도 그대로 있습니다."]
      ]
    ],
    duskHint: ["Has anyone actually paid to have a house watched? Gifts count.", "누가 진짜 집 봐 달라고 뭘 내준 적이 있나요? 선물도 칩니다."]
  },
  {
    id: 'lid',
    item: ["Screaming Pudding Lid", "소리 지르는 푸딩 뚜껑"],
    pitch: ["It knows whose pudding it is.", "주인 손은 알아봅니다."],
    questions: [
      [
        ["Was the last snack you left in the fridge still there?", "지난번에 냉장고에 둔 간식은 그대로 있던가요?"],
        ["Don't you wonder what's wrong with snack thieves?", "왜 남의 간식을 먹나 싶으시죠?"],
        ["I share a fridge, too. Every one has a thief, right?", "제가 냉장고를 같이 쓰는데, 거기엔 꼭 도둑이 있죠?"],
        ["I'm hungry. Is your pudding still in the fridge?", "배고파서 그러는데, 넣어 두신 푸딩 아직 있어요?"]
      ],
      [
        ["Have you tried anything to protect your pudding?", "푸딩을 안 뺏기려고 해 본 게 있어요?"],
        ["Would you buy a lid that stops pudding thieves?", "푸딩 도둑을 막는 뚜껑이면 사시겠어요?"],
        ["You'd guard a snack whatever it costs, right?", "간식은 얼마가 들어도 지켜야죠?"],
        ["I label my snacks and still lose them. What do you do?", "저는 이름을 써도 뺏겨서요. 간식은 어떻게 하세요?"]
      ],
      [
        ["I'd be too tired. Do you still guard your food?", "저라면 피곤해서 못 해요. 아직도 간식을 지키세요?"],
        ["Thieves never retire. Will you guard your pudding for good?", "도둑은 안 지쳐요. 푸딩은 앞으로도 지키셔야겠네요?"],
        ["Did you guard your food this week because you trust no one?", "이번 주에도 아무도 못 믿어서 간식을 지키셨어요?"],
        ["How many times have you had to guard a snack?", "간식을 지켜야 했던 게 몇 번쯤 되죠?"]
      ]
    ],
    quotes: [
      [
        ["I wonder what's wrong with snack thieves.", "왜 남의 간식을 먹나 싶어요."],
        ["Every shared fridge has a thief.", "같이 쓰는 냉장고엔 꼭 도둑이 있어요."]
      ],
      [
        ["I'd buy a lid that stops pudding thieves.", "푸딩 도둑을 막는 뚜껑이면 살 거예요."],
        ["I'd guard a snack whatever it costs.", "간식은 얼마가 들어도 지켜야죠."]
      ],
      [
        ["I'll guard my pudding for good.", "푸딩은 앞으로도 지켜야겠어요."],
        ["I guarded my food this week because I trust no one.", "이번 주에도 아무도 못 믿어서 간식을 지켰어요."]
      ]
    ],
    facts: [
      ["My pudding vanished yesterday. They washed the spoon.", "어제 푸딩이 없어졌어요. 숟가락은 씻어 놨더라고요."],
      ["I live alone. The thief is always me.", "혼자 살아요. 범인은 늘 저예요."],
      ["I gave my roommate half the pudding to guard the other half.", "룸메이트한테 푸딩 반을 줬어요. 나머지 반을 지키라고요."],
      ["I wrote TOENAILS on the lid. Nobody's touched it.", "통에 '발톱'이라고 써 놨어요. 아무도 안 열어요."],
      ["Every Monday. We guard it in shifts now.", "월요일마다요. 이젠 셋이서 교대로 지켜요."],
      ["Every day this week. Tuesday I get my own fridge.", "이번 주는 매일이요. 화요일이면 제 냉장고가 와요."],
      ["Just once. Someone left a note: too bland to steal.", "한 번 지켜 봤어요. 싱거워서 안 먹는다는 쪽지가 왔어요."]
    ],
    facts2: [
      ["My pudding's gone. My name's still on the empty cup.", "푸딩은 없고 빈 통에 제 이름만 남았어요."],
      ["Still there. I cooked it. Nobody's that hungry.", "그대로 있죠. 제가 만든 거라 아무도 안 건드려요."],
      ["I bought a little safe for it. Now I'm looking for the safe.", "자물쇠 달린 통을 샀어요. 통째로 없어졌어요."],
      ["I licked it in front of everyone. It's been fine since.", "다들 보는 데서 한 번 핥았어요. 그 뒤로 무사해요."],
      ["Every shift, I put a fake pudding in front. The fake is more popular.", "출근할 때마다 앞에 가짜 푸딩을 둬요. 가짜가 더 인기예요."],
      ["I hide it every night until Sunday. My brother's here, and he eats in his sleep.", "일요일까지는 밤마다 숨겨요. 동생이 와 있는데, 자면서도 먹어요."],
      ["I hid it once. Even I couldn't find it.", "딱 한 번 숨겼어요. 저도 못 찾았어요."]
    ],
    challenges: [
      [
        ["Do people really eat other people's pudding?", "남의 푸딩을 먹는 사람이 진짜 있어요?"],
        ["Who's ever paid to protect a pudding?", "푸딩 하나 지키자고 뭘 내준 사람이 있어요?"],
        ["Will anyone still want this next month?", "다음 달에도 누가 찾을까요?"]
      ],
      [
        ["Has any pudding actually gone missing?", "푸딩이 진짜로 없어진 적이 있어요?"],
        ["Why pay? They could just buy another pudding.", "하나 더 사면 되는데 누가 돈을 내요?"],
        ["If it's going to sell, why bring just one cartload?", "잘 팔릴 텐데 왜 한 수레만 떼 왔어요?"]
      ],
      [
        null,
        ["Why quit? I hear there's no way around paying.", "꼭 돈까지 써야 할 일이라던데, 접어요?"],
        ["What if someone wants one next month?", "다음 달에 하나 달라는 사람이 오면요?"]
      ]
    ],
    replies: {
      line: ["Washed the spoon? Not their first pudding.", "숟가락까지 씻었으면 초범은 아니네요."],
      ticket: ["The thief won't be buying a lid.", "범인이 뚜껑을 사 가지는 않겠죠."],
      paid: ["That's a real price for a snack. I believe you.", "간식 하나에 그 값을 치렀네요. 믿겠습니다."],
      free: ["One word beats one lid.", "두 글자가 뚜껑보다 무섭네요."],
      regular: ["That's a lot of staff for one pudding.", "푸딩 하나에 사람이 많이 들어가네요."],
      gone: ["Nothing left to scream about.", "그럼 소리 지를 일이 없네요."]
    },
    replies2: {
      line: ["They left the part with your name on it.", "이름은 입에 안 맞았나 봐요."],
      ticket: ["So your cooking is the lock.", "솜씨가 자물쇠네요."],
      free: ["One lick. I can't beat that price.", "한 번 핥는 값은 못 이기죠."],
      regular: ["Then sell the fake.", "그럼 가짜를 파셔야죠."],
      gone: ["Then the fridge gets some rest.", "그럼 냉장고도 좀 쉬겠네요."]
    },
    endings: [
      [
        ["The lids scream whenever the door opens. It opens a lot.", "문이 열릴 때마다 뚜껑들이 소리칩니다. 하루 종일 시끄럽습니다."],
        ["Another pudding is missing. You're out of lids.", "푸딩이 또 하나 없어졌는데, 수레에는 뚜껑이 없습니다."],
        ["There's screaming next door. Business is good.", "옆집에서 비명이 들립니다. 장사가 잘된답니다."]
      ],
      [
        ["The pudding is safe. The stock is screaming.", "푸딩은 무사하고, 재고가 소리를 지릅니다."],
        ["You sold the last lid. The cart finally shut up.", "마지막 뚜껑이 팔리자 수레가 드디어 조용해졌습니다."],
        ["Next door sold the lids. They're celebrating with pudding.", "옆집은 뚜껑을 다 팔고 푸딩으로 축하합니다."]
      ],
      [
        ["You eat pudding alone in the shop. Every lid objects.", "가게에서 혼자 푸딩을 먹습니다. 뚜껑들이 말립니다."],
        ["Same cart. Same stock. New blisters.", "수레도 그대로, 물건도 그대로. 물집만 새로 생겼습니다."],
        ["Nothing happened. You still have your money.", "아무 일도 없었습니다. 돈도 그대로 있습니다."]
      ]
    ],
    duskHint: ["Has anyone actually paid to save a snack? Pudding counts.", "누가 진짜 간식 지키려고 뭘 내준 적이 있나요? 푸딩도 칩니다."]
  },
  {
    id: 'hat',
    item: ["Hat That Waves", "대신 손 흔드는 모자"],
    pitch: ["You keep walking.", "그냥 지나가셔도 됩니다."],
    questions: [
      [
        ["When did a stranger last wave at you?", "모르는 사람이 마지막으로 인사한 게 언제였죠?"],
        ["Is it awkward not knowing who's waving?", "인사하는데 누구더라 싶으면 민망하시죠?"],
        ["When a stranger waves, you have to wave back, don't you?", "누가 인사하면 몰라도 꼭 받아 줘야 하는 거죠?"],
        ["I'm bad with faces. Do strangers ever wave at you?", "저는 얼굴을 못 외워서요. 모르는 분이 인사한 적 있어요?"]
      ],
      [
        ["How do you find out who's waving at you?", "인사한 분이 누군지는 어떻게 알아내세요?"],
        ["Would you tip someone a dollar or two to wave for you?", "누가 대신 인사해 주면 천 원은 주시겠어요?"],
        ["Was it embarrassing the last time you asked a name?", "지난번에 이웃 이름 묻는 게 창피하셨어요?"],
        ["I'm too shy to ask names. Is there another way?", "제가 숫기가 없어서요. 이름을 모르면 어떻게 하죠?"]
      ],
      [
        ["How often do strangers wave at you?", "모르는 사람이 얼마나 자주 인사하죠?"],
        ["Are you tired of strangers waving at you?", "자꾸 인사를 받아서 곤란하세요?"],
        ["Me too. Are twice as many strangers waving this week?", "저도요. 이번 주엔 낯선 인사가 두 배로 늘었죠?"],
        ["Do strangers wave at you daily, or was it a one-off?", "모르는 사람이 매일 인사해요, 어쩌다 한 번이에요?"]
      ]
    ],
    quotes: [
      [
        ["It's awkward not knowing who's waving.", "인사하는데 누구더라 싶으면 민망해요."],
        ["When a stranger waves, I have to wave back.", "누가 인사하면 몰라도 꼭 받아 줘야 하는 거예요."]
      ],
      [
        ["I'd tip someone a dollar or two to wave for me.", "누가 대신 인사해 주면 천 원은 줄 거예요."],
        ["It was embarrassing the last time I asked a name.", "지난번에 이웃 이름 묻는 게 창피했어요."]
      ],
      [
        ["I'm tired of strangers waving at me.", "자꾸 인사를 받아서 곤란해요."],
        ["Twice as many strangers are waving this week.", "이번 주엔 낯선 인사가 두 배로 늘었어요."]
      ]
    ],
    facts: [
      ["This morning. He asked about my dog. I don't have a dog.", "오늘 아침이요. 개 안부를 묻던데, 저는 개가 없어요."],
      ["I live in a lighthouse. The boats don't wave.", "등대에 살아요. 배들은 손 안 흔들어요."],
      ["I bought the mailman a coffee. He told me who's who.", "집배원한테 커피를 사 드렸어요. 누가 누군지 다 알려 주던데요."],
      ["I call everyone Doc. They all turn around.", "다들 선생님이라고 불러요. 다 돌아보던데요."],
      ["Every morning. The mailman whispers names to me. Nicknames, too.", "아침마다요. 이젠 집배원이 별명까지 귀띔해 줘요."],
      ["Every day until Wednesday. That's when the family reunion ends.", "수요일까지는 매일이요. 그날 집안 모임이 끝나요."],
      ["Once. He was waving at the man behind me.", "한 번이요. 제 뒤에 있는 사람한테 한 거였어요."]
    ],
    facts2: [
      ["Yesterday. We hugged. I still don't know who she was.", "어제요. 포옹까지 했는데 아직도 누군지 모르겠어요."],
      ["I drive the ice cream truck. I know every name and every flavor.", "제가 아이스크림 트럭을 몰아요. 이름도 맛도 다 알아요."],
      ["I bought name tags for the whole street. They all wrote \"Neighbor.\"", "이름표를 사서 골목에 돌렸어요. 다들 '이웃'이라고 써 왔어요."],
      ["I ask how to spell it. Last time it was \"Bob.\"", "성함을 어떻게 쓰시냐고 물어봐요. '한글로요'라던데요."],
      ["Every morning. I yell \"You too!\" and keep walking.", "아침마다요. '저도요!' 하고 지나가요. 뭐가 저도인지는 몰라요."],
      ["Every day until the election tomorrow. Then they stop.", "내일 선거까지는 매일이요. 끝나면 아무도 안 해요."],
      ["Once. Turned out I was wearing his hat.", "한 번이요. 알고 보니 제가 그분 모자를 쓰고 있었어요."]
    ],
    challenges: [
      [
        ["People wave and you don't know who they are?", "누군지도 모르는데 인사를 해요?"],
        ["Who pays to get through a hello?", "인사 한 번에 뭘 내준 사람이 있다고요?"],
        ["Will anyone still want this next month?", "다음 달에도 누가 찾을까요?"]
      ],
      [
        ["Has a stranger actually said hello to anyone?", "모르는 사람이 진짜로 인사를 했다고요?"],
        ["Everyone already has a hand. Who'd pay?", "손은 다들 있는데 누가 돈을 써요?"],
        ["If it's going to sell, why bring just one cartload?", "잘 팔릴 텐데 왜 한 수레만 떼 왔어요?"]
      ],
      [
        null,
        ["Why quit? I hear there's no way around paying.", "꼭 돈까지 써야 할 일이라던데, 접어요?"],
        ["What if someone wants one next month?", "다음 달에 하나 달라는 사람이 오면요?"]
      ]
    ],
    replies: {
      line: ["So he doesn't know who you are, either.", "그쪽도 누군지 모르고 인사하셨네요."],
      ticket: ["That hat would bring every ship ashore.", "모자가 손을 흔들면 배가 다 들어오겠네요."],
      paid: ["So a name has a going rate. I'll take that.", "이름 하나에도 시세가 있네요. 인정합니다."],
      free: ["That's a lot of doctors for one street.", "선생님이 참 많은 동네네요."],
      regular: ["Nicknames, huh. What's mine?", "별명까지요? 저는 뭐래요?"],
      gone: ["The hat can put its hand down.", "모자도 이제 손 내려도 되겠네요."]
    },
    replies2: {
      line: ["You hugged. It's too late to ask now.", "포옹까지 했으면 이제 와서 못 묻죠."],
      ticket: ["You know their names and their orders. The hat's out.", "맛까지 아시면 모자가 낄 틈이 없네요."],
      free: ["It's free, and now you can spell Bob.", "공짜로 한글은 확인하셨네요."],
      regular: ["You too!", "저도요!"],
      gone: ["Then the hat's out of work.", "그럼 모자가 할 일이 없겠네요."]
    },
    endings: [
      [
        ["Everyone outside your shop is waving. Nobody knows who to.", "가게 앞에서 다들 손을 흔듭니다. 누구한테인지는 모릅니다."],
        ["People are waving at your empty cart. By hand.", "빈 수레 앞에서 다들 손을 흔듭니다. 자기 손으로요."],
        ["A hat waves at you from next door. It's their last one.", "옆집 모자가 사장님께 인사합니다. 마지막 하나랍니다."]
      ],
      [
        ["The street is quiet. Forty hats wave from your window.", "거리는 조용하고, 모자 마흔 개가 창가에서 손을 흔듭니다."],
        ["The last hat waved goodbye from someone's head.", "마지막 모자가 손을 흔들며 팔려 갔습니다."],
        ["Next door sold every hat. They wave by hand now.", "옆집은 모자를 다 팔고 이제 직접 손을 흔듭니다."]
      ],
      [
        ["Someone finally waved back. It was the mirror.", "드디어 누가 마주 손을 흔들어 줬습니다. 거울이었습니다."],
        ["Same cart. Same stock. New blisters.", "수레도 그대로, 물건도 그대로. 물집만 새로 생겼습니다."],
        ["Nothing happened. You still have your money.", "아무 일도 없었습니다. 돈도 그대로 있습니다."]
      ]
    ],
    duskHint: ["Has anyone actually paid to get through a hello? A treat counts.", "누가 진짜 인사 때문에 뭘 내준 적이 있나요? 대접한 것도 칩니다."]
  },
  {
    id: 'umbrella',
    item: ["Indoor Rain Umbrella", "안쪽에만 비가 오는 우산"],
    pitch: ["For plants. You stay out of it.", "화분용입니다. 사람은 비켜 서세요."],
    questions: [
      [
        ["What's the longest your plants have been left alone?", "화분을 제일 오래 혼자 두신 게 며칠이에요?"],
        ["On your last trip, were plants all you could think about?", "지난번 여행 때 화분 생각만 나셨어요?"],
        ["I travel a lot. Plants always die on you, right?", "저도 여행을 자주 가서요. 그동안 화분은 꼭 시들죠?"],
        ["How long were your plants on their own last time?", "지난번엔 화분만 두고 며칠이나 비우셨어요?"]
      ],
      [
        ["How do your plants get watered when you're away?", "집 비울 때 화분 물은 어떻게 하세요?"],
        ["Is an umbrella for your plants worth any price?", "화분에 비 내려 주는 우산이면 얼마든 내시겠어요?"],
        ["Do you feel bad asking neighbors to water plants for free?", "화분 맡길 때 빈손이라 미안하세요?"],
        ["I feel bad for my plants. Who waters yours when you're away?", "제 화분한테 미안해서요. 집 비우면 누가 물을 주죠?"]
      ],
      [
        ["Are your plants home alone a lot?", "화분만 두고 집을 자주 비우세요?"],
        ["Plants have no hands. Will yours always need a sitter?", "화분은 손이 없어요. 언제든 봐 줄 사람이 있어야죠?"],
        ["Did your plants look greener, so you asked again?", "화분이 더 파릇해져서 또 맡기셨어요?"],
        ["I worry about plants. Will yours be home alone again?", "저는 화분이 걱정돼서요. 또 혼자 두실 일이 있어요?"]
      ]
    ],
    quotes: [
      [
        ["On my last trip, plants were all I could think about.", "지난번 여행 때 화분 생각만 났어요."],
        ["Plants always die on me.", "여행 간 동안 화분은 꼭 시들어요."]
      ],
      [
        ["An umbrella for my plants is worth any price.", "화분에 비 내려 주는 우산이면 얼마든 낼 거예요."],
        ["I feel bad asking neighbors to water plants for free.", "화분 맡길 때 빈손이라 미안해요."]
      ],
      [
        ["My plants will always need a sitter.", "화분은 언제든 봐 줄 사람이 있어야 해요."],
        ["My plants looked greener, so I asked again.", "화분이 더 파릇해져서 또 맡겼어요."]
      ]
    ],
    facts: [
      ["Ten days. My fern didn't get up when I came in.", "열흘이요. 고사리가 저를 보고도 안 일어나던데요."],
      ["It's a cactus. It prefers it when I'm out.", "선인장이에요. 제가 나가 있는 걸 더 좋아해요."],
      ["I paid the lady next door in pie. She reads them the news.", "옆집 할머니께 김치 한 통 드렸어요. 신문도 읽어 주신대요."],
      ["I left them in the bathtub. They had a better trip than me.", "욕조에 넣어 두고 갔어요. 저보다 잘 쉬었던데요."],
      ["Every month. The plants lean toward next door now.", "달마다요. 이젠 화분이 옆집 쪽으로 자라요."],
      ["I'm away all month. The tomatoes are done by the 30th.", "이번 달은 계속 비워요. 토마토는 월말이면 끝나요."],
      ["I did it once. After that I got plastic ones.", "한 번 그러고 나서 조화로 바꿨어요."]
    ],
    facts2: [
      ["A week. I touched the basil and got seasoning.", "일주일이요. 바질을 만졌더니 가루가 됐어요."],
      ["Not even a day. I work from home. They've seen enough of me.", "하루도 없어요. 집에서 일해서, 화분이 저를 지겨워해요."],
      ["I paid a student to water them. She sent a report card. The fern failed.", "학생한테 용돈을 주고 맡겼어요. 성적표가 왔는데, 고사리가 낙제래요."],
      ["I stacked them. Whatever the big one drips, the little ones drink.", "큰 화분을 위에, 작은 화분을 밑에 뒀어요. 알아서 나눠 마시던데요."],
      ["Every holiday. When I get back, they act like we've never met.", "연휴마다요. 다녀오면 화분이 저를 모르는 척해요."],
      ["Weekends, until the wedding on the 20th. Then the rented plants go back.", "20일 결혼식까지는 주말마다요. 끝나면 빌린 화분도 돌려줘요."],
      ["Just once. Now the plants come with me.", "한 번이요. 그다음부터는 화분도 데리고 다녀요."]
    ],
    challenges: [
      [
        ["Does anyone really leave a plant home alone?", "화분만 두고 집 비우는 사람이 있긴 해요?"],
        ["Water's free. Who's paid for watering?", "물은 공짜인데, 물 주는 값을 낸 사람이 있어요?"],
        ["Will anyone still want this next month?", "다음 달에도 누가 찾을까요?"]
      ],
      [
        ["Do plants really get left alone that long?", "화분을 진짜 그렇게 오래 혼자 둬요?"],
        ["Does anyone pay a plant sitter?", "화분 봐 달라고 뭘 내주는 사람이 있어요?"],
        ["If it's going to sell, why bring just one cartload?", "잘 팔릴 텐데 왜 한 수레만 떼 왔어요?"]
      ],
      [
        null,
        ["Why quit? I hear there's no way around paying.", "꼭 돈까지 써야 할 일이라던데, 접어요?"],
        ["What if someone wants one next month?", "다음 달에 하나 달라는 사람이 오면요?"]
      ]
    ],
    replies: {
      line: ["The fern took it personally.", "고사리가 많이 서운했네요."],
      ticket: ["So it needs a parasol.", "그럼 우산 말고 양산이 필요하네요."],
      paid: ["Plants with a payroll. All right, that counts.", "화분이 사람을 썼네요. 이건 쳐 드리죠."],
      free: ["You're competing with a bathtub.", "욕조가 벌써 그 일을 하네요."],
      regular: ["They've picked a side.", "화분 마음은 벌써 이사 갔네요."],
      gone: ["No rain in the forecast, then.", "그럼 비 소식은 없겠네요."]
    },
    replies2: {
      line: ["Straight from pot to spice rack.", "화분에서 양념이 바로 나오네요."],
      ticket: ["You're home all day. You're the umbrella.", "종일 집에 계시면 본인이 우산이네요."],
      free: ["The big pot's doing my job.", "큰 화분이 우산 노릇을 하네요."],
      regular: ["Nothing breaks the ice like rain.", "서먹할 땐 비라도 와야죠."],
      gone: ["Then there's nobody home to rain on.", "그럼 빈집에 비 올 일은 없겠네요."]
    },
    endings: [
      [
        ["It rains in your shop all day. The plants come in first.", "가게 안에 종일 비가 옵니다. 화분이 먼저 들어옵니다."],
        ["The umbrellas sold out. People with plants watch the sky.", "우산은 다 나갔고, 화분 든 손님들이 하늘만 봅니다."],
        ["It's only raining next door. Raining customers, too.", "옆집에만 비가 옵니다. 손님도 거기만 갑니다."]
      ],
      [
        ["The plants are fine. The rainy season is in your shop.", "화분은 다 괜찮고, 사장님 가게만 장마입니다."],
        ["Sold out. Something's sprouting in the empty cart.", "다 팔렸습니다. 빈 수레에 새싹이 났습니다."],
        ["Next door sold out, then folded. Umbrellas, that is.", "옆집은 다 팔고 접었습니다. 우산을요."]
      ],
      [
        ["It rained in the shop all month. You have mushrooms now.", "한 달 내내 가게에만 비가 왔습니다. 버섯이 났습니다."],
        ["Same cart. Same stock. New blisters.", "수레도 그대로, 물건도 그대로. 물집만 새로 생겼습니다."],
        ["Nothing happened. You still have your money.", "아무 일도 없었습니다. 돈도 그대로 있습니다."]
      ]
    ],
    duskHint: ["Has anyone actually paid to get a plant watered? Pie counts.", "누가 진짜 화분 물 주려고 뭘 내준 적이 있나요? 김치도 칩니다."]
  }
]

if (typeof module !== 'undefined') module.exports = { items }
