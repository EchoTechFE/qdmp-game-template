const palette={night:'#101932',storm:'#7176ae',aqua:'#78edff',sun:'#ffc04e',paper:'#eff9ff'}
function circle(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
module.exports=function rain(v){
  const c=v.canvas.getContext('2d'), p=palette
  if(!c)throw Error('暂时无法初始化 2D 画布')
  const {gain,penalty,target,targetDrops,timed}=v.options.gameplay||{gain:1,penalty:3,target:null,timed:true}
  const needed=targetDrops??Math.ceil(target/gain)
  const pace=needed&&timed?Math.min(5,Math.max(1,(2.8+.58*needed)/(.86*v.options.seconds))):1
  let drops,score,caught,delay,flash,feedback,storm
  const floor=()=>v.height-v.bottom-70
  const radius=()=>Math.min(47,v.width*.105)
  const player=()=>radius()+v.x*(v.width-2*radius())
  const text=(s,x,y,size,color=p.paper)=>{
    c.font='bold '+size+'px sans-serif';c.fillStyle=color;c.textAlign='center';c.fillText(s,x,y,v.width*.92)
  }
  function drop(a,b,bad){
    circle(c,a,b,15,bad?'#ffcb4019':'#52d8ff19')
    if(bad){
      c.fillStyle=p.sun;c.beginPath();c.moveTo(a+3,b-17);c.lineTo(a-10,b+2);c.lineTo(a-1,b+2)
      c.lineTo(a-5,b+16);c.lineTo(a+11,b-4);c.lineTo(a+2,b-4);c.fill()
    }else{
      c.fillStyle=p.aqua;c.beginPath();c.moveTo(a-7,b);c.lineTo(a,b-15);c.lineTo(a+7,b);c.fill()
      circle(c,a,b,7,p.aqua);circle(c,a-2,b-2,2,p.paper)
    }
  }
  function reset(){drops=[];score=caught=delay=flash=0;feedback=''}
  function update(dt){
    delay-=dt*pace;flash=Math.max(0,flash-dt)
    if(delay<=0){
      drops.push({x:.06+Math.random()*.88,y:0,speed:.36+Math.random()*.23,bad:Math.random()<.24})
      delay+=Math.max(.18,.44-v.time*.004)
    }
    for(const d of drops){
      const old=d.y;d.y+=dt*pace*d.speed
      if(old<1 && d.y>=1 && Math.abs(d.x*v.width-player())<radius()+6){
        score=Math.max(0,score+(d.bad?-penalty:gain))
        if(!d.bad)caught++
        storm=d.bad;feedback=storm?(penalty?'−'+penalty:'0'):'+'+gain
        flash=.32;d.hit=true
        if(targetDrops?caught>=targetDrops:target!==null&&score>=target){v.finish(score,'目标达成');break}
      }
    }
    let live=0
    for(let i=0;i<drops.length;i++){
      const d=drops[i]
      if(!d.hit&&d.y<1.5)drops[live++]=d
    }
    drops.length=live
    if(!v.done&&timed&&v.time>=v.options.seconds)v.finish(score,needed?'时间到':'雨停了')
  }
  const layers=require('./layers.js')(v,typeof wx==='undefined'?{}:wx)
  function paintSky(c,w,h){
    const bg=c.createLinearGradient(0,0,0,h)
    bg.addColorStop(0,p.night);bg.addColorStop(.64,'#375384');bg.addColorStop(1,p.storm)
    c.fillStyle=bg;c.fillRect(0,0,w,h)
    for(let i=0;i<12;i++){
      const size=24+(i*7)%22
      circle(c,i*w/11,Math.min(h*.27,v.top+72)+Math.sin(i*1.7)*12,size,'#99c4ff0b')
    }
  }
  function paintCity(c,w,h){
    for(let layer=0;layer<2;layer++)for(let i=0;i<16;i++){
      const z=h*(layer?.06:.12)+(i*29+layer*11)%39,b=i*w/16
      c.fillStyle=layer?p.night:'#343d69';c.fillRect(b,h-z,w/16+1,z)
      if((i+layer)%3===1)c.fillRect(b+5,h-z-11,2,11)
      c.fillStyle=layer?'#ffdc90ab':'#b2d1ff75'
      for(let row=0;row<3;row++)if((row+i)%3!==1)c.fillRect(b+5,h-z+7+row*12,4,5)
    }
  }
  function draw(){
    const w=v.width,h=v.height,x=player(),y=floor(),r=radius()
    c.setTransform(v.scale,0,0,v.scale,0,0)
    layers.draw(c,'sky',paintSky)
    c.fillStyle='#c5ecff34'
    for(let i=0;i<64;i++){
      const a=i*73.1%w,b=(i*97.3+v.time*135)%h
      c.fillRect(a,b,1,5+i%11)
    }
    layers.draw(c,'city',paintCity)
    if(!v.ready){
      drop(w*.17,h*.25,false);drop(w*.7,h*.24,true);drop(w*.85,h*.68,false)
      drop(w*.27,h*.71,true);drop(w*.57,h*.30,false)
    }
    for(const d of drops){
      const a=d.x*w,b=v.top+52+d.y*(y-v.top-52)
      drop(a,b,d.bad)
    }
    const rim=y+r*.58
    c.lineWidth=4;c.strokeStyle=p.paper;c.beginPath()
    c.moveTo(x,rim-r-4);c.lineTo(x,rim+15);c.arc(x+7,rim+15,7,Math.PI,0,true);c.stroke()
    c.fillStyle='#ff914d';c.beginPath();c.arc(x,rim,r,Math.PI,2*Math.PI)
    c.quadraticCurveTo(x+r*.78,rim-8,x+r*.5,rim);c.lineTo(x-r*.5,rim)
    c.quadraticCurveTo(x-r*.78,rim-8,x-r,rim);c.fill()
    c.fillStyle='#ffdd75';c.beginPath();c.moveTo(x,rim-r)
    c.quadraticCurveTo(x+r*.45,rim-r*.85,x+r*.5,rim)
    c.quadraticCurveTo(x,rim-10,x-r*.5,rim)
    c.quadraticCurveTo(x-r*.45,rim-r*.85,x,rim-r);c.fill()
    if(flash>0)text(feedback,x,y-35,22,storm?p.sun:p.aqua)
    const progress=targetDrops?caught+' / '+targetDrops+' 滴  ·  '+score+' 分':score+(target===null?'':' / '+target)+' 分'
    text(progress+(timed?'   ·   '+Math.max(0,Math.ceil(v.options.seconds-v.time))+' 秒':''),w/2,v.top+39,22)
    if(!v.ready||v.done){
      const mid=h*.48,panel=Math.min(w*.91,368)
      c.fillStyle='#101932e8';c.fillRect((w-panel)/2,mid-58,panel,116)
      c.fillStyle=p.sun;c.fillRect(w/2-17,mid-58,34,2)
      text(v.done?v.result+'  '+score+' 分':v.options.title,w/2,mid-13,28)
      text(v.done?'最佳 '+v.best+' 分  ·  点击重玩':'拖动雨伞接水滴，躲开闪电',w/2,mid+16,16,p.aqua)
      if(!v.done)text('水滴 +'+gain+'     闪电 '+(penalty?'−'+penalty:'不扣分'),w/2,mid+40,14,p.sun)
    }
  }
  return {reset,update,draw,resize:layers.release,hint:'左右拖动，接住蓝色水滴'}
}
