// Coordinates are in world units, independent of screen aspect ratio.
function tower({floors,timed},seconds){
  const halfPeriod=timed?Math.min(.8,seconds*.75/floors):.8
  const game={tiles:[{x:0,z:0,w:1,d:1,level:0}],age:0,score:0,elapsed:0,
    running:false,result:'',fragment:null,press,advance,moving}
  function moving(){
    const top=game.tiles[game.tiles.length-1],alongX=game.score%2===0
    const axis=alongX?'x':'z',size=alongX?'w':'d'
    const swing=top[size]*1.22*Math.cos(Math.PI*.5*game.age/halfPeriod)
    return {...top,[axis]:top[axis]+swing,level:top.level+1}
  }
  function press(){
    if(game.result)return
    if(!game.running){game.running=true;return}
    const top=game.tiles[game.tiles.length-1],tile=moving()
    const axis=game.score%2?'z':'x',size=axis==='x'?'w':'d'
    const delta=tile[axis]-top[axis],overhang=Math.abs(delta)
    if(overhang>=top[size]){
      game.result='方块落空'
      game.missed=tile
      return
    }
    if(overhang<=top[size]*.055){
      tile[axis]=top[axis]
      game.fragment=null
    }else{
      // Intersect the two footprints. Only the unsupported strip falls away.
      const edge=top[axis]+Math.sign(delta)*(top[size]+overhang)/2
      game.fragment={...tile,[axis]:edge,[size]:overhang}
      tile[size]=top[size]-overhang
      tile[axis]=top[axis]+delta/2
    }
    game.tiles.push(tile)
    if(game.tiles.length>12)game.tiles.shift()
    game.age=0
    if(++game.score===floors)game.result='高塔落成'
  }
  function advance(dt){
    if(!game.running||game.result||!Number.isFinite(dt)||dt<=0)return
    game.age+=dt
    game.elapsed+=dt
    if(timed&&game.elapsed+1e-8>=seconds)game.result='时间到'
  }
  return game
}
module.exports={tower}
