const {race,position,playerWidth,boxWidth,boxHeight}=require('./rules.js')
module.exports=function skyRun(v){
  const {P,renderer}=require('./renderer.js')(v)
  const settings=v.options.gameplay,stage=new P.Container()
  const sky=new P.Container(),far=new P.Container(),near=new P.Container(),road=new P.Container()
  stage.addChild(sky,far,near,road)
  const sheet=P.settings.ADAPTER.createCanvas(512,256)
  const c=sheet.getContext('2d')
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function circle(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
  function poly(points,color){
    c.beginPath()
    for(let i=0;i<points.length;i+=2){
      if(i)c.lineTo(points[i],points[i+1])
      else c.moveTo(points[i],points[i+1])
    }
    c.closePath();c.fillStyle=color;c.fill()
  }
  const gradient=c.createLinearGradient(0,0,0,256)
  gradient.addColorStop(0,'#29386b');gradient.addColorStop(.48,'#ed8879');gradient.addColorStop(.8,'#ffcf8d')
  rect(0,0,24,256,gradient)
  circle(98,65,60,'#ffe3a0')
  for(let i=0;i<4;i++)circle(51+i*26,177-[0,12,5,0][i],[14,27,23,12][i],'#fff0c9')
  // Two seamless, differently paced building silhouettes.
  for(let layer=0;layer<2;layer++){
    for(let i=0;i<10;i++){
      const x=168+16*i,y=128*layer+8+(i*19+layer*23)%53
      rect(x,y,16,128*(layer+1)-y,layer?'#31365b':'#955675')
      rect(x+4,y-6,6,6,layer?'#31365b':'#955675')
      for(let row=y+7;row<128*(layer+1)-4;row+=11)
        if((i+row)%3)rect(x+4,row,5,3,layer?'#ec896e':'#ffb892')
    }
  }
  rect(336,0,112,48,'#121e3b');rect(336,0,112,5,'#98f3dc')
  rect(336,6,108,5,'#4d6185');rect(349,17,24,3,'#27395a')
  // A paper bird with a messenger scarf and an amber cargo crate.
  poly([338,101,435,54,411,147,376,114],'#fff2d6')
  poly([366,106,435,54,382,124],'#bac6e5')
  poly([422,85,445,93,420,98],'#ffc559');circle(415,81,5,'#142343')
  poly([344,120,398,99,402,108,337,137,352,123],'#ff554e')
  rect(338,158,96,96,'#4c2d48');rect(343,163,86,86,'#e56245');rect(349,169,74,74,'#9d3d46')
  poly([349,173,358,166,425,233,417,243],'#ffb562')
  poly([349,233,417,166,425,175,358,243],'#ffb562')
  const base=new P.BaseTexture(new P.CanvasResource(sheet))
  v.onDispose?.(()=>{stage.destroy({children:true});base.destroy()})
  function texture(x,y,w,h){return new P.Texture(base,new P.Rectangle(x,y,w,h))}
  function sprite(parent,tex){
    const s=new P.Sprite(tex);parent.addChild(s);return s
  }
  const backdrop=sprite(sky,texture(2,0,18,256)),sun=sprite(sky,texture(36,3,124,124))
  const clouds=Array.from({length:4},()=>sprite(sky,texture(34,135,122,68)))
  const layers=[[far,texture(168,0,160,128),.14,.37],[near,texture(168,128,160,128),.36,.27],
    [road,texture(336,0,112,48),1,.21]].map(([parent,tex,speed,height])=>
      ({speed,height,items:Array.from({length:6},()=>sprite(parent,tex))}))
  const cargo=texture(338,158,96,96),crates=Array.from({length:4},()=>sprite(road,cargo))
  const bird=sprite(road,texture(336,53,112,96))
  bird.anchor.set(.5,1)
  function place(s,x,y,w,h){s.position.set(x,y);s.width=w;s.height=h}
  let game
  function reset(){game=race(settings,v.options.seconds)}
  function press(){game.jump()}
  function update(dt){
    game.advance(settings.timed?Math.min(dt,Math.max(0,v.options.seconds-v.time+dt)):dt)
    if(!game.result&&settings.timed&&v.time>=v.options.seconds)game.result='时间到'
    if(game.result)v.finish(game.cleared,game.result)
  }
  function draw(){
    const w=v.width,h=v.height,u=Math.min(h,w/1.5)
    const ground=h*.78,x=w*.22,travel=game.travel*u
    place(backdrop,0,0,w,h)
    place(sun,w*.73-u*.19,ground-u*.59,u*.38,u*.38)
    clouds.forEach((s,i)=>{
      const sx=((i*.31-travel*.055/w)%1+1)%1
      place(s,sx*(w+u*.3)-u*.3,ground-u*(.44+i*.08),u*.27,u*.15)
      s.alpha=.42
    })
    for(const layer of layers){
      const step=Math.max(w*.25,u*.57),offset=travel*layer.speed%step
      const y=layer.speed===1?ground:ground-layer.height*u
      layer.items.forEach((s,i)=>place(s,i*step-offset,y,step+1,layer.speed===1?h-ground:layer.height*u))
    }
    crates.forEach((crate,i)=>{
      const index=game.cleared+i-1
      crate.visible=index>=0&&index<settings.obstacles
      if(crate.visible)place(crate,x+(position(index)-game.travel-boxWidth/2)*u,ground-boxHeight*u,boxWidth*u,boxHeight*u)
    })
    place(bird,x,ground-game.height*u,playerWidth*u,.11*u)
    bird.rotation=-game.velocity*.12
    renderer.render(stage)
    const ctx=v.canvas.getContext('2d'),font=Math.min(21,w*.039,h*.059)
    ctx.setTransform(v.scale,0,0,v.scale,0,0);ctx.textAlign='center';ctx.textBaseline='middle'
    function text(s,y,size,color){
      ctx.font='bold '+size+'px sans-serif';ctx.fillStyle=color;ctx.fillText(s,w*.5,y,w*.93)
    }
    const score=game.cleared+' / '+settings.obstacles
    text('已越过  '+score+(settings.timed?'     '+Math.ceil(Math.max(0,v.options.seconds-v.time))+' 秒':''),v.top+font,font,'#fff6d9')
    if(!v.ready||v.done){
      ctx.fillStyle='#101b38dc';ctx.fillRect(0,h*.26,w,h*.29)
      text(v.done?game.result:v.options.title,h*.36,font*1.46,'#ffe298')
      text(v.done?'本局 '+score+'  ·  轻触再来':'轻触起跳，越过木箱',h*.47,font*.86,'#fff9ea')
    }
    const jumpNow=game.cue
    text(v.done?'最佳纪录  '+v.best:jumpNow?'现在跳！':'木箱靠近时轻触屏幕',ground+(h-ground-v.bottom)*.56,
      font*.82,jumpNow?'#98f3dc':'#bfd2f0')
  }
  return {reset,press,update,draw,resize:()=>renderer.resize(v.width,v.height),
    restartOnly:true,hint:'靠近木箱时轻触起跳'}
}
