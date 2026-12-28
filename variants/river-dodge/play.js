const {river,layout,poolSize}=require('./rules.js')

// One sheet for the river, both scrolling banks, boat, projectiles and wake.
function paint(c){
  function rect(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function circle(color,x,y,r){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
  }
  function polygon(color,...p){
    c.fillStyle=color;c.beginPath();c.moveTo(p[0],p[1])
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
    c.closePath();c.fill()
  }
  const water=c.createLinearGradient(0,0,0,300)
  for(const [y,color] of [[0,'#48458a'],[.13,'#3c357a'],[.44,'#182a61'],[.72,'#123e6c'],[1,'#186e87']])
    water.addColorStop(y,color)
  rect(water,0,0,40,300)
  const sky=c.createLinearGradient(0,0,0,112)
  sky.addColorStop(0,'#191445');sky.addColorStop(.52,'#8a5283');sky.addColorStop(1,'#ffc185')
  rect(sky,48,0,456,112)
  for(let i=0;i<51;i++)circle('#ffe8b7aa',52+i*161%446,4+i*i*19%68,i%3===0?1.6:.8)
  for(let i=3;i>0;i--)circle('#ffbd7e32',459,306,25+6*i)
  circle('#ffe9bb',459,306,25)
  for(let layer=0;layer<2;layer++){
    c.fillStyle=layer?'#25245a':'#714377'
    c.beginPath();c.moveTo(48,112)
    for(let i=0;i<=456;i+=3)c.lineTo(48+i,78+layer*17+9*Math.sin(i*.055+layer)+3*Math.sin(i*.21))
    c.lineTo(504,112);c.fill()
  }
  // Repeating lantern houses with roof ridges above a warm reflection.
  for(let i=0;i<10;i++){
    const x=72+45*i,y=76+i*7%18
    rect('#161c47',x-13,y+5,26,106-y)
    polygon('#191d45',x,y-5,x+17,y+6,x+21,y+3,x+18,y+9,x-18,y+9,x-21,y+3,x-17,y+6)
    for(let j=-1;j<=1;j++)rect('#ffb066',x-2+j*7,y+12,4,6)
    rect('#fc94667a',x-7,114,14,2);rect('#ffc76e7a',x-3,118,10,2)
  }
  // The near shore repeats independently of the distant town.
  rect('#0d173e',48,175,456,43)
  for(let i=0;i<45;i++){
    const x=56+i*10,y=166+Math.sin(i*.83)*7
    circle('#103258',x,y+7,13)
    circle('#101e4b',x,y+12,14)
    polygon('#144366',x,y+11,x-4,y-11,x+4,y+5,x+12,y-5,x+5,y+14)
    if(i%6===1){
      rect('#171835',x-2,y-22,4,36)
      circle('#ff825c4a',x,y-17,11);circle('#ff885a',x,y-17,6);circle('#ffe497',x,y-17,3.5)
    }
  }
  // Two animation frames. The cyan center is the vulnerable part of the boat.
  for(let frame=0;frame<2;frame++){
    const x=109+112*frame,y=285,b=frame?36:42
    polygon('#ff9949',x-46,y-b,x+50,y,x-46,y+b,x-25,y)
    polygon('#fff1cf',x-46,y-b,x+50,y,x-16,y-6)
    polygon('#ffdc8e',x-46,y+b,x+50,y,x-16,y+6)
    polygon('#e95556',x-25,y,x-16,y+6,x-46,y+b)
    circle('#122653',x,y,15);circle('#56ffe3',x,y,12);circle('#f8ffff',x-2,y-2,6)
  }
  for(let i=0;i<2;i++){
    const x=314+i*72
    circle('#ff556533',x,274,31);circle('#ff62514c',x,274,24)
    circle(i?'#ff5678':'#ff8748',x,274,16)
    circle('#fff0a0',x,274,10);circle('#fffdec',x+2,272,6)
  }
  circle('#8df7ed',460,239,11)
}

module.exports=function create(v){
  const {P,renderer}=require('./renderer.js')(v)
  const scene=new P.Container(),town=new P.Container(),shore=new P.Container()
  const sheet=P.settings.ADAPTER.createCanvas(512,352)
  paint(sheet.getContext('2d'))
  const base=new P.BaseTexture(new P.CanvasResource(sheet))
  v.onDispose(()=>{scene.destroy({children:true});base.destroy()})
  const texture=(x,y,w,h)=>new P.Texture(base,new P.Rectangle(x,y,w,h))
  function add(parent,t,center=false){
    const s=new P.Sprite(t)
    if(center)s.anchor.set(.5)
    parent.addChild(s)
    return s
  }
  const water=add(scene,texture(2,0,35,300))
  scene.addChild(town,shore)
  const layers=[[town,texture(48,0,456,122),.02],[shore,texture(48,124,456,94),.12]].map(([parent,tex,speed])=>
    ({items:Array.from({length:5},()=>add(parent,tex)),speed}))
  const moon=add(scene,texture(415,262,88,88),true)
  const bead=texture(444,223,32,32)
  const streaks=Array.from({length:50},()=>add(scene,bead,true))
  const wake=Array.from({length:10},()=>add(scene,bead,true))
  const frames=[texture(53,229,112,112),texture(165,229,112,112)]
  const hero=add(scene,frames[0],true)
  const bullets=[texture(282,242,64,64),texture(354,242,64,64)]
  const pool=Array.from({length:poolSize},()=>add(scene,bullets[0],true))
  let game,visible=0
  function reset(){game=river(v.options.gameplay,v.options.seconds,Math.random()<.5)}
  function update(){
    const m=layout(v)
    game.advance(Math.round(v.time*1000),v.down?v.x:game.x,v.down?(v.y*v.height-m.top)/m.h:game.y,m)
    v.score=game.score
    if(game.result)v.finish(v.score,game.result)
  }
  function draw(){
    const {w,h,top,unit,core,shot}=layout(v),t=game.time
    water.width=w;water.height=v.height
    moon.width=moon.height=top*.78;moon.position.set(w*.87,top*.39)
    layers.forEach(({items,speed},i)=>{
      const height=i?v.height-top-h:top
      const size=Math.max(w/4,height*(i?4.85:3.74))
      items.forEach((s,j)=>{
        s.position.set(j*size-(t*speed)%size,i?top+h:0)
        s.width=size+1;s.height=height
      })
    })
    streaks.forEach((s,i)=>{
      s.width=7+i*17%23;s.height=2;s.alpha=.11+(i%4)*.07
      s.position.set(w-((i*137+t*(.05+i%3*.04))%w),top+h*((i*.618)%1))
    })
    const x=game.x*w,y=top+game.y*h,a=game.direction*Math.PI/4
    wake.forEach((s,i)=>{
      const k=(i+t*.014)%10,d=core*(1+k*.48)
      s.width=core*(1.1-k*.08);s.height=s.width*.8;s.alpha=.9-k*.08
      s.position.set(x-d*Math.cos(a),y-d*Math.sin(a)+3*Math.sin(i+t*.008))
    })
    hero.position.set(x,y);hero.rotation=a;hero.texture=frames[Math.floor(t/150)%2]
    hero.width=hero.height=core*112/12
    hero.alpha=t-game.hitAt<1250&&Math.floor(t/100)%2 ? .4 : 1
    let n=0
    game.shots((sx,sy,i)=>{
      const s=pool[n++]
      s.visible=true;s.texture=bullets[i%2];s.width=s.height=shot*4
      s.position.set(sx*w,top+sy*h)
    })
    for(let i=n;i<visible;i++)pool[i].visible=false
    if(!t)for(let i=n;i<pool.length;i++)pool[i].visible=false
    visible=n
    renderer.render(scene)
    const c=v.canvas.getContext('2d'),panel=Math.min(w-22,350)
    c.setTransform(v.scale,0,0,v.scale,0,0);c.textAlign='center';c.textBaseline='middle'
    function banner(y,text,color){
      c.fillStyle='#0c123fe6';c.fillRect((w-panel)*.5,y-14,panel,28)
      c.fillStyle=color;c.font='bold 14px sans-serif';c.fillText(text,w*.5,y+1,panel-10)
    }
    banner(v.top+15,'生命  '+game.lives+'       '+Math.ceil(v.options.seconds-v.time)+' 秒       '+game.score+' 分','#ffe6a3')
    banner(v.height-v.bottom-16,v.done?'轻触再玩':!v.ready?'拖动纸舟，保护船心蓝点，避开弹幕':
      t-game.hitAt<1250?'中弹  −1 生命   ·   暂时无敌':'跟着空隙换向，撑过 '+v.options.seconds+' 秒','#8bfff1')
    if(v.done){
      const y=top+h*.5
      c.fillStyle='#12133cef';c.fillRect((w-panel)/2,y-44,panel,88)
      c.fillStyle='#ffdc82';c.font='bold 24px sans-serif';c.fillText(v.result,w*.5,y-13,panel-20)
      c.fillStyle='#c7fffb';c.font='bold 15px sans-serif';c.fillText('得分 '+v.score+'     最佳 '+v.best,w*.5,y+19,panel-20)
    }
  }
  return {reset,update,draw,hint:'拖动纸舟，避开红色弹幕',resize:()=>renderer.resize(v.width,v.height)}
}
