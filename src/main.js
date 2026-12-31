import { createWorld } from "./world.js";
import { Player } from "./player.js";
import { Camera } from "./camera.js";
import { Inclinometer } from "./inclinometer.js";
import { Cargo } from "./cargo.js";
import { renderScene } from "./renderer.js";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const world = createWorld();
const player = new Player(120, 880);
const camera = new Camera(window.innerWidth, window.innerHeight);
const inclinometer = new Inclinometer();
const cargo = new Cargo(1120, 930, 2220, 470);

const input = {
  left: false,
  right: false,
  jump: false,
  tiltLeft: false,
  tiltRight: false,
};

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const width = window.innerWidth;
  const height = window.innerHeight;

  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  camera.resize(width, height);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

window.addEventListener("keydown", (e) => {
  if (
    e.code === "ArrowLeft" ||
    e.code === "ArrowRight" ||
    e.code === "ArrowUp" ||
    e.code === "Space"
  ) {
    e.preventDefault();
  }
  if (e.code === "ArrowLeft" || e.code === "KeyA") input.left = true;
  if (e.code === "ArrowRight" || e.code === "KeyD") input.right = true;
  if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
    input.jump = true;
  }
  if (e.code === "KeyQ") input.tiltLeft = true;
  if (e.code === "KeyE") input.tiltRight = true;
  if (e.code === "KeyF") cargo.toggleCarry(player);
});

window.addEventListener("keyup", (e) => {
  if (e.code === "ArrowLeft" || e.code === "KeyA") input.left = false;
  if (e.code === "ArrowRight" || e.code === "KeyD") input.right = false;
  if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
    input.jump = false;
  }
  if (e.code === "KeyQ") input.tiltLeft = false;
  if (e.code === "KeyE") input.tiltRight = false;
});

let lastTime = performance.now();

function gameLoop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  player.update(dt, input, world, inclinometer, cargo);
  inclinometer.update(dt, input, player);
  cargo.update(dt, player, inclinometer);
  camera.update(dt, player, world);
  renderScene(ctx, world, player, camera, inclinometer, cargo, now / 1000);

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
