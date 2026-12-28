const {tower}=require('./rules.js')
const graphics=require('./graphics.js')
module.exports=async function stack(v){
  const g=await graphics(v)
  const {gameplay:rules,seconds}=v.options
  const palette=[
    [0x79f5d0,0x38bfac,0x188b9b],[0x98e0ff,0x579fcf,0x3568a5],
    [0xc5b6ff,0x9285de,0x6352ad],[0xffacb9,0xe47996,0xb34784],
    [0xffda98,0xf6a66b,0xca615c]]
  let game
  function reset(){game=tower(rules,seconds)}
  function finish(){if(game.result)v.finish(game.score,game.result)}
  function press(){game.press();finish()}
  function update(dt){game.advance(rules.timed?Math.max(0,v.time-game.elapsed):dt);finish()}
  function draw(){
    const ratio=v.height/v.width,zoom=Math.min(.218,.17/ratio)
    const step=Math.min(.077,.065/ratio)
    const top=game.tiles[game.tiles.length-1]
    const focus=.61-Math.min(3,top.level)*.045
    function point(x,z,y){
      const u=x-top.x,d=z-top.z
      return [.5+(u-d)*zoom*ratio,focus+(u+d)*zoom*.46-(y-top.level)*step]
    }
    function block(tile,colors,fall=0){
      const {x,z,w,d,level}=tile
      const p=(i,j,k)=>point(x+i*w/2,z+j*d/2,level+k-fall)
      const a=p(-1,-1,0),b=p(1,-1,0),c=p(1,1,0),e=p(-1,1,0)
      const low=p(1,1,-1)
      g.quad(...e,...c,...low,...p(-1,1,-1),colors[1])
      g.quad(...c,...b,...p(1,-1,-1),...low,colors[2])
      g.quad(...a,...b,...c,...e,colors[0])
      g.quad(...e,...c,...p(1,1,-.045),...p(-1,1,-.045),0xfff2d4)
    }
    for(let i=0;i<42;i++)g.box(0,i/42,1,1/42+.001,0x151c46+i*0x020102)
    for(let i=0;i<54;i++){
      const x=(.079+i*.618)%1,y=(.18+i*.39)%1
      const s=(i%4===0?.006:.0025)
      g.box(x,y,s*ratio,s,i%3===0?0xffe3a3:0x9994cf)
    }
    for(let i=0;i<19;i++){
      const x=i/18-.02,y=.77+Math.sin(i*13.37)*.07
      g.box(x,y,.055,1-y,0x343967)
      for(let j=0;j<3;j++)if((i+j)%3)g.box(x+.012,y+.018+.027*j,.008,.011,0xae8cae)
    }
    if(!game.result&&game.fragment&&game.age<.55)block(game.fragment,palette[game.score%5],game.age*game.age*36)
    for(const tile of game.tiles)block(tile,palette[tile.level%5])
    if(!game.result)block(game.moving(),[0xffe7a1,0xffab57,0xed685f])
    if(game.missed)block(game.missed,[0xff9091,0xd04a71,0x732f67])
    g.hud(game.score,rules.timed?1-game.elapsed/seconds:game.score/rules.floors,
      {target:rules.floors,goal:(rules.timed?seconds+' 秒内':'')+'叠到 '+rules.floors+' 层，落空失败',
        hint:'轻触开始 · 对齐后轻触落下',won:game.score>=rules.floors})
  }
  return {reset,press,update,draw,hint:'轻触开始，方块对齐时再点一次'}
}
