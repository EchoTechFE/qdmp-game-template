const delay=2250,speed=.00045,columns=6,rows=20
const poolSize=columns*rows*2
function layout(v){
  const top=Math.min(v.height*.28,v.top+55)
  const bottom=Math.min(v.height*.23,v.bottom+42)
  const h=v.height-top-bottom,w=v.width,unit=Math.min(w,h)
  return {w,h,top,unit,core:unit*.026,shot:unit*.019}
}

// Project the relative motion onto the line between the two positions.
function contact(x0,y0,x1,y1,radius){
  const dx=x1-x0,dy=y1-y0,len=dx*dx+dy*dy
  const f=len?Math.max(0,Math.min(1,-(x0*dx+y0*dy)/len)):0
  return (x0+dx*f)**2+(y0+dy*f)**2<=radius*radius
}

function river(settings,seconds,flip=false){
  const end=seconds*1000,first=seconds===1?560:1150
  const state={x:.24,y:.5,direction:0,time:0,lives:settings.lives,hitAt:-2000,result:'',advance,shots,
    get score(){return Math.floor(state.time/100)+(state.time===end?20*state.lives:0)}}
  // Each wave has a clear band. All six columns have passed the starting x
  // before the next wave requires a change of bank.
  function shots(visit){
    const wave=Math.floor((state.time-first)/delay)
    for(let k=Math.max(0,wave-1);k<=wave+1;k++){
      const gap=(k%2===0)!==flip ? .26 : .74
      for(let i=0;i<columns;i++){
        const x=.24+(first+delay*k+100*i-state.time)*speed
        if(x<-.10||x>1.1)continue
        for(let j=0;j<rows;j++){
          const y=(j+.5+.19*Math.sin(i*.9+k+j*.7))/rows
          if(Math.abs(y-gap)<.167)continue
          if(visit(x,y,i))return
        }
      }
    }
  }
  function advance(now,targetX,targetY,m){
    if(state.result||!Number.isFinite(now))return
    const {w,h,unit,core,shot}=m
    const tx=Number.isFinite(targetX)?Math.max(.055,Math.min(.945,targetX)):state.x
    const ty=Number.isFinite(targetY)?Math.max(.07,Math.min(.93,targetY)):state.y
    while(state.time<Math.min(now,end)&&!state.result){
      const dt=Math.min(now-state.time,end-state.time,40)
      const x=state.x,y=state.y,dx=(tx-x)*w,dy=(ty-y)*h
      const distance=Math.hypot(dx,dy)
      if(distance>1)state.direction=(Math.round(Math.atan2(dy,dx)*4/Math.PI)+8)%8
      const step=distance?Math.min(1,dt*.00124*unit/distance):0
      state.x+=(tx-x)*step;state.y+=(ty-y)*step;state.time+=dt
      if(state.time-state.hitAt>=1250)shots((sx,sy)=>{
        if(!contact((sx+speed*dt-x)*w,(sy-y)*h,(sx-state.x)*w,(sy-state.y)*h,core+shot))return
        state.hitAt=state.time
        if(--state.lives===0)state.result='纸舟落水'
        return true
      })
      if(!state.result&&state.time===end)state.result='穿越星河'
    }
  }
  return state
}
module.exports={layout,contact,river,poolSize}
