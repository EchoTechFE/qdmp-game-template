const {voyage,layout,boatMs,halfBoat,reefMs}=require('./rules.js')

module.exports=function create(v){
  const c=v.canvas.getContext('2d')
  if(!c)throw Error('无法创建航道画布')
  const {gameplay,seconds}=v.options
  let game
  const navy='#073b54',white='#fffdf0',gold='#ffdd63'
  function polygon(color,...p){
    c.fillStyle=color;c.beginPath();c.moveTo(p[0],p[1])
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
    c.closePath();c.fill()
  }
  function oval(color,x,y,w,h){
    c.save();c.translate(x,y);c.scale(w,h)
    c.fillStyle=color;c.beginPath();c.arc(0,0,1,0,2*Math.PI);c.fill();c.restore()
  }
  function panel(x,y,w,h,color){
    const r=Math.min(15,w/2,h/2)
    c.fillStyle=color;c.beginPath();c.moveTo(x+r,y)
    c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r)
    c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.fill()
  }
  function label(str,x,y,size,color,max){
    c.textBaseline='middle';c.textAlign='center';c.fillStyle=color
    c.font='bold '+size+'px sans-serif';c.fillText(str,x,y,max)
  }
  function coast(x,total,depth){
    c.fillStyle='#f7cd86';c.fillRect(x,-depth,total,depth)
    c.fillStyle='#ffe7a3';c.fillRect(x,-9,total,9)
    c.fillStyle='#d5fff2';c.fillRect(x,-2,total,3)
    const scroll=game.time*.036%114
    for(let i=0;i<=total/114+2;i++){
      const a=x+i*114-scroll
      oval('#63dac9',a,2,28,2)
      oval('#ffefb8',a+28,-8,15,3)
      oval('#e2ac70',a+57,-6,4,2)
      oval('#168270',a,-42,78,29)
      for(const [dx,r] of [[5,19],[22,15],[63,20],[90,14]]){
        const at=a+dx,y=-r-6-4*Math.cos(dx)
        oval('#087563',at-3,y-1,r+2,r)
        oval('#29aa6c',at,y-2,r,r-1)
        oval('#78ce68',at+4,y+r*.33,r*.75,r*.55)
        oval('#c7ee79',at+6,y+r*.5,r*.29,r*.16)
      }
    }
  }
  function water({width:w,length,speed}){
    const start=-length*.21-64,total=length+128
    const sea=c.createLinearGradient(0,0,0,w)
    for(const [p,col] of [[0,'#65e1c4'],[.19,'#26c8c6'],[.55,'#0593b8'],[.87,'#2cc5ca'],[1,'#79e4cb']])
      sea.addColorStop(p,col)
    c.fillStyle=sea;c.fillRect(start,0,total,w)
    for(let i=0;i<5;i++){
      const x=start+total-((total*.56+i*13+game.time*speed*.35)%total)
      const y=w*.76+Math.sin(game.time*.003+i*2)*12
      oval('#08638355',x,y,6,2.5)
      polygon('#08638355',x-4,y,x-10,y+3,x-10,y-3)
    }
    for(let i=0;i<72;i++){
      const x=start+total-((i*173.4+game.time*speed*(.45+i%4*.15))%total)
      const y=(i*.381966%1)*w
      oval(i%3?'#b7ffff5c':'#06789d40',x,y,3+i%12,i%5===0?1.6:.9)
      if(i%8===1)polygon('#ffffffce',x-5,y,x-1,y-1,x,y-5,x+1,y-1,x+5,y,x+1,y+1,x,y+5,x-1,y+1)
    }
    coast(start,total,Math.max(v.width,v.height))
    c.save();c.translate(0,w);c.scale(1,-1);coast(start,total,Math.max(v.width,v.height));c.restore()
  }
  function rock(x,y,r,h,i){
    c.save();c.translate(x,y);c.scale(r,h)
    if(i%2)c.scale(-1,1)
    oval('#0564808c',-.15,.15,1.15,1.05)
    polygon('#274963',-1,-.42,-.5,-.98,.48,-1,1,-.34,.93,.71,.18,1,-.83,.83)
    polygon(i%3?'#577490':'#526987',-.89,-.45,-.5,-.98,.48,-1,.95,-.34,.62,.47,-.23,.72,-.82,.42)
    polygon('#86a4b5',-.89,-.45,-.5,-.98,.48,-1,.28,-.54,-.32,-.16)
    polygon('#acc5c9',.48,-1,.95,-.34,.28,-.54)
    polygon('#405e78',.95,-.34,.62,.47,-.23,.72,.22,.08)
    c.restore()
  }
  function reef(x,from,to,depth,edge){
    const n=Math.max(1,Math.ceil((to-from)/Math.max(20,depth*2.1)))
    const h=(to-from)/n
    oval('#e2fff8bd',x+depth*.25,(from+to)/2,depth*1.27,(to-from)*.5)
    for(let i=0;i<n;i++){
      const y=from+h*(i+.5)
      rock(x+Math.sin(i*4)*depth*.14,y,depth*(.89+.11*Math.sin(i*2)),h*.56,i)
      oval('#f0ffffcc',x+depth*1.18,y,1.5,h*.32)
    }
    const y=edge===from?from+4:to-4
    oval(navy,x,y,7,7);oval(white,x,y,5.5,5.5);oval('#ff9335',x,y,4,4)
  }
  function shoals({width,speed,length}){
    for(let i=Math.max(0,game.index-2);i<game.track.count;i++){
      const {at,center,gap}=game.track.row(i)
      const x=(at-game.time)*speed,depth=reefMs*speed
      if(x>length*.8+depth)break
      if(x<-length*.21-depth)continue
      const low=(center-gap)*width,high=(center+gap)*width
      reef(x,0,low,depth,low);reef(x,high,width,depth,high)
      for(const dx of [-6,2]){
        const y=center*width
        polygon('#f6ffeaba',x+dx-4,y-9,x+dx+4,y,x+dx-4,y+9,x+dx-4,y+4,x+dx,y,x+dx-4,y-4)
      }
    }
  }
  function ship({speed,width}){
    const y=game.lane*width,w=boatMs*speed,h=halfBoat*width
    c.save();c.translate(0,y)
    if(game.time-game.hitAt<380){
      oval('#ff704566',0,0,w*1.5,h*1.85)
      c.translate(0,2*Math.sin(game.time*.06))
    }
    c.scale(w,h)
    for(const sign of [-1,1]){
      polygon('#dffff59c',.45,.68*sign,-2.8,1.7*sign,-.55,.58*sign)
      for(let i=0;i<7;i++){
        const k=(i+game.time*.012)%7
        oval('#eeffffb6',-.6-k*.32,sign*(.34+k*.1),.22-k*.02,.19-k*.02)
      }
    }
    oval('#03577588',-.11,.17,1.06,1.04)
    if(gameplay.vessel==='paper'){
      polygon('#fff7d1',-1,-1,1,0,-1,1,-.68,0)
      polygon('#ff9c47',-1,1,1,0,-.43,.07)
      polygon('#ffd86a',-1,-1,-.43,.07,1,0)
      polygon('#e75234',-.68,0,-.43,.07,-1,1)
      polygon(white,-.95,-.94,-.4,-.21,1,0)
    }else{
      polygon(navy,-1,-.4,-.77,-.4,-.77,.4,-1,.4)
      polygon(white,-.88,-.95,.23,-1,.74,-.62,1,0,.74,.62,.23,1,-.88,.95)
      polygon('#ff633d',-.79,-.78,.22,-.82,.68,-.48,.89,0,.68,.48,.22,.82,-.79,.78)
      polygon(navy,-.55,-.52,.18,-.59,.41,0,.18,.59,-.55,.52)
      polygon('#70e2e2',.05,-.48,.18,-.49,.36,0,.18,.49,.05,.48)
      polygon(white,-.52,-.43,-.27,-.43,-.27,.43,-.52,.43)
      polygon(gold,.49,-.31,.72,0,.49,.31)
    }
    c.restore()
  }
  function draw(){
    const m=layout(v),cx=v.width/2
    c.setTransform(v.scale,0,0,v.scale,0,0)
    c.fillStyle='#117d74';c.fillRect(0,0,v.width,v.height)
    c.save()
    if(m.wide)c.translate(m.origin,m.bank)
    else{c.translate(m.bank,m.origin);c.rotate(-Math.PI/2)}
    water(m);shoals(m);ship(m)
    c.restore()
    const bar=Math.min(v.width-26,358),y=v.top+2
    panel(cx-bar/2,y,bar,32,navy)
    label('生命  '+game.lives,cx-bar*.33,y+17,14,game.lives?gold:'#ff9772',bar*.28)
    label(Math.ceil((game.track.end-game.time)/1000)+' 秒',cx,y+17,16,white,bar*.3)
    label(game.score+' 分',cx+bar*.33,y+17,14,white,bar*.28)
    const foot=v.height-v.bottom-16,span=Math.min(v.width-26,284)
    panel(cx-span/2,foot-14,span,28,navy)
    label(v.done?'轻触再玩':!v.ready?(m.wide?'上下拖动':'左右拖动')+'穿过浮标，撑过 '+seconds+' 秒':
      game.time-game.hitAt<700?'触礁  −1 生命':'安全通过  '+game.cleared+' / '+game.track.count+'  排',
      cx,foot+1,14,white,span-16)
    if(v.done){
      const cy=(m.top+v.height-v.bottom-35)*.5
      panel(cx-119,cy-53,238,106,navy)
      label(v.result,cx,cy-21,24,gold,214)
      label('得分 '+game.score+'    最佳 '+v.best,cx,cy+18,16,white,214)
    }
  }
  return {
    get hint(){return (layout(v).wide?'上下':'左右')+'拖动小船，避开礁石'},
    reset(){game=voyage(gameplay,seconds,Math.floor(Math.random()*0x100000000))},
    update(){
      const m=layout(v)
      const lane=((m.wide?v.y*v.height:v.x*v.width)-m.bank)/m.width
      game.advance(Math.round(v.time*1000),v.down?lane:game.lane)
      v.score=game.score
      if(game.result)v.finish(game.score,game.result)
    },
    draw
  }
}
