// Same projected geometry as the GL course. No GPU, readback, offscreen or network required.
module.exports=function graphics(v){
  const c=v.canvas.getContext('2d')
  if(!c)throw Error('无法创建 2D 画布')
  v.backend='canvas2d'
  const palette=new Map()
  function ink(n){
    if(!palette.has(n))palette.set(n,'#'+n.toString(16).padStart(6,'0'))
    c.fillStyle=palette.get(n)
  }
  function box(x,y,w,h,color){
    ink(color)
    c.fillRect(x*v.canvas.width,y*v.canvas.height,w*v.canvas.width,h*v.canvas.height)
  }
  function face(x,y,b,d,e,f,color){
    const w=v.canvas.width,h=v.canvas.height
    ink(color)
    c.beginPath();c.moveTo(x*w,y*h);c.lineTo(b*w,d*h);c.lineTo(e*w,f*h)
  }
  function tri(x,y,b,d,e,f,color){
    face(x,y,b,d,e,f,color);c.fill()
  }
  function quad(x,y,b,d,e,f,g,h,color){
    face(x,y,b,d,e,f,color);c.lineTo(g*v.canvas.width,h*v.canvas.height);c.fill()
  }
  function hud(score,ratio,{goal,hint,target,won,counter}){
    const w=v.canvas.width,h=v.canvas.height,s=v.scale
    const font=Math.min(w*.047,h*.051,22*s)
    const top=Math.max(v.top*s+font*.65,h*.052)
    const accent=won===false?0xffa990:0x79efd7
    function label(text,y,size,color){
      ink(color);c.textAlign='center';c.textBaseline='middle'
      c.font='bold '+Math.round(size)+'px sans-serif'
      c.fillText(text,w/2,y,w*.91)
    }
    box(.08,(top-font*.56)/h,.84,.009,0x263866)
    box(.08,(top-font*.56)/h,.84*Math.max(0,Math.min(1,ratio)),.009,accent)
    if(v.ready&&!v.done){
      label(score+' / '+target+(counter?'    '+counter:''),top+font*.7,font,0xffdf91)
      return
    }
    box(.04,top/h,.92,font*2.9/h,0x101932)
    label(v.done?v.result:v.options.title,top+font*.8,font*1.1,0xffdf91)
    label(v.done?'本局 '+score+'   ·   最佳 '+v.best:goal,top+font*2.08,font*.8,0xf1f4ff)
    const bottom=h-v.bottom*s-font
    box(.075,(bottom-font*.8)/h,.85,font*1.6/h,0x101932)
    label(v.done?'轻触再玩':hint,bottom,font*.86,accent)
  }
  return {box,tri,quad,hud}
}
