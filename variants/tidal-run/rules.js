// A reef is positioned by the instant at which it passes the boat, in milliseconds.
// This keeps the time for steering identical on wide and narrow screens.
const interval=1650,halfBoat=.045,boatMs=92,reefMs=68,contact=boatMs+reefMs
function course(seconds,seed=0){
  const end=seconds*1000,first=seconds===1?680:1500
  const count=1+Math.floor((end-first-200)/interval)
  function row(i){
    const n=(Math.imul(i+1,2654435761)^seed)>>>0
    const left=(i+(seed&1))%2===0
    const offset=i===0 ? .28 : .25+((n^(n>>>13))&255)/1900
    return {at:first+i*interval,center:left?offset:1-offset,gap:Math.max(.14,.205-i*.004)}
  }
  return {count,row,end}
}

function voyage(settings,seconds,seed){
  const track=course(seconds,seed)
  const state={track,time:0,lane:.5,index:0,lives:settings.lives,cleared:0,hitAt:-1000,result:'',advance,
    get score(){return Math.floor(state.time/100)+state.cleared*10}}
  let hit=false
  function advance(now,target){
    if(state.result||!Number.isFinite(now)||now<=state.time)return
    const start=state.time,from=state.lane
    const to=Number.isFinite(target)?Math.max(.055,Math.min(.945,target)):from
    const laneAt=ms=>from+Math.sign(to-from)*Math.min(Math.abs(to-from),(ms-start)*.0011)
    now=Math.min(track.end,now)
    while(state.index<track.count){
      const {at,center,gap}=track.row(state.index)
      const enter=Math.max(start,at-contact),exit=Math.min(now,at+contact)
      if(enter>exit)break
      // Lane is monotone during one input step. Test the whole overlap, including
      // a change of lane after the bow has already cleared the reef.
      const unsafe=ms=>Math.abs(laneAt(ms)-center)>gap-halfBoat+1e-9
      if(!hit&&(unsafe(enter)||unsafe(exit))){
        hit=true
        state.hitAt=unsafe(enter)?enter:exit
        if(--state.lives===0){
          state.result='触礁搁浅'
          now=state.hitAt
          break
        }
      }
      if(now<at+contact)break
      if(!hit)state.cleared++
      state.index++
      hit=false
    }
    state.lane=laneAt(now)
    state.time=now
    if(!state.result&&now>=track.end)state.result='平安抵港'
  }
  return state
}

// Cross-stream touch coordinates use the same bounds as the drawn riverbanks.
function layout(v){
  const wide=v.width>v.height,top=Math.min(v.height*.35,v.top+43)
  const bottom=Math.max(v.height*.65,v.height-v.bottom-35)
  const length=wide?v.width:bottom-top
  const bank=wide?top:Math.min(28,v.width*.066)
  const width=wide?bottom-top:v.width-2*bank
  const speed=Math.min(length*.00039,width*.00082)
  return {wide,top,bank,length,width,speed,origin:wide?length*.21:top+length*.79}
}
module.exports={course,voyage,layout,halfBoat,boatMs,reefMs,contact}
