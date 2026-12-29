module.exports = async function createScene(view) {
  const graphics = await require('./graphics.js')(view)
  function draw() {
    graphics.box(0, 0, 1, 1, 0x000000)
    graphics.present()
  }
  function reset() {}
  function update(dt) {}
  return { reset, update, draw }
}
