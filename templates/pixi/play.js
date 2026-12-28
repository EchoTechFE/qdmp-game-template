// The scrolling landscape and four sprite regions share one texture and one renderer.
function paintSheet(p){
  const disk=(x,y,r,color)=>{
    p.fillStyle=color;p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fill()
  }
  function shape(color,...xy){
    p.fillStyle=color;p.beginPath();p.moveTo(xy[0],xy[1])
    for(let i=2;i<xy.length;i+=2)p.lineTo(xy[i],xy[i+1])
    p.fill()
  }
  const dusk=p.createLinearGradient(0,0,0,258)
  dusk.addColorStop(0,'#111633');dusk.addColorStop(.54,'#334979');dusk.addColorStop(1,'#c38484')
  p.fillStyle=dusk;p.fillRect(0,0,512,272)
  for(let i=5;i>0;i--)disk(411,77,24+i*7,'#ffdd9d09')
  disk(411,77,23,'#ffe3ae');disk(402,71,20,'#263663')
  for(let i=0;i<9;i++){
    p.fillStyle='#ffd5ac16'
    p.fillRect((i*129)%440,98+(i*31)%88,23+i*6,1+i%3)
  }
  for(let j=0;j<3;j++){
    const y=178+36*j
    p.fillStyle=['#445783','#2a3c67','#122442'][j]
    p.beginPath();p.moveTo(0,272)
    for(let x=0;x<=512;x+=4)p.lineTo(x,y+Math.cos(x*.034+j*3)*21+Math.sin(x*.087+j)*5+Math.cos(x*.016)*13)
    p.lineTo(512,272);p.fill()
  }
  for(const [x,y,levels] of [[65,176,4],[427,205,3],[456,219,2]]){
    p.fillStyle='#152744';p.fillRect(x-6,y,12,272-y);p.fillRect(x-1,y-13,2,16)
    for(let i=0;i<levels;i++){
      const a=y+i*14,r=10+i*3
      shape('#152744',x,a-4,x+r,a+7,x+r+6,a+5,x+r,a+10,x-r,a+10,x-r-6,a+5,x-r,a+7)
      p.fillStyle='#ffcc7f'
      for(let col=-1;col<=1;col++)p.fillRect(x-1+col*4,a+10,2,3)
    }
  }
  for(let i=0;i<38;i++)disk(i*71%512,256-(i*11%26),i%3?1:1.6,'#ffc9738c')
  // Lantern with a silk tassel, winged firefly, folded paper and distant stars.
  for(let i=0;i<5;i++)disk(32,302,30-i*3,'#ffbc4224')
  p.fillStyle='#ffd469';p.fillRect(31,315,2,13)
  shape('#ff8144',32,319,27,331,37,331)
  disk(32,302,17,'#ff7731');disk(32,302,13,'#ffbb42')
  disk(32,302,9,'#ffe486');disk(32,302,5,'#fff8cd')
  p.fillStyle='#813b3e';p.fillRect(23,284,18,4);p.fillRect(23,316,18,4)
  p.fillStyle='#ffdf82';p.fillRect(25,284,14,1);p.fillRect(25,316,14,1)
  for(let i=0;i<5;i++)disk(96,304,30-i*5,'#72ffd421')
  disk(91,298,5,'#b4fff3');disk(101,298,5,'#b4fff3');disk(96,306,7,'#eaff93')
  shape('#ff695b',132,304,187,284,177,322)
  shape('#ffa691',132,304,187,284,161,301)
  shape('#be3857',132,304,161,301,157,328)
  shape('#ffe2b6',132,304,173,309,157,316)
  disk(224,304,9,'#fff7cf')
}

module.exports=function escort(v){
  const {fireflies,papers,timed}=v.options.gameplay||{fireflies:8,papers:30,timed:true}
  const pace=timed?Math.min(8,Math.max(1,(2.9+.42*(papers-1))/(.86*v.options.seconds))):1
  const {P,renderer}=require('./renderer.js')(v)
  const stage=new P.Container(),night=new P.Container(),flock=new P.Container(),storm=new P.Container()
  stage.addChild(night,storm,flock)
  const sheet=P.settings.ADAPTER.createCanvas(512,336)
  paintSheet(sheet.getContext('2d'))
  const base=new P.BaseTexture(new P.CanvasResource(sheet))
  v.onDispose?.(()=>{stage.destroy({children:true});base.destroy()})
  const sky=new P.Sprite(new P.Texture(base,new P.Rectangle(0,0,512,272)))
  night.addChild(sky)
  const atlas=[0,1,2,3].map(i=>new P.Texture(base,new P.Rectangle(i*64,272,64,64)))
  function add(parent,i){
    const sprite=new P.Sprite(atlas[i]);sprite.anchor.set(.5);parent.addChild(sprite)
    sprite.width=sprite.height=[62,33,43,7][i]
    return sprite
  }
  const lamp=add(flock,0)
  const dots=Array.from({length:68},()=>add(night,3))
  // A compact trail represents the flock. The HUD always shows the exact number remaining.
  const sparks=Array.from({length:Math.min(fireflies,32)},()=>add(flock,1))
  const sheets=Array.from({length:32},()=>add(storm,2))
  const demo=[add(storm,2),add(storm,2)]
  const lampX=()=>Math.max(20,Math.min(v.width-20,v.x*v.width))
  const lampY=()=>Math.max(v.height*.2,Math.min(v.height*.92,v.y*v.height))
  let lives,delay,points,invincible,side
  function reset(){
    lives=fireflies;delay=points=invincible=0;side=-1
    for(const s of sheets)s.visible=false
  }
  function update(dt){
    const clock=v.time*pace
    side+=((v.x<.4?1:-1)-side)*Math.min(1,dt*6)
    delay-=dt*pace;invincible-=dt
    while(delay<=0){
      const s=sheets.find(s=>!s.visible)
      if(s){s.visible=true;s.u=1.04;s.v=.2+Math.random()*.72}
      delay+=.42-Math.min(.27,clock*.008)
    }
    for(const s of sheets){
      if(!s.visible)continue
      const from=s.u
      s.u-=dt*pace*(.38+Math.min(.37,clock*.01))
      const nearest=Math.max(s.u*v.width,Math.min(from*v.width,lampX()))
      if(invincible<=0&&Math.hypot(nearest-lampX(),s.v*v.height-lampY())<23){
        s.visible=false;lives--;invincible=.8
      }else if(s.u<-.05){points++;s.visible=false}
      if(lives===0||points===papers)break
    }
    if(lives<=0||points>=papers||(timed&&v.time>=v.options.seconds))
      v.finish(points+lives,lives<=0?'灯火熄灭':points>=papers?'护送成功':'时间到')
  }
  function draw(){
    const w=v.width,h=v.height,t=v.time
    sky.width=w;sky.height=h
    dots.forEach((s,i)=>{
      s.position.set(w*((i*.618-t*(.03+.04*(i%3)))%1+1)%w,(i*.373%1)*h)
      s.alpha=.4+Math.sin(t*2+i)*.27
    })
    demo.forEach((s,i)=>{s.visible=!v.ready;s.position.set(w*(i?.88:.71),h*(i?.53:.75))})
    lamp.position.set(v.ready?lampX():w*.48,v.ready?lampY():h*.7)
    lamp.alpha=invincible>0?.5:1
    sparks.forEach((s,i)=>{
      s.visible=i<lives
      const spacing=Math.min(19,w*.32/sparks.length)
      s.position.set(lamp.x+side*(30+i*spacing),lamp.y+Math.sin(t*6+i*.8)*11)
    })
    for(const s of sheets)if(s.visible)s.position.set(s.u*w,s.v*h)
    renderer.render(stage)
    const ctx=v.canvas.getContext('2d')
    ctx.setTransform(v.scale,0,0,v.scale,0,0);ctx.fillStyle='#fff4d9'
    ctx.font='bold 18px sans-serif';ctx.textAlign='center'
    const left=timed?'    '+Math.max(0,Math.ceil(v.options.seconds-v.time))+' 秒':''
    ctx.fillText('萤火 '+lives+'    避开 '+points+' / '+papers+left,w/2,v.top+33,w*.92)
    if(!v.ready||v.done){
      const panel=Math.min(w*.93,390),mid=h*.406
      ctx.fillStyle='#101934e8';ctx.fillRect((w-panel)/2,mid-43,panel,86)
      ctx.fillStyle='#ffdb84';ctx.fillRect(w/2-18,mid-43,36,2);ctx.font='bold 25px sans-serif'
      ctx.fillText(v.done?v.result:v.options.title,w/2,mid-2,panel*.92)
      ctx.fillStyle='#afffe4';ctx.font='16px sans-serif'
      const line=v.done?'得分 '+(points+lives)+'   ·   最佳 '+v.best+'   ·   轻触再玩':'拖动灯笼避开 '+papers+' 张飞纸，保护萤火虫'
      ctx.fillText(line,w/2,mid+25,panel*.94)
    }
  }
  return {reset,update,draw,hint:'拖动灯笼，避开红色飞纸',resize:()=>renderer.resize(v.width,v.height)}
}
