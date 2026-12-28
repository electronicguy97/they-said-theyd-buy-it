// The scene is drawn on an integer grid. Keep the counter and speakers in
// the central 224 pixels, and extend the town to both sides on wide screens.
const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d')
const ink = '#302440', wood = '#904333', honey = '#eb9952', butter = '#ffdc86'
const red = '#dc4947', white = '#fff2ce', teal = '#248988', dark = '#1b505e'
function box(x, y, w, h, color) {
  ctx.fillStyle = color
  ctx.fillRect(x, y, w, h)
}
function panel(x, y, w, h, color, border = ink) {
  box(x+1,y,w-2,h,border)
  box(x,y+1,w,h-2,border)
  box(x+1,y+1,w-2,h-2,color)
}
function disk(x,y,r,c) {
  for (let j=-r; j<=r; j++) {
    const dx = Math.round(Math.sqrt(r*r-j*j))
    box(x-dx,y+j,dx*2+1,1,c)
  }
}
function star(x,y,c) {
  box(x-2,y,5,1,c)
  box(x,y-2,1,5,c)
  box(x,y,1,1,white)
}
function cloud(x,y,c) {
  for (const [a,b,r] of [[0,0,5],[7,-4,7],[15,-2,5],[21,1,3]]) disk(x+a,y+b,r,c)
  box(x-8,y+2,36,3,c)
  box(x-13,y+4,5,1,c)
}
function tree(x,y,night) {
  const leaves = night ? ['#222741','#273b57','#315767'] : ['#225463','#2e8370','#7fba65']
  box(x-2,y,5,37,ink)
  box(x-1,y,2,37,wood)
  for (const [a,b,r] of [[-9,4,8],[9,5,9],[0,-5,12],[0,7,9]]) {
    disk(x+a,y+b,r,leaves[0])
    disk(x+a,y+b-3,r-1,leaves[1])
    disk(x+a-2,y+b-6,r-4,leaves[2])
    box(x+a+3,y+b-6,3,2,leaves[2])
  }
}
function town(width, time, retry) {
  const night = time === 3
  const [top, middle, low, far, near, street] = [
    ['#61c7d6','#a1e4dc','#fff0bf','#8bbdb4','#596f83','#f2b36e'],
    ['#409ede','#77d5ed','#ffecbd','#78b6c6','#526e88','#edac6d'],
    ['#955eab','#f98475','#ffcf77','#be737b','#724765','#c37059'],
    ['#191c42','#353974','#92568b','#453b69','#292440','#584060'],
    ['#67b8d7','#a2dee2','#ffe8ba','#8fb7ba','#536c7b','#e3a56a']
  ][time]
  const half = Math.ceil(width/2)
  const sky = ctx.createLinearGradient(0,0,0,88)
  sky.addColorStop(0,top)
  sky.addColorStop(.5,middle)
  sky.addColorStop(1,low)
  box(-half,0,width,124,sky)
  if (night) {
    for(let i=0; i<width/5; i++) {
      const x = i*137%width-half, y = (i*i*13+i*31)%65
      if (i%7) box(x,y,1,1,butter)
      else star(x,y,white)
    }
    disk(77,32,10,white)
    disk(81,29,9,'#353974')
  } else {
    const y = [42,27,66,0,37][time] + (retry && time < 3 ? 11 : 0)
    const x = time === 0 ? -82 : 79
    disk(x,y,16,'#fff9af44')
    disk(x,y,12,'#ffe692')
    disk(x,y,10,'#fffcc8')
    for(let i=-5; i<=5; i++) {
      cloud(i*83-43,39+(i*i*7)%24,time===2?'#ffb185':'#fff9dd')
      cloud(i*83-7,62+(i*i*11)%10,time===2?'#ff9a78':'#ffedc9')
    }
  }
  for (let x=-half;x<half;x++) {
    const h = Math.round(19+7*Math.sin(x/29)+4*Math.cos(x/13))
    box(x,91-h,1,h,far)
  }
  for (let i=-22;i<=22;i++) {
    const x=i*18, y=74+i*i*7%13
    box(x,y,17,22,near)
    box(x+3,y-3,10,4,near)
    box(x+5,y-7,2,6,near)
    for(let j=0;j<3;j++) box(x+3+5*j,y+3,2,4,night?butter:low)
  }
  box(-half,91,width,7,night?dark:teal)
  box(-half,98,width,26,street)
  for (let i=-30;i<=30;i++) {
    box(i*15,90,2,10,near)
    box(i*15,92,15,1,near)
    box(i*15,96,15,1,near)
    for(let j=0;j<4;j++) box(17*i+7*(j%2),100+j*6,10+j,1,'#421f3938')
  }
  for(const side of [-1,1]) {
    ctx.save()
    ctx.scale(side,1)
    for (let i=0; i<5; i++) {
      const x=147+i*48, y=(side>0?39:47)+(i*i*11+(side>0?i*7:0))%23
      const right=side>0, wall=right?(i%2?'#d9c9a0':'#b9c9a4'):(i%2?'#eda768':'#fad389')
      box(x,y,47,56,night?'#463458':wall)
      box(x-2,y-4,51,7,night?near:wood)
      if(!right) box(x+2,y-7,43,4,night?near:red)
      else { box(x+31,y-15,7,12,night?near:wood); box(x+30,y-17,9,3,ink) }
      for (let j=0;j<(right?2:3);j++) {
        const wide=right?19:13
        panel(x+(right?8:6)+j*wide,y+7,right?12:9,14,night?(right&&j?near:butter):teal,near)
        box(x+(right?13:10)+j*wide,y+7,1,14,near)
      }
      box(x+13,84,23,18,near)
      if(!right||i%2) for(let j=0;j<7;j++) box(x+j*7,78,7,7,j%2?(night?wood:right?teal:red):white)
    }
    if(side<0) tree(147,67,night)
    tree(side<0?117:134,69,night)
    // Lanterns and a sagging string of festival flags.
    for (let i=0; i<90; i++) {
      const y=14+Math.round(13*Math.sin(i/29))
      box(95+i,y,1,1,ink)
      if (i%11===0) for(let j=0;j<4;j++) box(92+i+j,y+1+j*2,7-j*2,2,[red,butter,teal][i%3])
    }
    box(94,67,3,35,ink)
    box(92,98,7,5,ink)
    panel(90,56,11,14,night?butter:white)
    box(88,54,15,3,ink)
    box(93,51,5,3,ink)
    box(95,58,1,11,wood)
    if(night) disk(95,63,16,'#ffc44933')
    if(width>300) {
      tree(half-12,72,night)
      panel(half-39,108,46,12,wood)
      for(let j=0;j<12;j++) {
        const x=half-39+j*4, y=102+j*j%7
        disk(x,y,5,night?dark:teal)
        disk(x,y-2,2,j%2?red:butter)
      }
    }
    ctx.restore()
  }
}

function person(x,foot,id) {
  const skin = ['#ffbe82','#ffcf9a','#b96e52','#ffd399'][id]
  const coat = [teal,red,'#5e53a2','#e8942c'][id]
  const hair = [ink,'#793641',ink,'#e1d4b6'][id]
  const y = foot - 34
  box(x-9,foot-2,18,3,'#40223e55')
  for(const s of [-1,1]) {
    box(x+s*4-2,foot-8,5,7,ink)
    box(x+s*4-3,foot-3,7,3,ink)
    box(x+s*4-2,foot-3,4,1,white)
  }
  panel(x-8,y+16,17,12,coat)
  box(x-5,y+18,3,9,white)
  box(x+3,y+18,2,9,white)
  box(x-6,y+22,13,5,white)
  box(x-1,y+23,5,3,honey)
  for(const s of [-1,1]) panel(x+s*8-2,y+21,5,5,skin)
  panel(x-10,y+1,21,17,hair)
  panel(x-9,y+5,19,13,skin)
  box(x-7,y+17,15,2,ink)
  box(x-7,y+16,15,1,skin)
  box(x-8,y+4,17,3,hair)
  box(x+5,y+6,4,5,hair)
  box(x-7,y+6,4,2,hair)
  const look = id ? -2 : 1
  for(const s of [-1,1]) {
    box(x+look+s*4-1,y+10,2,3,ink)
    box(x+s*6-1,y+13,3,1,'#d86457')
  }
  box(x+look-1,y+14,3,1,ink)
  if(id===0) {
    panel(x-10,y-2,20,7,red)
    box(x-9,y,18,2,white)
    box(x+9,y+1,4,4,red)
    box(x+11,y+5,3,4,red)
    box(x-6,y+18,13,2,red)
  } else if(id===1) {
    panel(x-10,y-4,20,8,butter)
    box(x-13,y+2,27,3,ink)
    box(x-12,y+2,25,2,honey)
    box(x-9,y,18,2,red)
    box(x+8,y+11,4,8,hair)
  } else if(id===2) {
    for(let i=-1;i<=1;i++) disk(x+i*6,y+2,6,ink)
    box(x-6,y,4,2,'#674567')
    panel(x+5,y+19,7,11,'#aa653e')
    box(x-14,y+18,6,8,white)
    box(x-15,y+18,8,2,ink)
  } else {
    disk(x+7,y,6,ink)
    disk(x+7,y,5,hair)
    box(x-9,y+9,18,1,ink)
    for(const i of [-9,-1]) panel(x+i,y+9,7,5,dark)
  }
}

function awning(x,y,w) {
  panel(x-1,y-2,w+2,14,wood)
  for(let j=0;j<w;j+=9) {
    const alt = j%2
    box(x+j,y,9,9,alt?white:red)
    box(x+j,y+8,9,4,alt?butter:'#b63840')
    box(x+j+1,y+12,7,2,ink)
    box(x+j+1,y+11,7,2,alt?butter:'#b63840')
  }
  box(x,y,w,2,'#ffefa14d')
}

function stall(x, form, end, truth, g, drop) {
  if(form===2) {
    for(let i=0;i<3;i++) box(x-32+i*22,108,14,2,'#46234555')
    person(x,108,0)
    panel(x+10,97,14,12,wood)
    box(x+12,100,10,3,honey)
    return
  }
  const cart = form===1, shop = form===0
  const w=cart?54:shop?108:90, l=x-w/2
  box(l-5,108,w+10,3,'#46234566')
  if(!cart) {
    panel(l+4,37,w-8,70,shop?'#ae5a49':wood)
    panel(l+8,54,w-16,39,shop?dark:'#532d41')
    for (let j=0;j<3;j++) {
      box(l+10,65+j*9,w-20,2,wood)
      for(let i=0;i<7;i++) {
        const h = 4+i*j%4
        box(l+11+i*9,65+j*9-h,7,h,i%2?teal:honey)
      }
    }
    if(shop) {
      for(let j=0;j<13;j++) {
        box(l+j*3,36-j*2,w-j*6,2,j%2?wood:red)
      }
      box(l+34,10,w-68,3,ink)
      panel(l+39,6,30,6,wood)
      for (const offset of [-8,0,8]) star(x+offset,9,butter)
      panel(l+w-31,51,27,58,wood)
      panel(l+w-28,56,20,32,teal)
      box(l+w-18,56,2,31,ink)
      box(l+w-27,72,19,2,ink)
      box(l+w-27,90,3,3,butter)
      box(l+w-17,24,8,17,wood)
    }
    awning(l,41,w)
    panel(l+3,22,w-6,19,wood)
    panel(l+5,24,w-10,15,butter,white)
    for (const a of [l+7,l+w-9]) box(a,30,2,2,wood)
    for (const a of [l+2,l+w-6]) {
      panel(a,54,5,55,honey)
      box(a+1,58,1,47,butter)
      if(shop) {
        disk(a+2,59,5,wood)
        disk(a+2,59,4,butter)
        box(a+1,57,2,4,white)
      }
    }
  }
  const counter = shop? w-33 : w
  if(cart) {
    for(const dx of [-18,18]) {
      disk(x+dx,103,8,ink)
      disk(x+dx,103,5,honey)
      disk(x+dx,103,3,wood)
    }
    panel(x+25,86,16,4,honey)
  }
  person(l+counter-17,96,0)
  panel(l+2,88,counter-4,cart?12:21,wood)
  for(let j=0;j<(cart?1:3);j++) box(l+4,91+5*j,counter-8,4,'#b6613e')
  panel(l,85,counter,6,honey)
  box(l+2,86,counter-4,2,butter)
  if(!cart) {
    panel(l+counter/2-14,94,28,12,teal)
    for(const dx of [-8,0,8]) star(l+counter/2+dx,99,butter)
  }
  if(end && (truth===2 || shop && truth===1)) {
    for(let i=0;i<5;i++) drawItem(g.item,l+10+i*7,85-i%2*6,.65)
  } else if (g.phase==='morning') {
    g.stall.forEach(([id],i)=>drawItem(id,l+13+i*22,85,.85))
  } else if (!end || shop) {
    drawItem(g.item,l+counter/2-(cart?18:10),85-drop,.9)
    star(l+counter/2-26,70,butter)
    star(l+counter/2,61,white)
  }
}

function machine(x,answers) {
  panel(x-22,55,45,55,red)
  box(x-20,57,40,3,'#ff9971')
  for (const dx of [-16,16]) {
    panel(x+dx-5,104,11,7,dark)
    panel(x+dx-3,51,7,6,'#70989a')
  }
  panel(x-18,62,37,16,ink)
  for(const dx of [-7,6]) {
    box(x+dx-1,66,4,7,'#64edc7')
    box(x+dx-2,66,6,2,white)
  }
  for(let j=0;j<2;j++) {
    const on = answers[j]?.result==='lock'
    disk(x-6+j*12,53,5,ink)
    disk(x-6+j*12,53,4,on?'#6cfc93':wood)
    if(on) star(x-6+j*12,53,white)
  }
  panel(x-18,80,37,15,dark)
  box(x-16,84,33,8,ink)
  for(let i=-15; i<16;i+=5) {
    box(x+i,83,4,3,white)
    box(x+i+1,86,2,1,white)
  }
  box(x-12,90,24,13,white)
  for(let i=-11;i<=10;i+=4) box(x+i,103,2,2,white)
  box(x-9,94,18,2,wood)
  box(x-9,98,11,1,wood)
  for(let j=0;j<4;j++) box(x-24-j*2,80+j,4,6,ink)
  panel(x-35,83,9,9,butter)
}

// last is what yesterday left behind: [item, truth, decision] or null.
function drawMarket(g,time,arrive,drop,last) {
  const width=Math.round(124*canvas.clientWidth/canvas.clientHeight)
  canvas.width=width
  canvas.height=124
  ctx.translate(Math.ceil(width/2),0)
  town(width,time,g.retry)
  const end = time===4
  const x = time===0?0:time===2?-9:-31
  drawTrace(last)
  stall(x,g.decision,end,g.truth,g,drop)
  const sign=document.querySelector('#sign')
  sign.hidden = g.decision===1 || g.decision===2 || !!document.querySelector('.scrap')
  sign.style.left=(50+100*x/width)+'%'
  sign.style.width=(100*(g.decision===0?89:72)/width)+'%'
  sign.textContent=title[lang]
  if(time===1) person(38+arrive,109,g.turn+1)
  if(time===3) machine(47,g.answers)
  if(end) drawWednesday(g)
}
