const positions=[-.65,.55,0,-.56,.65,.15],opening=.38,spacing=4
function lane(index){return positions[index%positions.length]}
function race({gates},seconds){
  const limit=seconds*1000,finish=seconds*840
  const penalty=Math.ceil(limit*(gates===1 ? .18 : .09)/100)*100
  const period=finish/gates
  const state={time:0,x:0,index:0,misses:0,passed:0,result:'',penalty,advance,
    get distance(){return state.time*spacing/period},
    get remaining(){return Math.max(0,limit-state.time-penalty*state.misses)},
    get score(){return state.passed*10+(state.index===gates?Math.floor(state.remaining/100):0)}}
  function advance(now,target){
    if(state.result||!Number.isFinite(now)||now<=state.time)return
    const goal=Number.isFinite(target)?Math.max(-1.1,Math.min(1.1,target)):state.x
    const speed=Math.max(.0016,1.6/period)
    while(now>state.time&&!state.result){
      const gateTime=(state.index+1)*finish/gates
      const step=Math.min(now,gateTime,limit-penalty*state.misses)
      state.x+=Math.sign(goal-state.x)*Math.min(Math.abs(goal-state.x),(step-state.time)*speed)
      state.time=step
      if(step>=gateTime){
        if(Math.abs(state.x-lane(state.index))<=opening+1e-9)state.passed++
        else state.misses++
        state.index++
      }
      if(!state.remaining)state.result='超出时限'
      else if(state.index===gates)state.result='冲过终点'
    }
  }
  return state
}
module.exports={lane,race,opening,spacing}
