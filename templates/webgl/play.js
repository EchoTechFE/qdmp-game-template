const init=require('./graphics.js')
module.exports=async function course(v){
  const g=await init(v)
  const {gates,missLimit,timed}=v.options.gameplay||{gates:12,missLimit:3,timed:true}
  const pace=timed?Math.min(8,Math.max(1,4*gates/(2.1*v.options.seconds*.9))):1
  const hint='左右拖动飞船对准光门'
  const goal='穿越 '+gates+' 道光门，漏 '+missLimit+' 次结束'+(timed?' · '+v.options.seconds+' 秒':'')
  let points,misses,z,turn
  const lane=n=>Math.sin(n*2.38)*.65
  const camera=()=>2*v.x-1
  function reset(){points=misses=0;z=5;turn=1}
  function update(dt){
    z-=dt*pace*(2.1+Math.min(points*.16,2.8))
    if(z<=1){
      if(Math.abs(lane(turn)-camera())<.34)points++
      else misses++
      turn++;z+=4
    }
    if(misses>=missLimit||points>=gates||(timed&&v.time>=v.options.seconds))
      v.finish(points,points>=gates?'全部穿越':misses>=missLimit?'错过光门':'时间到')
  }
  function draw(){
    // Project the road and successive gates into a unit viewport from camera space.
    const project=(x,y,depth)=>[.5+(x-camera())*.46/depth,.42+y*.46/depth]
    const aspect=v.height/v.width
    for(let i=0;i<12;i++)g.box(0,i*.035,1,.036,0x0e1534+i*0x050306)
    for(let i=1;i<=48;i++)g.box(i*.618%1,i*.39%1*.29,.004*aspect,.004,i%4?0x536198:0xc8cfff)
    for(let row=-11;row<7;row++){
      const radius=.103*Math.sqrt(1-(row/12)**2)*aspect
      g.box(.71-camera()*.033-radius,.36+row*.008,radius*2,row<-3?.009:.005,row<-3?0xffbf73:0xfe846a)
    }
    for(let i=0;i<16;i++){
      const x=i*.084-.14-camera()*.034,peak=.315+.06*Math.sin(i*5)
      g.tri(x-.11,.42,x,peak,x+.125,.42,0x362e64)
      g.tri(x,.42,x,peak,x+.125,.42,0x252655)
    }
    g.box(0,.42,1,.58,0x111936)
    g.box(0,.418,1,.005,0x9379ed)
    for(let i=0;i<=10;i++){
      const x=(i-5)*.36
      g.quad(...project(x,1,.75),...project(x+.012,1,.75),...project(x+.012,1,30),...project(x,1,30),0x42579c)
    }
    for(let j=15;j>=0;j--){
      const depth=(z-1)%1+j+.6
      g.box(0,project(0,1,depth)[1],1,.01/depth,0x42579c)
    }
    for(let i=4;i>=0;i--){
      const d=z+i*4,x=lane(turn+i),col=i?0x477e9c:0x55ffcf
      for(const x0 of [x-.38,x+.34]){
        const [a,b]=project(x0,-.42,d)
        g.box(a,b,.04*.46/d,1.42*.46/d,col)
      }
      const [a,b]=project(x-.38,-.42,d)
      g.box(a,b,.76*.46/d,.035*.46/d,col)
      if(!i){
        const w=.76*.46/d
        g.box(a,b,w,.003,0xd1ffed)
        g.tri(a+w*.44,b-.035,a+w*.56,b-.035,a+w*.5,b-.012,0x7dffe1)
      }
    }
    const wing=Math.min(.145,.13*aspect)
    g.tri(.5-wing*.16,.75,.5+wing*.16,.75,.5,.88+.015*Math.sin(v.time*32),0xff8553)
    g.tri(.5-wing*.08,.75,.5+wing*.08,.75,.5,.84,0xffffbe)
    g.tri(.5,.63,.5-wing,.8,.5,.756,0xffdc70);g.tri(.5,.63,.5+wing,.8,.5,.756,0xfe7860)
    g.tri(.5,.65,.5-wing*.18,.74,.5+wing*.18,.74,0x303668)
    g.tri(.5,.675,.5-wing*.09,.723,.5+wing*.09,.723,0x95efff)
    if(v.ready&&!v.done){
      if(missLimit<=5)for(let i=0;i<missLimit-misses;i++)g.box(.78+i*.035,.21,.022,.02,0xff896c)
      else g.box(.78,.21,.17*(1-misses/missLimit),.015,0xff896c)
    }
    g.hud(points,timed?1-v.time/v.options.seconds:points/gates,{
      goal,hint,target:gates,won:points>=gates,counter:'漏过 '+misses+' / '+missLimit})
  }
  return {reset,update,draw,hint:'左右拖动，漏 '+missLimit+' 次结束'}
}
