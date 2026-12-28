const {race,lane,opening,spacing}=require('./rules.js')
const graphics=require('./graphics.js')

module.exports=async function create(v){
  const g=await graphics(v,require('./water.js'))
  const {gameplay,seconds}=v.options
  const hint='左右拖动，对准旗门计时冲线'
  const mid=s=>.83*Math.sin(.25*s)+.48*Math.sin(.11*s)
  let game
  function reset(){game=race(gameplay,seconds)}
  function update(){
    game.advance(Math.round(v.time*1000),v.down?(v.x-.5)*2.2:game.x)
    v.score=game.score
    if(game.result)v.finish(game.score,game.result)
  }
  function draw(){
    const horizon=.362,d=game.distance,x=game.x
    const center=mid(d)+x*.68,yaw=(mid(d+3)-mid(d))/3
    const aspect=v.height/v.width,focal=Math.min(.94,Math.max(.55,aspect*.88))
    function project(side,up,s){
      const z=s-d+2.35
      return [.5+(mid(s)+side-center-yaw*(s-d))*focal/z,horizon+(1.15-up)*.79/z]
    }
    const sky=[0x574f9a,0x705ca5,0x8469b0,0x9f77af,0xb87fa9,0xcf8ba3,0xe49b99,0xf3af90,0xffc78e,0xffdd98]
    sky.forEach((c,i)=>g.box(0,horizon*i/10,1,horizon/10+.002,c))
    const sun=.71-center*.023
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12,b=a+Math.PI/12
      g.tri(sun,.287,sun+Math.cos(a)*.061*aspect,.287+Math.sin(a)*.061,
        sun+Math.cos(b)*.061*aspect,.287+Math.sin(b)*.061,0xffefa2)
    }
    for(let i=0;i<12;i++){
      const peak=i*.106-.08-center*.023,y=.25+.059*Math.sin(i*4.4)
      g.tri(peak-.15,horizon,peak,y,peak+.12,horizon,0x9876a0)
      g.tri(peak-.065,horizon,peak,y,peak+.12,horizon,0x6a6499)
    }
    g.surface(horizon,(d*.83)%(Math.PI*2))
    function bank(side,s){
      const base=side*1.55
      const height=z=>1.75+.73*Math.sin(z*.46+side)+.22*Math.cos(z*3.7)
      const low=project(base,0,s),next=project(base,0,s+1)
      const ledge=project(side*1.82,.16,s),other=project(side*1.82,.16,s+1)
      const cliff=project(side*2.72,height(s),s),far=project(side*2.72,height(s+1),s+1)
      g.quad(...low,...next,...other,...ledge,side<0?0xe1a174:0xffc887)
      g.tri(...ledge,...other,...far,side<0?0x885f83:0xc57373)
      g.tri(...ledge,...far,...cliff,side<0?0x684f79:0xe99471)
      g.quad(...low,...next,...project(side*1.48,0,s+1),...project(side*1.48,0,s),0xffe3ae)
      if((s+side)%3===0){
        const tree=side*1.81
        for(const y of [.14,.42]){
          g.tri(...project(tree-.26,y,s),...project(tree,y+.62,s),...project(tree+.26,y,s),0x174d66)
          g.tri(...project(tree,y,s),...project(tree,y+.62,s),...project(tree+.26,y,s),0x237274)
        }
      }
    }
    function gate(s,i){
      const gx=lane(i),active=i===game.index
      for(const sign of [-1,1]){
        const side=gx+opening*sign
        for(let j=0;j<4;j++){
          const y=j*.2
          g.quad(...project(side-.028,y,s),...project(side+.028,y,s),...project(side+.028,y+.2,s),
            ...project(side-.028,y+.2,s),j%2?0xfff5d2:0xda465c)
        }
        g.tri(...project(side,.84,s),...project(side,.55,s),...project(side+sign*.32,.68,s),active?0xff443b:0xaf4966)
      }
      if(i===gameplay.gates-1){
        for(let j=0;j<8;j++){
          const l=gx-opening+opening*j*.25,r=l+opening*.25
          g.quad(...project(l,.84,s),...project(r,.84,s),...project(r,.72,s),...project(l,.72,s),j%2?0xffffff:0x222046)
        }
      }
      if(active)g.tri(...project(gx-.14,.54,s),...project(gx+.14,.54,s),...project(gx,.32,s),0xffef70)
    }
    // Paint from the far end towards the camera, using world coordinates for
    // the riverbanks, hull, wake and the same gates used by the collision test.
    for(let s=Math.floor(d)+32;s>=Math.floor(d)-1;s--){
      bank(-1,s);bank(1,s)
      if(s>0&&s%spacing===0&&s/spacing<=gameplay.gates)gate(s,s/spacing-1)
    }
    const bob=.02*Math.sin(d*6)
    const bow=project(x,.08+bob,d+.43),stern=project(x,.02+bob,d-.17)
    for(const sign of [-1,1]){
      const side=project(x+sign*.24,.14+bob,d-.28)
      g.tri(...project(x+sign*.13,0,d),...project(x+sign*.39,0,d-.83),...project(x+sign*.21,0,d-.63),0xb4fbf8)
      g.tri(...bow,...side,...stern,sign<0?0xfff6cd:0xff8a50)
      g.tri(...bow,...project(x,.38+bob,d),...project(x+sign*.145,.1+bob,d-.23),sign<0?0xffbf52:0xffeb9f)
    }
    if(v.ready&&!v.done){
      const y=1-v.bottom/v.height-.041
      const target=.5+lane(game.index)/2.2
      g.box(.03,y,.94,.013,0x143657)
      g.box(target-opening/2.2,y,opening/1.1,.013,0x78ffe3)
      g.box(.49+x/2.2,y-.012,.02,.037,0xffc34f)
    }
    g.hud(v.done?game.score:game.index,game.remaining/(seconds*1000),{
      target:gameplay.gates,won:game.result==='冲过终点',hint,
      goal:seconds+' 秒过 '+gameplay.gates+' 道旗门，漏门罚 '+game.penalty/1000+' 秒',
      counter:Math.ceil(game.remaining/1000)+' 秒   漏 '+game.misses})
  }
  return {reset,update,draw,hint}
}
