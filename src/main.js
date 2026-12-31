import { createWorld, updateWorld } from "./world.js";
import { Player } from "./player.js";
import { Camera } from "./camera.js";
import { Inclinometer } from "./inclinometer.js";
import { Cargo } from "./cargo.js";
import { sound } from "./audio.js";
import { ParticleSystem } from "./particles.js";
import { renderScene } from "./renderer.js";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const world = createWorld();
let player = new Player(120, 880);
const camera = new Camera(window.innerWidth, window.innerHeight);
let inclinometer = new Inclinometer();
let cargo = new Cargo(1120, 930, 2820, 140);
const particles = new ParticleSystem();
let currentLevel = 1;

const endOverlay = document.getElementById("end-overlay");
const endTitle = document.getElementById("end-title");
const endSubtitle = document.getElementById("end-subtitle");
const btnRestart = document.getElementById("btn-restart");
const btnNext = document.getElementById("btn-next");

function resetRun(levelDelta = 0) {
  currentLevel += levelDelta;
  player = new Player(120, 880);
  inclinometer = new Inclinometer();
  cargo = new Cargo(1120, 930, 2820, 140);
  particles.particles.length = 0;
  endOverlay.classList.add("hidden");
}

btnRestart.addEventListener("click", () => resetRun(0));
btnNext.addEventListener("click", () => resetRun(1));

const btnMute = document.getElementById("btn-mute");
btnMute.addEventListener("click", () => {
  sound.init();
  const muted = sound.toggleMute();
  btnMute.textContent = muted ? "🔇" : "🔊";
});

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
  sound.init();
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
    if (!input.jump && player.onGround) {
      sound.playJump();
      particles.emit(player.x + player.width / 2, player.y + player.height, 6, "#d9c3a3");
    }
    input.jump = true;
  }
  if (e.code === "KeyQ") input.tiltLeft = true;
  if (e.code === "KeyE") input.tiltRight = true;
  if (e.code === "KeyS" || e.code === "ArrowDown") input.tuck = true;
  if (e.code === "KeyF") {
    const wasCarried = cargo.carried;
    cargo.toggleCarry(player);
    if (!wasCarried && cargo.carried) {
      sound.playPickup();
      particles.emit(cargo.x + cargo.width / 2, cargo.y + cargo.height / 2, 10, "#e8a838");
    }
  }
  if (e.code === "KeyR") resetRun(0);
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

window.addEventListener("blur", () => {
  input.left = false;
  input.right = false;
  input.jump = false;
  input.tiltLeft = false;
  input.tiltRight = false;
  input.tuck = false;
});

let lastTime = performance.now();
const CYCLE_COLORS = ["cyan", "amber", "red"];
const CYCLE_DURATION = 4.0; // seconds per color phase

function gameLoop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  const cycleDuration = Math.max(2.4, CYCLE_DURATION - (currentLevel - 1) * 0.4);
  const elapsedSec = now / 1000;
  const totalCycle = CYCLE_COLORS.length * cycleDuration;
  const cyclePos = elapsedSec % totalCycle;
  const phaseIndex = Math.floor(cyclePos / cycleDuration);
  const activeColor = CYCLE_COLORS[phaseIndex];
  const phaseProgress = (cyclePos % cycleDuration) / cycleDuration;
  const barrierCycle = {
    activeColor,
    nextColor: CYCLE_COLORS[(phaseIndex + 1) % CYCLE_COLORS.length],
    remaining: cycleDuration - (cyclePos % cycleDuration),
    progress: phaseProgress,
  };

  if (!cargo.delivered && !cargo.failed) {
    updateWorld(world, elapsedSec);
    player.update(dt, input, world, inclinometer, cargo, activeColor);
    inclinometer.update(dt, input, player);
    cargo.update(dt, player, inclinometer, input, world);
    particles.update(dt);
  } else if (endOverlay.classList.contains("hidden")) {
    endOverlay.classList.remove("hidden");
    if (cargo.delivered) {
      sound.playWin();
      particles.emit(cargo.x + cargo.width / 2, cargo.y, 18, "#6b9e64");
      endTitle.textContent = `Level ${currentLevel} Complete!`;
      endSubtitle.textContent =
        "The tapestry bale reached the Grand Loft summit safely.";
      btnNext.classList.remove("hidden");
    } else {
      sound.playFail();
      endTitle.textContent = "Cargo Lost!";
      endSubtitle.textContent = cargo.failReason;
      btnNext.classList.add("hidden");
    }
  }
  camera.update(dt, player, world);
  renderScene(
    ctx,
    world,
    player,
    camera,
    inclinometer,
    cargo,
    barrierCycle,
    particles,
    elapsedSec
  );

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
