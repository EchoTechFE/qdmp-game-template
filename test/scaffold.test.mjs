import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const catalog=JSON.parse(fs.readFileSync(new URL('../catalog.json', import.meta.url)))
test('catalog provides architecture entry points only',()=>{
  assert.equal(catalog.schema,2)
  assert.equal(catalog.kitApi,1)
  assert.equal(catalog.loader,'EMG')
  const folders=fs.readdirSync(new URL('../templates/',import.meta.url),{withFileTypes:true}).filter(f=>f.isDirectory()).map(f=>f.name)
  assert.deepEqual(folders.sort(),Object.keys(catalog.templates).sort())
  const config=name=>JSON.parse(fs.readFileSync(new URL('../'+name,import.meta.url)))
  assert.deepEqual(config('qdmp-config.json'),{loader:'EMG',appId:'',devAppId:'',name:'',gamePublic:{}})
  assert.deepEqual(config('frontend/qdmp.json'),{loader:'EMG',appId:'',name:''})
  const {local,remote,saves}=config('resources.json')
  assert.deepEqual([local,remote,saves],[[],[],[]])
  assert.deepEqual(Object.keys(catalog.templates).sort(),['canvas2d','pixi','webgl'])
  for(const [id,meta] of Object.entries(catalog.templates)){
    assert.equal(meta.adapter,id)
    assert.deepEqual(fs.readdirSync(new URL('../templates/'+id+'/',import.meta.url)),['play.js'])
    for(const key of ['gameplay','variants','title','tip','seconds'])assert(!Object.hasOwn(meta,key))
  }
})
