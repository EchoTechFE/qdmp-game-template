// Lengths use the same world units for the sprite bounds and the collision test.
const playerWidth=.108,boxWidth=.10,boxHeight=.108,speed=1.05
const contact=(playerWidth+boxWidth)/2
const gaps=[1.26,1.40,1.16,1.52]
const cycle=gaps.reduce((a,b)=>a+b,0)
function position(i){
  let x=1.28+Math.floor(i/gaps.length)*cycle
  for(let j=1;j<=i%gaps.length;j++)x+=gaps[j]
  return x
}
const cueStart=.51,cueEnd=.21
function timing({obstacles,timed},seconds){
  const travelTime=(position(obstacles-1)+contact)/speed
  // Scale the whole simulation, keeping jump arcs aligned with the same obstacle geometry.
  const pace=timed?Math.max(1,travelTime/(seconds*.9)):1
  const early=pace>1?Math.min(.95,cueStart+.15*speed*pace):cueStart
  return {pace,early,cueSeconds:(early-cueEnd)/(speed*pace)}
}
function race(settings,seconds){
  const {obstacles}=settings
  const {pace,early}=timing(settings,seconds)
  let queued=false
  const game={height:0,velocity:0,distance:position(0),travel:0,cleared:0,result:'',jump,advance,
    get cue(){return !queued&&!game.result&&!game.height&&game.velocity<=0&&game.distance>=cueEnd&&game.distance<=early}}
  function jump(){
    if(queued||game.height>0||game.velocity>0||game.result)return false
    // A fast course accepts one early tap and consumes it at the safe takeoff point.
    if(pace>1&&game.distance>cueStart&&(game.travel===0||game.distance<=early))queued=true
    else game.velocity=1.68
    return true
  }
  function advance(dt){
    if(!Number.isFinite(dt))return
    dt*=pace
    while(dt>0&&!game.result){
      // Short steps prevent missing narrow obstacles on slower devices.
      const step=Math.min(dt,1/120)
      dt-=step
      if(queued&&game.distance<=cueStart){queued=false;game.velocity=1.68}
      game.travel+=speed*step
      game.distance-=speed*step
      game.height+=game.velocity*step-2.4*step*step
      game.velocity-=4.8*step
      if(game.height<=0){game.height=0;game.velocity=0}
      if(Math.abs(game.distance)<contact&&game.height<boxHeight)game.result='撞到路障'
      else if(game.distance<=-contact){
        game.cleared++
        if(game.cleared>=obstacles)game.result='送达终点'
        else game.distance=position(game.cleared)-game.travel
      }
    }
  }
  return game
}
module.exports={race,timing,position,playerWidth,boxWidth,boxHeight}
