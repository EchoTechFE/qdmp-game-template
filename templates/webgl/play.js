module.exports = async function createScene(view) {
  let graphics, ctx
  try {
    graphics = await require('./graphics.js')(view)
  } catch (error) {
    if (!view.options.allow2D || error.code !== 'EMG_GL_UNAVAILABLE') throw error
    ctx = view.canvas.getContext('2d')
    if (!ctx) throw error
    view.backend = 'canvas2d'
    view.glRoute = '2D 兼容'
  }
  function draw() {
    if (ctx) {
      ctx.fillStyle = '#000000'
      ctx.fillRect(0, 0, view.width, view.height)
      return
    }
    graphics.box(0, 0, 1, 1, 0x000000)
    graphics.present()
  }
  function reset() {}
  function update(dt) {}
  return { reset, update, draw }
}
