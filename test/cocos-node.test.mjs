// Trusted, freshly built template only. Never evaluate an arbitrary user's project here.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import vm from 'node:vm'
import {fileURLToPath,pathToFileURL} from 'node:url'

const templates=fileURLToPath(new URL('..',import.meta.url))
const sibling=name=>path.resolve(templates,'..',name)
const kit=process.env.QDMP_GAME_KIT||(['qdmp-game-kit','qd-game-cli'].map(sibling)
  .find(dir=>fs.existsSync(path.join(dir,'index.mjs'))))
assert.ok(kit,'设置 QDMP_GAME_KIT 或并列检出游戏执行库')
const {execute}=await import(pathToFileURL(path.resolve(kit,'index.mjs')))
const read=f=>fs.readFileSync(f,'utf8')
const compiler=process.env.QDMP_TEST_COMPILER
const fixture=Object.freeze({windowWidth:810,windowHeight:390,pixelRatio:1})
const profiles={
  android:{platform:'android',system:'Android 16',language:'zh_CN'},
  ios:{platform:'ios',system:'iOS 18',language:'en_US'},
  unknown:{platform:'unknown',language:'zh_CN'},
  missing:{}
}

function compile(dir,target){
  if(target==='qiandao')return new vm.Script(read(path.join(dir,'frontend/dist/main/logic.js')))
  const root=path.join(dir,'dist/wechat/minigame')
  return new vm.Script(fs.readdirSync(root).filter(f=>f.endsWith('.js')).map(f=>
    'modDefine('+JSON.stringify('./'+f)+',function(require,module,exports){\n'+read(path.join(root,f))+'\n})'
  ).join(';\n'))
}

async function round(script,target,info){
  const mods=new Map(),cache=new Map(),events={}
  function load(id){
    if(!cache.has(id)){
      const m={exports:{}}
      cache.set(id,m)
      assert.ok(mods.has(id),'未注册模块 '+id)
      mods.get(id)(load,m,m.exports)
    }
    return cache.get(id).exports
  }
  let page,frame,now=100,draws=0
  const noop=()=>{}
  const ctx={fillRect(){draws++},beginPath:noop,moveTo:noop,lineTo:noop,stroke:noop,fill:noop,arc:noop,fillText:noop}
  const canvas={width:810,height:390,getContext:()=>ctx,requestAnimationFrame(fn){frame=fn;return 1},cancelAnimationFrame(){frame=null}}
  const host={
    getSystemInfoSync:()=>Object.freeze({...fixture,...info}),getWindowInfo:()=>fixture,
    createOffscreenCanvas:()=>({getContext:()=>({}),dispose:noop}),createCanvas:()=>canvas,
    createSelectorQuery:()=>({select(){return this},fields:noop,exec(fn){fn([{node:canvas,width:810,height:390}])}})
  }
  for(const key of ['TouchStart','TouchMove','TouchEnd','TouchCancel','Hide','Show','WindowResize'])host['on'+key]=fn=>{events[key]=fn}
  Object.freeze(host)
  const env={Date:class extends Date{static now(){return now}},console,setTimeout,clearTimeout,
    modDefine:(id,fn)=>mods.set(id,fn),App:noop,Page(p){page=p;p.setData=data=>Object.assign(p.data,data)}}
  env[target==='wechat'?'wx':'qd']=host
  script.runInNewContext(env)
  try{
    let view=await load(target==='wechat'?'./game.js':'pages/game/index')
    if(target==='qiandao'){
      page.onShow()
      page.onReady()
      await new Promise(resolve=>setImmediate(resolve))
      assert.ok(page.scene&&!page.failed,page.data.status)
      view=page.v
      for(const [key,method] of Object.entries({TouchStart:'begin',TouchEnd:'end',Hide:'onHide',Show:'onShow'}))
        events[key]=e=>page[method](e)
    }else assert.equal(view.status,'running')
    assert.match(view.label,/Cocos 3\.8\.8/)
    assert.ok(draws>0,'未提交首帧')
    function tick(){
      now+=80
      const next=frame
      frame=null
      next?.()
      assert.ok(!page?.failed&&view.status!=='failed',page?.data.status)
    }
    function tap(){
      const e={changedTouches:[{identifier:1,clientX:270,clientY:140}]}
      events.TouchStart(e);events.TouchEnd(e)
    }
    function finish(){
      for(let i=0;i<120&&!view.done;i++)tick()
      assert.ok(view.done,'未结算')
    }
    // First destination is lane 0. Switching early must send the train to lane 1.
    tap();tick();tick()
    assert.ok(view.time>0)
    events.Hide()
    const paused=view.time
    tick()
    assert.equal(view.time,paused)
    events.Show();tick()
    tap();finish()
    assert.equal(view.score,0)
    assert.equal(view.result,'进错站台')
    // Restart, deliver the first train, then switch for the second destination.
    tap();tick()
    assert.equal(view.done,false)
    for(let i=0;i<41;i++)tick()
    tap();finish()
    assert.equal(view.score,2)
    assert.equal(view.result,'全部到站')
  }finally{page?.onUnload()}
}

test('Cocos 双端独立工程不依赖宿主方向监听',async t=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'qdmp-cocos-'))
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
  const target=path.join(root,'rail')
  const run=command=>execute(command,{target,templates,compiler,prompt:'切轨送2列火车'})
  const expected=JSON.parse(read(path.join(templates,'catalog.json'))).templates['cocos-node'].compatibility
  const checked=await run('doctor')
  assert.ok(expected&&checked.cocos?.compatibility===expected,'请更新 Kit 后再生成 Cocos 工程')
  const spec=await run('init')
  assert.equal(spec.template,'cocos-node')
  assert.equal(spec.gameplay.trains,2)
  const lock=JSON.parse(read(path.join(target,'template.lock.json')))
  for(const data of [lock,await run('inspect'),await run('build'),await run('verify')]){
    assert.equal(data.compatibility,expected)
    assert.equal(data.engineSha256,checked.cocos.engineSha256)
  }
  for(const platform of ['wechat','qiandao']){
    const script=compile(target,platform)
    for(const [name,info] of Object.entries(profiles))
      await t.test(platform+' '+name,()=>round(script,platform,info))
  }
  const file=path.join(target,'source/runtime/engine.js')
  const original=read(file)
  const broken=original.replace(",'DeviceOrientationChange'",'')
  assert.notEqual(original,broken)
  fs.writeFileSync(file,broken)
  for(const command of ['inspect','build','verify'])
    await assert.rejects(async()=>run(command),/Cocos engine\.js/)
  fs.writeFileSync(file,original)
  assert.equal((await run('verify')).verified,true)
})
