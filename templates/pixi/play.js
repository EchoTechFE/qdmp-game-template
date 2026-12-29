module.exports = function createScene(view) {
  const { P, renderer } = require('./renderer.js')(view)
  const stage = new P.Container()
  view.onDispose(() => stage.destroy({ children: true }))
  function resize() { renderer.resize(view.width, view.height) }
  function draw() { renderer.render(stage) }
  function reset() {}
  function update(dt) {}
  return { reset, update, draw, resize }
}
