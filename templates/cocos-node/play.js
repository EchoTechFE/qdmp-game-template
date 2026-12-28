// Real Creator nodes and event dispatch. Canvas 2D replaces the engine's native graphics backend.
const {RailRound,readLevel}=require('./rules.js')
module.exports=function rails(v){
  const createEngine=require('./engine.js')
  if(typeof createEngine!=='function')throw Error('CC 核心模块未导出工厂函数')
  const engine=createEngine()
  const {cc}=engine
  v.onDispose(engine.dispose)
  if(typeof cc?.Node!=='function')throw Error('CC 节点模块未就绪')
  if(typeof readLevel!=='function'||typeof RailRound!=='function')throw Error('关卡模块未就绪')
  const root=new cc.Node('Rail'),car=new cc.Node('Train'),junction=new cc.Node('Junction')
  root.addChild(car);root.addChild(junction)
  const settings=v.options.gameplay
  const level=readLevel({...require('./level.js'),trains:settings.trains,seconds:settings.timed?v.options.seconds:0})
  if(typeof v.canvas?.getContext!=='function')throw Error('页面画布缺少 getContext')
  const ctx=v.canvas.getContext('2d')
  if(!ctx||cc.ENGINE_VERSION!=='3.8.8')throw Error('Creator 节点或 2D 画布不可用')
  v.label='Cocos '+cc.ENGINE_VERSION+' · Node + 2D'
  let round
  const switchTrack=()=>{round.press()}
  root.on('switch-track',switchTrack)
  v.onDispose(()=>{root.off('switch-track',switchTrack);root.removeAllChildren()})
  const mint='#43f3c5',gold='#ffc757',ink='#0a142b'
  function circle(x,y,r,fill){ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
  function text(s,y,size,color){ctx.fillStyle=color;ctx.textAlign='center';ctx.font='bold '+size+'px sans-serif';ctx.fillText(s,v.width/2,y,v.width*.91)}
  return {
    reset(){round=new RailRound(level)},
    press(){if(round.waiting||round.elapsed>0)root.emit('switch-track')},
    update(dt){
      round.advance(settings.timed?Math.max(0,v.time-round.elapsed):dt)
      if(round.phase!=='go')v.finish(round.count,round.phase==='won'?'全部到站':round.phase==='timeout'?'时间到':'进错站台')
    },
    draw(){
      const w=v.width,h=v.height,r=round,k=Math.min(w/780,h/375)
      const u=w*.14,z=w*.86,mid=h*.5,j=u+(z-u)*r.lockAt
      junction.setPosition(j,mid,0)
      const color=r.lane===0?mint:gold
      ctx.fillStyle='#101f3a';ctx.fillRect(0,0,w,h)
      ctx.fillStyle='#23395c'
      for(let i=0;i<36;i++){const bh=(.06+.013*(i*7%10))*h;ctx.fillRect(i*w/36,h-bh,w/36+1,bh)}
      for(const i of [1-r.lane,r.lane]){
        const y=h*(i?.71:.29)
        for(const outline of [true,false]){
          ctx.lineWidth=(outline?18:7)*k;ctx.strokeStyle=outline?'#294469':r.lane===i?'#f7fbff':'#47638c'
          ctx.beginPath();ctx.moveTo(u,mid);ctx.lineTo(junction.position.x,mid);ctx.lineTo(z,y);ctx.stroke()
        }
        circle(z,y,33*k,ink);circle(z,y,27*k,r.lane===i?'#fff':'#557294');circle(z,y,21*k,i?gold:mint)
        circle(z,y,8*k,ink)
      }
      circle(j,mid,15*k,ink);circle(j,mid,9*k,color)
      car.setPosition(u+r.progress*(z-u),mid+(r.lane?1:-1)*h*.21*Math.max(0,(r.progress-r.lockAt)/(1-r.lockAt)),0)
      const {x,y}=car.position
      ctx.fillStyle=ink;ctx.fillRect(x-32*k,y-19*k,64*k,38*k)
      ctx.fillStyle=r.target?gold:mint;ctx.fillRect(x-28*k,y-15*k,56*k,30*k)
      ctx.fillStyle=ink;ctx.fillRect(x+4*k,y-10*k,18*k,10*k)
      for(const offset of [-17,17]){circle(x+offset*k,y+15*k,7*k,ink);circle(x+offset*k,y+15*k,3*k,'#89afe2')}
      text(!v.ready?v.options.title:(v.done?v.result:'已到站')+'  '+r.count+' / '+level.trains,h*.16,Math.max(18,24*k),'#fff')
      text(!v.ready?'轻触发车 · 送到同色站台':v.done?'轻触重开':r.waiting?'轻触发车':r.canSwitch?'轻触切换道岔':'道岔已锁定',h*.86,Math.max(14,17*k),mint)
    }
  }
}
