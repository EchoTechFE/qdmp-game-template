function board({rows,columns,moves},seed=1){
  const total=rows*columns
  const cells=Array.from({length:total},(_,i)=>({lit:i===0,color:0}))
  const links=cells.map((_,i)=>[i>=columns?i-columns:-1,i%columns?i-1:-1,
    i+columns<total?i+columns:-1,i%columns<columns-1?i+1:-1].filter(n=>n>=0))
  // Each tile has a parent reached at an earlier step or by the same flood.
  // Following the colour cycle therefore always solves the board within the limit.
  const depth=[0]
  let state=(seed*2654435761)>>>0
  for(let i=1;i<total;i++){
    state=(Math.imul(state,1664525)+1013904223)>>>0
    const prior=Math.min(...links[i].filter(n=>n<i).map(n=>depth[n]))
    const jump=i===1?1:i===columns?2:(state>>>30)===1?2:1
    depth[i]=Math.min(moves,prior+jump)
    cells[i].color=(depth[i]-1+seed-1)%4
  }
  const game={cells,lit:1,left:moves,result:'',frontier,press}
  function frontier(i){
    return !!cells[i]&&!cells[i].lit&&links[i].some(n=>cells[n].lit)
  }
  function press(i){
    if(game.result||!frontier(i))return false
    const color=cells[i].color,queue=[]
    function add(n){
      if(!cells[n].lit&&cells[n].color===color){
        cells[n].lit=true;game.lit++;queue.push(n)
      }
    }
    for(let n=0;n<total;n++)if(frontier(n))add(n)
    for(let n=0;n<queue.length;n++)for(const next of links[queue[n]])add(next)
    game.left--
    if(game.lit===total)game.result='全阵点亮'
    else if(!game.left)game.result='步数用尽'
    return true
  }
  return game
}

function layout(v,{rows,columns}){
  const space=v.height-v.top-v.bottom
  const unit=Math.min(v.width*.87/columns,space*.60/rows)
  const x=(v.width-unit*columns)/2,y=v.top+space*.53-unit*rows/2
  function index(px,py){
    const u=(px-x)/unit,w=(py-y)/unit
    if(u<0||w<0||u>=columns||w>=rows)return -1
    if(Math.abs(u%1-.5)>.455||Math.abs(w%1-.5)>.455)return -1
    return Math.floor(w)*columns+Math.floor(u)
  }
  return {x,y,unit,index}
}
module.exports={board,layout}
