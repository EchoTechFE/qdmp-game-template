const {board,layout}=require('./rules.js')
module.exports=function lightGrid(v){
  const ctx=v.canvas.getContext('2d'),settings=v.options.gameplay
  if(!ctx)throw Error('暂时无法初始化 2D 画布')
  const palette=['#6ae8d0','#ffb36d','#ccacff','#7bc3ff']
  const ink=['#154554','#563646','#3c315d','#1a385c']
  let game,seed=0,dirty,seconds
  function reset(){
    game=board(settings,++seed)
    dirty=true;seconds=v.options.seconds
  }
  const score=()=>game.lit*10+(game.lit===game.cells.length?game.left*25:0)
  function settle(){if(game.result)v.finish(score(),game.result)}
  function press(){
    const index=layout(v,settings).index(v.x*v.width,v.y*v.height)
    if(!game.press(index)){
      if(index>=0&&!game.cells[index].lit)v.tip('先点亮与星光相邻的格子')
      return
    }
    dirty=true;settle()
  }
  function update(){
    if(!settings.timed)return
    const left=Math.max(0,Math.ceil(v.options.seconds-v.time))
    if(left!==seconds){dirty=true;seconds=left}
    if(!seconds){game.result='时间到';settle()}
  }
  function panel(x,y,w,h,r,fill,line){
    const c=ctx
    c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r)
    c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h)
    c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r)
    c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath()
    c.fillStyle=fill;c.fill()
    if(line){c.strokeStyle=line;c.lineWidth=1.6;c.stroke()}
  }
  function emblem(x,y,r,sides,color){
    ctx.fillStyle=color;ctx.beginPath()
    for(let i=0;i<sides;i++){
      const angle=i*Math.PI*2/sides-Math.PI/2
      const radius=sides===8&&i%2?r*.37:r
      const a=x+Math.cos(angle)*radius,b=y+Math.sin(angle)*radius
      if(i===0)ctx.moveTo(a,b)
      else ctx.lineTo(a,b)
    }
    ctx.closePath();ctx.fill()
  }
  function draw(){
    if(!dirty)return
    dirty=false
    const w=v.width,h=v.height,space=h-v.top-v.bottom
    const {x,y,unit}=layout(v,settings),size=unit*.90
    const font=Math.min(19,w/22,space/21)
    const label=(s,cy,px,col)=>{
      ctx.font='bold '+px+'px sans-serif';ctx.fillStyle=col;ctx.textAlign='center'
      ctx.textBaseline='middle';ctx.fillText(s,w/2,cy,w*.92)
    }
    ctx.setTransform(v.scale,0,0,v.scale,0,0)
    const bg=ctx.createLinearGradient(0,0,0,h)
    bg.addColorStop(0,'#1b284c');bg.addColorStop(1,'#070f29')
    ctx.fillStyle=bg;ctx.fillRect(0,0,w,h)
    for(let i=0;i<64;i++)emblem((i*.618%1)*w,(i*.137%1)*h,i%3+1,8,'#405a81')
    label(v.options.title,v.top+space*.075,font*1.52,'#fff1c1')
    label('已亮 '+game.lit+' / '+game.cells.length+'    剩余 '+game.left+' 步'+
      (settings.timed?'    '+seconds+' 秒':''),v.top+space*.162,font,'#a1e6e2')
    game.cells.forEach((cell,i)=>{
      const cx=x+(i%settings.columns+.5)*unit,cy=y+(Math.floor(i/settings.columns)+.5)*unit
      const color=palette[cell.color],edge=game.frontier(i)
      panel(cx-size/2,cy-size/2,size,size,size*.2,cell.lit?'#fff0bd':ink[cell.color],edge?color:null)
      emblem(cx,cy,size*(cell.lit?.32:.21),cell.lit?8:[6,3,4,5][cell.color],cell.lit?'#e28b2b':color)
    })
    label('点描边格，同色相邻格一起点亮',v.top+space*.922,font*.82,'#dae4ff')
    if(v.done){
      panel(w*.09,h*.36,w*.82,h*.28,18,'#0a1738f7','#627da6')
      label(game.result,h*.44,font*1.4,'#ffd37c')
      label('本局 '+score()+' 分   最佳 '+v.best+' 分',h*.52,font*.9,'#bdeef0')
      label('轻触再来',h*.586,font*.84,'#fff0bd')
    }
  }
  function refresh(){dirty=true}
  return {reset,press,update,draw,resize:refresh,resume:refresh,restartOnly:true,hint:'从左上角的星光开始，点亮整座灯阵'}
}
