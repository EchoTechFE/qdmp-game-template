module.exports = function createScene(view) {
  const { cc, dispose } = require('./engine.js')()
  view.onDispose(dispose)
  const root = new cc.Node('Root')
  view.onDispose(() => root.removeAllChildren())
  const ctx = view.canvas.getContext('2d')
  if (!ctx) throw Error('无法创建 Canvas 2D 上下文')
  function draw() {
    ctx.clearRect(0, 0, view.canvas.width, view.canvas.height)
  }
  function reset() {}
  function update(dt) {}
  return { reset, update, draw }
}
