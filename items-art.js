// Draw on the town's pixel grid. At the stall each button has 22 pixels.
// Keep these two common sizes at native resolution so eyes and fingers stay sharp.
const itemArt = [shadow, yawns, shoes, lid, hat, umbrella]
const aqua = '#9af2ec', violet = '#9374cd', leaf = '#8ac951'
let beat = 0, idleTimer
function idle() {
  clearTimeout(idleTimer)
  if (motion.matches || document.hidden || document.querySelector('#book').open || g.phase==='end' && !visit) {
    beat = 0
    return
  }
  // Each new paint (including the customer's walk) postpones the idle pose.
  idleTimer = setTimeout(()=>{
    beat = (beat+1)%12
    paint()
  },180)
}
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',()=>{beat=0; paint()})
document.addEventListener('visibilitychange',idle)
document.querySelector('#book').addEventListener('close',idle)

function scaled(x,y,scale,draw) {
  ctx.save()
  ctx.translate(Math.round(x),Math.round(y))
  ctx.scale(scale,scale)
  draw()
  ctx.restore()
}

function drawItem(id,x,y,scale=1) {
  const display = scale===.85 || scale===.9
  scaled(x,y,scale>=.8 && scale<=1.05?1:scale/.85,()=>{
    if(display && y===85 && (scale===.85 || visit || g.decision===null || g.decision===0)) {
      box(-11,-30,22,30,'#332541')
      box(-10,-2,20,2,'#634362')
    }
    itemArt[id](display?beat:0)
  })
}

function shadow(t) {
  box(-10,-1,21,1,ink)
  panel(-9,-21,16,21,ink,violet)
  disk(-2,-18,8,violet)
  disk(-2,-18,7,ink)
  box(-7,-20,12,17,ink)
  box(-6,-23,7,2,'#65549a')
  box(-8,-21,3,5,'#65549a')
  for(const x of [-5,0]) box(x,-18,2,t===7?1:5,white)
  const up=t===3 || t===4?2:0
  box(6,-10-up,3,4,ink)
  panel(3,-16-up,8,8,white)
  box(6,-14-up,2,4,red)
  box(5,-13-up,1,1,red)
}

// A cork lifted by a long, slow yawn.
function yawns(t) {
  const lift = [4,4,3,2,1,0,0,0,1,2,3,4][t]
  panel(-7,-21,14,6,teal)
  panel(-10,-18,20,18,teal)
  panel(-9,-17,18,15,aqua,aqua)
  box(-6,-20,12,6,aqua)
  box(-8,-14,2,9,white)
  box(-6,-3,5,1,white)
  box(-6,-16,2,2,white)
  box(7,-13,1,10,'#56bfc9')
  for(const x of [-5,2]) {
    box(x,-14,4,2,ink)
    box(x-1,-15,1,2,ink)
    box(x,-11,3,1,'#ff9486')
  }
  disk(0,-7,2+Math.floor(lift/2),ink)
  box(-2,-6+Math.floor(lift/2),5,1,red)
  box(-1,-5+Math.floor(lift/2),3,1,'#ff9486')
  box(-4,-20-lift,8,lift,'#c9b4ea')
  box(-2,-20-lift,3,lift,white)
  panel(-9,-24-lift,18,5,honey)
  box(-7,-23-lift,14,1,butter)
  for(let x=-5;x<8;x+=4) box(x,-22-lift,2,2,wood)
}

function shoe(x,y) {
  panel(x,y-12,10,11,'#c66a39')
  panel(x+4,y-8,11,8,wood)
  box(x+2,y-8,6,5,'#c66a39')
  box(x+1,y-11,8,3,honey)
  box(x+2,y-11,6,2,ink)
  box(x+8,y-6,6,3,'#c66a39')
  box(x+10,y-6,3,1,butter)
  box(x+1,y-7,2,4,honey)
  for(const j of [0,2]) box(x+6+j,y-9+j,3,1,white)
  box(x+1,y-3,13,1,honey)
  box(x,y-2,6,2,ink)
  box(x+8,y-2,6,2,ink)
}

function shoes(t) {
  const step = [13,13,10,5,1,0,0,0,3,8,12,13][t]
  shoe(-11,-(13-step))
  shoe(-4,-step)
  const x=step===13?5:-10
  if(step===13 || !step) {
    box(x,-2,6,2,butter)
    box(x+1,-5,2,2,white)
    box(x+4,-8,2,3,butter)
  }
}

function pudding(x,y) {
  panel(x-7,y-10,15,10,honey)
  box(x-6,y-8,11,6,butter)
  box(x-5,y-7,2,4,white)
  panel(x-9,y-12,19,5,wood)
  box(x-7,y-11,13,1,honey)
}

function spoon(x,y) {
  for(let j=0;j<6;j++) box(x+Math.floor(j/2),y+2*j,2,3,aqua)
  disk(x,y,3,ink)
  disk(x,y,2,'#8ba8c5')
  box(x-1,y-1,2,2,white)
}

function lid(t) {
  const near = [3,3,2,1,0,0,0,0,1,2,3,3][t]
  pudding(-2,0)
  disk(-2,-16,9,ink)
  disk(-2,-16,8,'#ff8764')
  disk(-2,-15,7,red)
  for(const x of [-7,0]) {
    panel(x,-22,4,5,white,white)
    box(x+2,-21,2,3,ink)
  }
  disk(-2,-13,1+near,ink)
  if(near>=2) {
    box(-4,-14,5,1,white)
    box(-4,-12,5,2,'#ff7f79')
    box(-11,-25,2,3,butter)
    box(-8,-28,2,4,white)
    box(-4,-27,1,2,butter)
  }
  spoon(8-near,-25+near)
}

// Three poses. Tilt the fingertips further than the cuff.
function hat(t) {
  panel(-11,-5,22,5,'#b5643a')
  panel(-8,-12,16,10,'#b5643a')
  box(-6,-11,11,2,honey)
  box(-2,-12,5,2,ink)
  box(-7,-7,14,3,'#ed4647')
  box(-5,-7,3,3,butter)
  box(-9,-3,18,1,honey)
  const wave = [1,1,0,-1,-1,0,1,1,0,-1,0,0][t]
  for(let i=0;i<6;i++) {
    const x=wave*Math.floor(i/2)+(i%2?0:-2)
    box(x-2,-13-i,7,1,ink)
    box(x-1,-13-i,5,1,i%2?aqua:violet)
  }
  // Move the upper rows as whole pixels, keeping the cuff on the spring.
  const glove = [
    '.....##...',
    '..##.##.##',
    '..##.##.##',
    '..##.##.##',
    '...#######',
    '##.#######',
    '##########',
    '.########.',
    '..#######.',
    '...#####..'
  ]
  for(const edge of [1,0]) for(let i=0;i<glove.length;i++) {
    const x=wave*(2+Math.floor((9-i)/3))-5
    for(let j=0;j<glove[i].length;j++) if(glove[i][j]==='#') {
      box(x+j-edge,-29+i-edge,1+2*edge,1+2*edge,edge?ink:white)
    }
  }
  panel(-4+2*wave,-20,8,4,aqua)
  for(const x of [-10,9]) box(x,-24,1,4,butter)
}

function plant(x,y) {
  box(x-1,y-12,3,9,dark)
  for(const s of [-1,1]) {
    disk(x+s*4,y-10,3,ink)
    disk(x+s*4,y-10,2,leaf)
    box(x+s*5-1,y-12,3,1,butter)
    box(x+s*2-1,y-9,3,2,'#4aa75e')
  }
  panel(x-4,y-6,9,6,red)
  panel(x-6,y-7,13,4,honey)
  box(x-3,y-3,2,2,butter)
}

function umbrella(t) {
  box(8,-21,2,18,butter)
  box(5,-4,4,2,honey)
  box(5,-6,2,3,honey)
  box(-1,-29,2,4,ink)
  for(let j=0;j<7;j++) {
    const w = [4,7,9,10,11,11,11][j]
    box(-w,-27+j,w*2,1,ink)
    box(-w+1,-27+j,w*2-2,1,violet)
    box(-2-Math.floor(j/2),-27+j,4+j,1,'#ecb2fc')
  }
  for(const x of [-11,-4,4]) {
    box(x,-21,7,2,'#6544aa')
    box(x+1,-21,5,1,violet)
  }
  for(const [x,r] of [[-6,2],[-2,3],[3,2]]) {
    disk(x,-18,r,ink)
    disk(x,-18,r-1,'#7184af')
    box(x-1,-19,2,1,'#a2b6d6')
  }
  plant(-2,0)
  for(const x of [-6,-2,3]) box(x,-15+(t+2*x+12)%4,2,2,'#52eaff')
}

function purse(x,y) {
  disk(x,y-10,11,ink)
  disk(x,y-10,10,red)
  disk(x,y-9,8,'#ae3446')
  panel(x-11,y-19,23,5,honey)
  for(const dx of [-3,3]) disk(x+dx,y-20,3,butter)
  disk(x,y-9,6,wood)
  disk(x,y-9,5,honey)
  box(x-3,y-12,2,5,butter)
  box(x,y-12,2,7,wood)
  star(x+9,y-19,white)
}

function doze(x,y,skin='#ffbe82') {
  box(x-8,y-24,15,4,skin)
  for(const dx of [-7,1]) box(x+dx,y-21,5,1,ink)
  disk(x,y-19,2,ink)
  for(const [a,b,r] of [[5,-18,2],[11,-22,3],[16,-30,5]]) {
    disk(x+a,y+b,r,white)
    disk(x+a,y+b,r-1,aqua)
    box(x+a-1,y+b-1,2,1,white)
  }
}

function wearing(x,y,id) {
  person(x,y,id)
  drawItem(4,x,y-31)
}

function shod(x,y) {
  person(x,y,3)
  shoe(x-12,y)
  shoe(x+2,y-3)
}

// Yesterday's souvenir fits between the stall and the lamp, x=46..90.
function drawTrace(last) {
  idle()
  const board=document.querySelector('#board')
  board.hidden = !last || last[2]!==0 || last[1]===0
  // While packing up at night the owner has no counter. Put the sample in hand.
  if(g.decision===2 && g.phase!=='end') {
    panel(-57,95,19,4,honey)
    drawItem(g.item,-50,95,.9)
  }
  if(!last) return
  const [item,truth,decision]=last
  box(49,105,38,2,'#54243e55')
  if(decision===0 && truth!==0) {
    for(const x of [50,82]) {
      panel(x,69,5,37,wood)
      box(x+1,85,1,20,honey)
    }
    panel(46,64,45,22,wood)
    panel(48,66,41,18,butter,white)
    for(const x of [49,86]) box(x,67,2,2,wood)
    board.textContent=stamps.rent[0][lang]
    board.style.left=(50+6800/canvas.width)+'%'
    board.style.width=(4100/canvas.width)+'%'
  } else if(decision===0) {
    person(60,101,1)
    person(77,106,2)
    panel(50,87,12,11,white)
    box(53,90,6,2,red)
    box(53,94,4,1,wood)
  } else if(decision===1) {
    if(truth===0) person(78,103,1)
    const x=truth===0?62:68
    for(const i of [-10,10]) {
      disk(x+i,100,6,ink)
      disk(x+i,100,4,honey)
      disk(x+i,100,2,wood)
    }
    panel(x-16,85,32,13,wood)
    panel(x-17,84,34,5,honey)
    box(x-14,85,28,2,butter)
    box(x-13,91,26,2,'#be6941')
    if(truth===2) for(const dx of [-8,8]) drawItem(item,x+dx,84,.63)
    if(truth===1) star(x-10,82,white)
    if(truth===0) panel(67,78,7,9,white)
  } else if(truth===2) {
    purse(68,106)
  } else if(item===4) wearing(67,106,3)
  else if(item===2) shod(66,106)
  else {
    person(60,106,3)
    drawItem(item,78,item===0?106:99,.8)
    if(item!==0) panel(67,92,6,5,'#ffcf9a')
  }
}

function pigeon(x,y) {
  box(x-3,y-3,9,3,wood)
  panel(x-5,y-9,13,8,'#807492')
  box(x-7,y-8,9,4,'#b4aacc')
  panel(x+2,y-14,7,9,dark)
  box(x+5,y-12,2,2,white)
  box(x+8,y-10,4,2,honey)
}

function noise(x,y) {
  for(let i=0;i<4;i++) {
    box(x+i*2,y-i*2,3,3,butter)
    box(x+i*2,y+i*2+5,3,3,red)
  }
  box(x+4,y+2,8,2,white)
}

function rain(x,y,w,h) {
  for(let i=0;i<w;i+=5) {
    for(let j=i*7%11;j<h-4;j+=11) box(x+i,y+j,2,5,'#65e8ff')
  }
  box(x-2,y+h,w+3,3,'#519cb2')
  for(let i=4;i<w;i+=12) box(x+i,y+h,5,1,white)
}

function wave(x,y) {
  panel(x-16,y-21,6,12,red)
  panel(x-19,y-28,10,11,'#ffca8f')
  for(let i=0;i<3;i++) box(x-18+i*3,y-30+i%2,2,4,'#ffca8f')
  box(x-22,y-31,2,5,butter)
  box(x-14,y-36,2,4,white)
}

function eat(x,y) {
  pudding(x-6,y-8)
  spoon(x+6,y-18)
  disk(x+1,y-19,2,ink)
}

// Next door has a smaller, green awning. Leave the packed stall visible at left.
function nextDoor(item,steady) {
  panel(27,56,62,51,wood)
  panel(31,61,54,39,dark)
  for(let i=0;i<7;i++) panel(23+i*10,50,11,16,i%2?white:teal)
  if(item===4 && steady) drawItem(4,58,94,1.22)
  else {
    person(58,105,3)
    if(steady) {
      drawItem(item,39,96)
      if(item===0) {
        panel(67,80,12,15,white)
        for(const y of [83,87,91]) box(69,y,8,2,teal)
      }
      if(item===3) noise(74,71)
      if(item===5) rain(30,65,55,30)
    } else {
      if(item===1) doze(58,105,'#ffd399')
      if(item===3) eat(58,105)
      if(item===4) wave(58,105)
      if(item===5) {
        for(let j=0;j<10;j++) box(34+Math.floor(j/3),68+j*3,11-Math.floor(j/3)*2,3,j%2?violet:'#c39ff4')
        box(38,62,3,7,butter)
      }
    }
  }
  panel(25,95,66,14,honey)
  box(28,97,60,2,butter)
  if(steady && item!==4) {
    person(10,110,1)
    if(item===1) doze(10,110,'#ffcf9a')
    else person(-8,114,2)
    if(item===2) noise(74,71)
  }
  if(!steady && item===0) {
    for(let i=0;i<8;i++) box(12+i*4,108+i*7%6,2,2,butter)
    pigeon(8,110)
    pigeon(24,115)
  }
  if(!steady && item===2) shod(17,113)
}

function shopStreet(item,truth) {
  if(truth===0) {
    if(item===0) {
      drawItem(0,33,111,1.15)
      for(let i=0;i<3;i++) person(54+i*19,108-i*3,i+1)
    }
    if(item===1) {
      for(let i=0;i<3;i++) person(29+i*23,104,i+1)
      panel(15,94,74,17,'#be4960')
      panel(20,94,64,9,'#ff9677')
      for(const x of [12,79]) panel(x,87,13,24,red)
      drawItem(1,54,114,.73)
    }
    if(item===2) {
      person(47,105,2)
      for(const [x,y] of [[20,102],[39,115],[72,111]]) drawItem(2,x,y,1)
      noise(86,86)
    }
    if(item===3) {
      person(20,106,1)
      for(const x of [44,70]) drawItem(3,x,110,1.05)
      noise(80,84)
      noise(51,67)
    }
    if(item===4) {
      wearing(37,108,2)
      wearing(66,112,3)
      person(92,104,1)
      wave(92,104)
    }
    if(item===5) {
      rain(-72,55,83,52)
      person(83,108,2)
      for(const i of [0,1,2]) scaled(18+i*23,113-i*3,1.4,()=>plant(0,0))
      drawItem(5,36,94,1)
    }
  } else if(item===0 && truth===2) {
    // The owner has stepped out. Close the serving hatch behind them.
    panel(-76,55,65,30,dark)
    for(let i=0;i<4;i++) drawItem(0,-67+i*15,84,.64)
    for(const x of [25,79]) {
      panel(x,87,5,23,wood)
      disk(x+2,86,4,honey)
    }
    for(let i=0;i<54;i++) box(27+i,87+Math.round(7*Math.sin(i/17)),1,3,red)
    person(48,111,0)
  } else if(item===0) {
    for(const i of [0,1,2]) drawItem(0,-6+i*10,107-i%2*7,.8)
    pigeon(67,111)
  } else if(item===1) {
    disk(-26,77,4,ink)
    box(-28,78,5,2,red)
    for(const x of [-32,-24]) box(x,72,5,2,ink)
    if(truth===1) drawItem(1,8,109,1.25)
    else noise(-14,69)
  } else if(item===2) {
    if(truth===2) {
      panel(-7,55,24,52,ink)
      panel(8,56,10,50,teal)
      disk(10,83,2,butter)
      person(51,108,3)
      panel(36,92,10,13,white)
    }
    for(const x of truth===1?[-56,-25,11]:[6]) drawItem(2,x,113,1.1)
  } else if(item===3) {
    if(truth===2) eat(-27,96)
    else scaled(36,109,2,()=>pudding(0,0))
    noise(-17,61)
    noise(-13,86)
  } else if(item===4 && truth===2) {
    panel(25,44,45,65,wood)
    panel(28,47,39,59,aqua)
    person(47,105,0)
    wave(47,105)
    wave(-27,96)
    box(32,51,3,15,white)
    box(37,51,2,7,white)
  } else if(item===4) {
    for(const x of [-62,-36,-10]) drawItem(4,x,111,.98)
  } else {
    rain(-76,55,93,54)
    for(const x of [-62,-26,6]) {
      if(truth===1) scaled(x+88,112,1.5,()=>plant(0,0))
      else {
        panel(x-4,99,9,14,white)
        panel(x-10,92,21,12,red)
        panel(x-6,89,13,9,red,red)
        box(x-6,97,4,3,white)
        box(x,92,4,4,white)
      }
    }
  }
}

function cartStreet(item,truth) {
  if(truth===2) {
    // The cart and its stock came back. One very sore foot.
    panel(19,79,21,19,teal)
    box(20,86,19,4,white)
    panel(19,96,44,15,'#ffb383')
    panel(19,91,21,19,'#ffb383')
    box(30,97,14,13,'#ffb383')
    for(const x of [52,57]) box(x,97,1,5,wood)
    panel(38,96,14,9,white)
    box(43,97,4,7,red)
    box(40,99,10,3,red)
    noise(60,85)
  } else if(truth===0) {
    if(item===0 || item===1) {
      for(let i=0;i<3;i++) person(28+i*23,108+i%2*4,i+1)
      if(item===1) doze(28,108,'#ffcf9a')
    } else if(item===2) {
      person(26,111,2)
      panel(6,87,13,7,'#b96e52')
      noise(1,72)
    } else if(item===3) {
      person(32,108,1)
      spoon(17,86)
      panel(43,95,20,14,aqua)
      box(45,97,16,2,white)
      box(48,105,9,2,wood)
    } else {
      for(const x of [34,70]) {
        person(x,109,x===34?1:2)
        if(item===4) wave(x,109)
        else {
          for(const a of [-7,1]) {
            box(x+a,84,4,5,white)
            box(x+a+1,84,2,2,ink)
          }
          scaled(x,107,1.2,()=>plant(0,0))
        }
      }
    }
  } else if(item===0) {
    for(const i of [0,1,2]) pigeon(29+i*19,108+i%2*6)
  } else if(item===1) {
    doze(-21,96)
    drawItem(1,30,110,1.25)
  } else if(item===2) {
    scaled(20,110,1,()=>{
      ctx.scale(-1,1)
      shoes(0)
    })
    box(43,105,17,2,white)
    box(45,99,9,2,butter)
    box(56,94,18,2,white)
  } else if(item===3) {
    person(59,108,1)
    drawItem(3,42,110,1.12)
    pigeon(-48,85)
  } else if(item===4) {
    wearing(51,110,2)
    noise(62,62)
  } else {
    // A fern, finally on its feet.
    scaled(47,111,2,()=>plant(0,0))
    for(const s of [-1,1]) for(let i=0;i<5;i++) {
      const x=47+s*i*3, y=84-i*5
      box(x-2,y-3,5,8,dark)
      box(x-5,y-3,10,4,leaf)
      box(x-2,y-2,4,3,teal)
    }
    star(22,74,butter)
    star(69,60,white)
  }
}

// The book crops to x=-78..101 and y=28..115. Use the same tableau there.
function drawWednesday({item,truth,decision}) {
  if(decision===0) shopStreet(item,truth)
  else if(decision===1) cartStreet(item,truth)
  else if(truth!==2) nextDoor(item,truth===0)
  else {
    panel(10,60,52,49,wood)
    panel(12,62,48,45,honey)
    for(const x of [14,54]) box(x,64,4,41,wood)
    box(11,81,50,6,wood)
    panel(17,65,38,39,'#393455',butter)
    for(const x of [20,50]) for(const y of [68,99]) box(x,y,2,2,honey)
    drawItem(item,36,101,1.08)
    scaled(77,110,1.35,()=>purse(0,0))
  }
}
