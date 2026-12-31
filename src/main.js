import { createWorld, updateWorld } from "./world.js";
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
const cargo = new Cargo(1120, 930, 2820, 140);

const input = {
  left: false,
  right: false,
  jump: false,
  tiltLeft: false,
  tiltRight: false,
  tuck: false,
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
  if (e.code === "KeyS" || e.code === "ArrowDown") input.tuck = true;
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
  if (e.code === "KeyS" || e.code === "ArrowDown") input.tuck = false;
});

let lastTime = performance.now();
const CYCLE_COLORS = ["cyan", "amber", "red"];
const CYCLE_DURATION = 4.0; // seconds per color phase

function gameLoop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  const elapsedSec = now / 1000;
  const totalCycle = CYCLE_COLORS.length * CYCLE_DURATION;
  const cyclePos = elapsedSec % totalCycle;
  const phaseIndex = Math.floor(cyclePos / CYCLE_DURATION);
  const activeColor = CYCLE_COLORS[phaseIndex];
  const phaseProgress = (cyclePos % CYCLE_DURATION) / CYCLE_DURATION;
  const barrierCycle = {
    activeColor,
    nextColor: CYCLE_COLORS[(phaseIndex + 1) % CYCLE_COLORS.length],
    remaining: CYCLE_DURATION - (cyclePos % CYCLE_DURATION),
    progress: phaseProgress,
  };

  updateWorld(world, elapsedSec);
  player.update(dt, input, world, inclinometer, cargo, activeColor);
  inclinometer.update(dt, input, player);
  cargo.update(dt, player, inclinometer, input, world);
  camera.update(dt, player, world);
  renderScene(
    ctx,
    world,
    player,
    camera,
    inclinometer,
    cargo,
    barrierCycle,
    elapsedSec
  );

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
