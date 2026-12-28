const canvas = document.getElementById("game-canvas");
const context = canvas.getContext("2d");

if (!context) {
  throw new Error("This browser does not support the 2D canvas context.");
}

let viewportWidth = 0;
let viewportHeight = 0;
let previousFrameTime = 0;

function resizeCanvas() {
  const pixelRatio = window.devicePixelRatio || 1;
  viewportWidth = window.innerWidth;
  viewportHeight = window.innerHeight;
  canvas.width = Math.round(viewportWidth * pixelRatio);
  canvas.height = Math.round(viewportHeight * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

function update(deltaTime) {
  // Game state updates will be added in a later phase.
}

function render() {
  context.clearRect(0, 0, viewportWidth, viewportHeight);
}

function gameLoop(timestamp) {
  const deltaTime = previousFrameTime === 0 ? 0 : (timestamp - previousFrameTime) / 1000;
  previousFrameTime = timestamp;

  update(deltaTime);
  render();
  window.requestAnimationFrame(gameLoop);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
window.requestAnimationFrame(gameLoop);
