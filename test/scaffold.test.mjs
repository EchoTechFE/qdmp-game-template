import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const catalog=JSON.parse(fs.readFileSync(new URL('../catalog.json', import.meta.url)))
test('catalog provides architecture entry points only',()=>{
  assert.equal(catalog.schema,2)
  assert.deepEqual(Object.keys(catalog.templates).sort(),['canvas2d','cocos-node','pixi','webgl'])
  for(const [id,meta] of Object.entries(catalog.templates)){
    assert.equal(meta.adapter,id)
    assert.deepEqual(fs.readdirSync(new URL('../templates/'+id+'/',import.meta.url)),['play.js'])
    for(const key of ['gameplay','variants','title','tip','seconds'])assert(!Object.hasOwn(meta,key))
  }
})
