export const WORLD_WIDTH = 3000;
export const WORLD_HEIGHT = 1100;

export const THREAD_PALETTE = [
  "#e05a47", // madder red
  "#e8a838", // saffron gold
  "#3b8ea5", // indigo teal
  "#6b9e64", // sage green
  "#c96480", // rosewood
  "#d9c3a3", // natural linen
  "#7b5ea7", // royal plum
];

export function createWorld() {
  // Wooden platforms (x, y, width, height, kind)
  const platforms = [
    // Main loft floor
    { x: 0, y: 960, width: WORLD_WIDTH, height: 140, kind: "floor" },

    // Lower-left & center-left workbenches / platforms
    { x: 140, y: 820, width: 280, height: 24, kind: "plank" },
    { x: 520, y: 740, width: 320, height: 24, kind: "plank" },
    { x: 180, y: 610, width: 260, height: 24, kind: "plank" },

    // Upper-left mezzanine
    { x: 540, y: 490, width: 380, height: 26, kind: "beam" },

    // Center catwalk
    { x: 1000, y: 640, width: 420, height: 26, kind: "beam" },
    { x: 1060, y: 420, width: 300, height: 24, kind: "plank" },

    // Right-side tiered loft
    { x: 1520, y: 780, width: 340, height: 24, kind: "plank" },
    { x: 1920, y: 680, width: 340, height: 24, kind: "plank" },
    { x: 1580, y: 540, width: 320, height: 26, kind: "beam" },
    { x: 1980, y: 430, width: 280, height: 24, kind: "plank" },

    // Sloped bridge platform for cargo transport
    { x: 760, y: 960, width: 340, height: 22, kind: "slope", yEnd: 870 },

    // Steep switchback path (alternating right -> left -> right slopes)
    { x: 1180, y: 960, width: 300, height: 20, kind: "slope", yEnd: 830 },
    { x: 1480, y: 830, width: 110, height: 20, kind: "plank" },
    { x: 1200, y: 700, width: 280, height: 20, kind: "slope", yEnd: 830 },
    { x: 1090, y: 700, width: 110, height: 20, kind: "plank" },
    { x: 1200, y: 700, width: 300, height: 20, kind: "slope", yEnd: 570 },
    { x: 1500, y: 570, width: 140, height: 22, kind: "beam" },

    // Phase 8: First Challenge Area (narrow platforms, slopes, two-node balance beams)
    { x: 1690, y: 550, width: 95, height: 18, kind: "plank" },
    { x: 1830, y: 550, width: 180, height: 18, kind: "balance-beam" },
    { x: 2050, y: 550, width: 140, height: 18, kind: "slope", yEnd: 470 },
    { x: 2190, y: 470, width: 120, height: 22, kind: "beam" },

    // Phase 14: Advanced Switchback Routes (longer, steeper, narrow turns)
    { x: 1920, y: 390, width: 270, height: 18, kind: "slope", yEnd: 470 },
    { x: 1830, y: 390, width: 90, height: 18, kind: "plank" },
    { x: 1920, y: 390, width: 260, height: 18, kind: "slope", yEnd: 310 },
    { x: 2180, y: 310, width: 85, height: 18, kind: "plank" },
    { x: 1930, y: 260, width: 250, height: 18, kind: "slope", yEnd: 310 },
    { x: 1790, y: 260, width: 140, height: 18, kind: "balance-beam" },
    { x: 1930, y: 260, width: 270, height: 18, kind: "slope", yEnd: 200 },
    { x: 2200, y: 200, width: 130, height: 22, kind: "beam" },

    // Phase 17: Grand Loft Extension (rotating platforms, narrow bridges, final gallery)
    {
      x: 2380,
      y: 230,
      width: 150,
      height: 18,
      kind: "rotating",
      maxTilt: 0.22,
      speed: 1.3,
      phase: 0.4,
      currentAngle: 0,
    },
    { x: 2575, y: 260, width: 90, height: 18, kind: "plank" },
    {
      x: 2700,
      y: 285,
      width: 110,
      height: 18,
      kind: "rotating",
      maxTilt: 0.18,
      speed: 1.6,
      phase: 2.0,
      currentAngle: 0,
    },
    { x: 2810, y: 300, width: 150, height: 22, kind: "beam" },
    {
      x: 2910,
      y: 220,
      baseX: 2910,
      baseY: 220,
      width: 80,
      height: 18,
      kind: "moving",
      moveX: 0,
      moveY: 65,
      speed: 1.8,
      phase: 0.3,
      dx: 0,
      dy: 0,
    },
    { x: 2790, y: 140, width: 130, height: 22, kind: "beam" },

    // Moving platforms (horizontal & vertical)
    {
      x: 840,
      y: 640,
      baseX: 840,
      baseY: 640,
      width: 120,
      height: 20,
      kind: "moving",
      moveX: 90,
      moveY: 0,
      speed: 1.4,
      phase: 0,
      dx: 0,
      dy: 0,
    },
    {
      x: 1690,
      y: 720,
      baseX: 1690,
      baseY: 720,
      width: 110,
      height: 20,
      kind: "moving",
      moveX: 0,
      moveY: 85,
      speed: 1.6,
      phase: 1.2,
      dx: 0,
      dy: 0,
    },
    {
      x: 1650,
      y: 260,
      baseX: 1650,
      baseY: 260,
      width: 100,
      height: 18,
      kind: "moving",
      moveX: 55,
      moveY: 0,
      speed: 1.3,
      phase: 0.6,
      dx: 0,
      dy: 0,
    },
  ];

  // Weaving machines (looms) placed on the floor and platforms
  const looms = [
    {
      id: "loom-floor-left",
      x: 220,
      y: 960,
      width: 170,
      height: 150,
      colors: ["#e05a47", "#e8a838", "#3b8ea5"],
      phase: 0.0,
    },
    {
      id: "loom-center-floor",
      x: 1100,
      y: 960,
      width: 210,
      height: 165,
      colors: ["#3b8ea5", "#d9c3a3", "#c96480", "#e8a838"],
      phase: 1.4,
    },
    {
      id: "loom-mezzanine",
      x: 640,
      y: 490,
      width: 160,
      height: 140,
      colors: ["#6b9e64", "#e8a838", "#7b5ea7"],
      phase: 2.6,
    },
    {
      id: "loom-right-mid",
      x: 1620,
      y: 780,
      width: 165,
      height: 145,
      colors: ["#c96480", "#e05a47", "#d9c3a3"],
      phase: 0.8,
    },
    {
      id: "loom-right-floor",
      x: 1980,
      y: 960,
      width: 190,
      height: 155,
      colors: ["#7b5ea7", "#3b8ea5", "#e8a838"],
      phase: 3.1,
    },
  ];

  // Colorful hanging thread skeins & draped yarns from rafters
  const hangingThreads = [
    { x: 110, y: 120, length: 240, color: "#e05a47", swayOffset: 0.2 },
    { x: 132, y: 120, length: 210, color: "#e8a838", swayOffset: 0.9 },
    { x: 154, y: 120, length: 260, color: "#3b8ea5", swayOffset: 1.5 },
    { x: 470, y: 120, length: 190, color: "#c96480", swayOffset: 2.1 },
    { x: 492, y: 120, length: 230, color: "#6b9e64", swayOffset: 2.7 },
    { x: 940, y: 120, length: 250, color: "#7b5ea7", swayOffset: 0.5 },
    { x: 965, y: 120, length: 220, color: "#e8a838", swayOffset: 1.2 },
    { x: 990, y: 120, length: 270, color: "#e05a47", swayOffset: 1.9 },
    { x: 1460, y: 120, length: 210, color: "#3b8ea5", swayOffset: 2.4 },
    { x: 1484, y: 120, length: 245, color: "#d9c3a3", swayOffset: 3.0 },
    { x: 1870, y: 120, length: 230, color: "#c96480", swayOffset: 0.7 },
    { x: 1894, y: 120, length: 200, color: "#6b9e64", swayOffset: 1.4 },
    { x: 2240, y: 120, length: 250, color: "#e8a838", swayOffset: 2.2 },
    { x: 2264, y: 120, length: 220, color: "#e05a47", swayOffset: 2.9 },
  ];

  // Spool racks on platforms/floor
  const spoolRacks = [
    { x: 460, y: 960, colors: ["#e05a47", "#e8a838", "#3b8ea5", "#6b9e64"] },
    { x: 1030, y: 640, colors: ["#7b5ea7", "#c96480", "#d9c3a3", "#e8a838"] },
    { x: 1840, y: 960, colors: ["#3b8ea5", "#6b9e64", "#e05a47", "#7b5ea7"] },
    { x: 2040, y: 430, colors: ["#e8a838", "#c96480", "#3b8ea5", "#d9c3a3"] },
  ];

  // Loft skylights
  const skylights = [
    { x: 280, y: 40, width: 220, height: 60 },
    { x: 860, y: 40, width: 260, height: 60 },
    { x: 1500, y: 40, width: 240, height: 60 },
    { x: 2020, y: 40, width: 200, height: 60 },
  ];

  // Color-coded barriers (red: STABLE, amber: CARGO, cyan: FREE)
  const barriers = [
    {
      id: "barrier-cyan",
      x: 1050,
      y: 850,
      width: 18,
      height: 110,
      color: "cyan",
      label: "FREE",
    },
    {
      id: "barrier-amber",
      x: 1650,
      y: 460,
      width: 18,
      height: 110,
      color: "amber",
      label: "CARGO",
    },
    {
      id: "barrier-red",
      x: 2020,
      y: 440,
      width: 18,
      height: 110,
      color: "red",
      label: "STABLE",
    },
    {
      id: "barrier-upper-amber",
      x: 2185,
      y: 200,
      width: 18,
      height: 110,
      color: "amber",
      label: "CARGO",
    },
    {
      id: "barrier-final-red",
      x: 2610,
      y: 150,
      width: 18,
      height: 110,
      color: "red",
      label: "STABLE",
    },
  ];

  // Tangled warp thread obstacles (hang down over paths; tuck cargo with S/Down)
  const tangledThreads = [
    { x: 1320, y: 760, width: 46, height: 52 },
    { x: 1890, y: 448, width: 52, height: 54 },
    { x: 2040, y: 170, width: 50, height: 52 },
    { x: 2730, y: 185, width: 52, height: 52 },
  ];

  return {
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    platforms,
    looms,
    hangingThreads,
    spoolRacks,
    skylights,
    barriers,
    tangledThreads,
  };
}

export function updateWorld(world, time) {
  for (const plat of world.platforms) {
    if (plat.kind === "moving") {
      const prevX = plat.x;
      const prevY = plat.y;
      const offset = Math.sin(time * plat.speed + plat.phase);
      plat.x = plat.baseX + offset * plat.moveX;
      plat.y = plat.baseY + offset * plat.moveY;
      plat.dx = plat.x - prevX;
      plat.dy = plat.y - prevY;
    } else if (plat.kind === "rotating") {
      plat.currentAngle =
        Math.sin(time * plat.speed + plat.phase) * plat.maxTilt;
    }
  }
}
