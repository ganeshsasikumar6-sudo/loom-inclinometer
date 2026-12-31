import { isBarrierPassable } from "./player.js";

export function renderScene(
  ctx,
  world,
  player,
  camera,
  inclinometer,
  cargo,
  barrierCycle,
  particles,
  time
) {
  const { viewportWidth: vw, viewportHeight: vh } = camera;

  // Clear viewport
  ctx.fillStyle = "#241a15";
  ctx.fillRect(0, 0, vw, vh);

  ctx.save();
  ctx.translate(-Math.round(camera.x), -Math.round(camera.y));

  drawLoftBackdrop(ctx, world);
  drawSkylightBeams(ctx, world);
  drawHangingThreads(ctx, world, time);
  drawPlatforms(ctx, world);
  drawSpoolRacks(ctx, world);
  drawLooms(ctx, world, time);
  drawTangledThreads(ctx, world);
  drawBarriers(
    ctx,
    world,
    inclinometer,
    cargo,
    barrierCycle ? barrierCycle.activeColor : null
  );
  if (cargo) drawCargoAndGoal(ctx, cargo, player);
  drawPlayer(ctx, player);
  if (particles) particles.draw(ctx);

  ctx.restore();

  if (inclinometer) {
    drawInclinometerHUD(ctx, inclinometer, vw);
    drawBalanceHUD(ctx, inclinometer, cargo, vw);
  }
  if (barrierCycle) {
    drawBarrierCycleHUD(ctx, barrierCycle, vw);
  }
  if (cargo && cargo.statusMessage) {
    drawCargoStatusBanner(ctx, cargo.statusMessage, vw);
  }
}

function drawLoftBackdrop(ctx, world) {
  // Warm plaster/timber wall
  const grad = ctx.createLinearGradient(0, 0, 0, world.height);
  grad.addColorStop(0, "#2f221b");
  grad.addColorStop(0.6, "#3a2a21");
  grad.addColorStop(1, "#261b15");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, world.width, world.height);

  // Vertical timber support posts
  ctx.fillStyle = "#231812";
  for (let x = 180; x < world.width; x += 380) {
    ctx.fillRect(x, 100, 26, world.height - 100);
  }

  // Ceiling rafters
  ctx.fillStyle = "#1d140f";
  ctx.fillRect(0, 0, world.width, 120);
  ctx.fillStyle = "#2b1d15";
  for (let x = 60; x < world.width; x += 160) {
    ctx.fillRect(x, 96, 20, 28);
  }
}

function drawSkylightBeams(ctx, world) {
  for (const sky of world.skylights) {
    // Window pane
    ctx.fillStyle = "#f4dfb6";
    ctx.fillRect(sky.x, sky.y, sky.width, sky.height);

    // Mullions
    ctx.fillStyle = "#2c1e16";
    ctx.fillRect(sky.x + sky.width / 2 - 4, sky.y, 8, sky.height);

    // Soft light beam into the loft
    const beamGrad = ctx.createLinearGradient(
      sky.x,
      sky.y + sky.height,
      sky.x,
      sky.y + 520
    );
    beamGrad.addColorStop(0, "rgba(255, 232, 185, 0.14)");
    beamGrad.addColorStop(1, "rgba(255, 232, 185, 0)");
    ctx.fillStyle = beamGrad;

    ctx.beginPath();
    ctx.moveTo(sky.x, sky.y + sky.height);
    ctx.lineTo(sky.x + sky.width, sky.y + sky.height);
    ctx.lineTo(sky.x + sky.width + 90, sky.y + 520);
    ctx.lineTo(sky.x - 50, sky.y + 520);
    ctx.closePath();
    ctx.fill();
  }
}

function drawHangingThreads(ctx, world, time) {
  for (const t of world.hangingThreads) {
    const sway = Math.sin(time * 1.4 + t.swayOffset) * 7;

    ctx.strokeStyle = t.color;
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(t.x, t.y);
    ctx.quadraticCurveTo(
      t.x + sway * 0.5,
      t.y + t.length * 0.55,
      t.x + sway,
      t.y + t.length
    );
    ctx.stroke();

    // Small tassel / skein knot at bottom
    ctx.fillStyle = t.color;
    ctx.beginPath();
    ctx.arc(t.x + sway, t.y + t.length, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPlatforms(ctx, world) {
  for (const plat of world.platforms) {
    if (plat.kind === "slope") {
      ctx.save();
      ctx.fillStyle = "#7c5335";
      ctx.beginPath();
      ctx.moveTo(plat.x, plat.y);
      ctx.lineTo(plat.x + plat.width, plat.yEnd);
      ctx.lineTo(plat.x + plat.width, plat.yEnd + plat.height);
      ctx.lineTo(plat.x, plat.y + plat.height);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "#9c6b46";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(plat.x, plat.y);
      ctx.lineTo(plat.x + plat.width, plat.yEnd);
      ctx.stroke();
      ctx.restore();
    } else if (plat.kind === "rotating") {
      ctx.save();
      const pivotX = plat.x + plat.width / 2;
      const pivotY = plat.y;
      ctx.translate(pivotX, pivotY);
      ctx.rotate(plat.currentAngle || 0);
      ctx.fillStyle = "#69452c";
      ctx.fillRect(-plat.width / 2, 0, plat.width, plat.height);
      ctx.fillStyle = "#3b8ea5";
      ctx.fillRect(-plat.width / 2, 0, plat.width, 4);
      ctx.fillStyle = "#f4d3a1";
      ctx.beginPath();
      ctx.arc(0, plat.height / 2, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (plat.kind === "floor") {
      ctx.fillStyle = "#5c3d28";
      ctx.fillRect(plat.x, plat.y, plat.width, plat.height);

      // Floorboard top trim
      ctx.fillStyle = "#7a5236";
      ctx.fillRect(plat.x, plat.y, plat.width, 10);

      // Plank seams
      ctx.strokeStyle = "#412a1b";
      ctx.lineWidth = 2;
      for (let x = 0; x < plat.width; x += 90) {
        ctx.beginPath();
        ctx.moveTo(x, plat.y);
        ctx.lineTo(x, plat.y + 10);
        ctx.stroke();
      }
    } else {
      const isBeam = plat.kind === "beam";
      const isBalanceBeam = plat.kind === "balance-beam";
      ctx.fillStyle = isBalanceBeam
        ? "#8a5a36"
        : isBeam
          ? "#69452c"
          : "#7c5335";
      ctx.fillRect(plat.x, plat.y, plat.width, plat.height);

      // Top highlight
      ctx.fillStyle = isBalanceBeam
        ? "#e8a838"
        : isBeam
          ? "#875c3d"
          : "#9c6b46";
      ctx.fillRect(plat.x, plat.y, plat.width, isBalanceBeam ? 3 : 5);

      // Bottom shadow
      ctx.fillStyle = "#3f2819";
      ctx.fillRect(plat.x, plat.y + plat.height - 4, plat.width, 4);

      // Support brackets
      ctx.fillStyle = "#4a301e";
      ctx.fillRect(plat.x + 14, plat.y + plat.height, 10, 14);
      ctx.fillRect(plat.x + plat.width - 24, plat.y + plat.height, 10, 14);
    }
  }
}

function drawSpoolRacks(ctx, world) {
  for (const rack of world.spoolRacks) {
    const baseW = 74;
    const baseH = 54;
    const left = rack.x;
    const top = rack.y - baseH;

    // Wooden stand
    ctx.fillStyle = "#5a3a24";
    ctx.fillRect(left, top, 6, baseH);
    ctx.fillRect(left + baseW - 6, top, 6, baseH);
    ctx.fillRect(left - 4, rack.y - 6, baseW + 8, 6);

    // Spools
    rack.colors.forEach((color, idx) => {
      const sx = left + 10 + idx * 15;
      const sy = top + 12;
      ctx.fillStyle = color;
      ctx.fillRect(sx, sy, 10, 26);
      ctx.fillStyle = "#d9c3a3";
      ctx.fillRect(sx - 1, sy - 2, 12, 3);
      ctx.fillRect(sx - 1, sy + 25, 12, 3);
    });
  }
}

function drawLooms(ctx, world, time) {
  for (const loom of world.looms) {
    const left = loom.x;
    const top = loom.y - loom.height;
    const w = loom.width;
    const h = loom.height;

    // Outer wooden frame
    ctx.fillStyle = "#5b3b24";
    ctx.fillRect(left, top, 12, h); // left post
    ctx.fillRect(left + w - 12, top, 12, h); // right post
    ctx.fillRect(left, top, w, 12); // top beam
    ctx.fillRect(left + 6, loom.y - 22, w - 12, 10); // lower breast beam

    // Vertical warp threads
    const warpStart = left + 22;
    const warpEnd = left + w - 22;
    ctx.strokeStyle = "rgba(240, 226, 200, 0.55)";
    ctx.lineWidth = 1.5;
    for (let wx = warpStart; wx <= warpEnd; wx += 7) {
      ctx.beginPath();
      ctx.moveTo(wx, top + 12);
      ctx.lineTo(wx, loom.y - 22);
      ctx.stroke();
    }

    // Woven tapestry section (colorful horizontal bands)
    const bandHeight = 10;
    const tapestryBottom = loom.y - 24;
    loom.colors.forEach((color, idx) => {
      ctx.fillStyle = color;
      ctx.fillRect(
        warpStart - 2,
        tapestryBottom - (idx + 1) * bandHeight,
        warpEnd - warpStart + 4,
        bandHeight - 1
      );
    });

    // Animated heddle bar
    const heddleY = top + 36 + Math.sin(time * 2.2 + loom.phase) * 6;
    ctx.fillStyle = "#8a5d3b";
    ctx.fillRect(left + 12, heddleY, w - 24, 6);

    // Animated shuttle gliding across
    const shuttleProgress = (Math.sin(time * 1.8 + loom.phase) + 1) / 2;
    const shuttleX =
      warpStart + shuttleProgress * (warpEnd - warpStart - 22);
    const shuttleY = tapestryBottom - loom.colors.length * bandHeight - 10;
    ctx.fillStyle = "#d99b52";
    ctx.fillRect(shuttleX, shuttleY, 22, 6);
  }
}

function drawPlayer(ctx, player) {
  const { x, y, width, height, facing, walkCycle, onGround } = player;
  const cx = x + width / 2;
  const legSwing = onGround ? Math.sin(walkCycle) * 5 : 4;

  // Shadow on ground/platform
  if (onGround) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    ctx.beginPath();
    ctx.ellipse(cx, y + height, 14, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Legs
  ctx.fillStyle = "#2d2623";
  ctx.fillRect(cx - 8 + legSwing * 0.5, y + height - 16, 6, 16);
  ctx.fillRect(cx + 2 - legSwing * 0.5, y + height - 16, 6, 16);

  // Tunic / body
  ctx.fillStyle = "#3b8ea5";
  ctx.fillRect(x + 5, y + 18, width - 10, 22);

  // Weaver's apron
  ctx.fillStyle = "#e6d3b3";
  ctx.fillRect(x + 8, y + 23, width - 16, 17);

  // Head
  ctx.fillStyle = "#f0c7a4";
  ctx.beginPath();
  ctx.arc(cx, y + 11, 10, 0, Math.PI * 2);
  ctx.fill();

  // Headband / scarf
  ctx.fillStyle = "#e05a47";
  ctx.fillRect(cx - 10, y + 4, 20, 4);

  // Eye
  ctx.fillStyle = "#1f1815";
  const eyeX = facing === 1 ? cx + 4 : cx - 6;
  ctx.fillRect(eyeX, y + 9, 2.5, 3);
}

function drawInclinometerHUD(ctx, inclinometer, viewportWidth) {
  const panelW = 210;
  const panelH = 166;
  const px = viewportWidth - panelW - 16;
  const py = 16;
  const stable = inclinometer.isStable;

  // Panel background with stable/unstable border feedback
  ctx.save();
  ctx.fillStyle = "rgba(24, 17, 13, 0.82)";
  ctx.strokeStyle = stable
    ? "rgba(107, 158, 100, 0.75)"
    : "rgba(224, 90, 71, 0.9)";
  ctx.lineWidth = stable ? 1.5 : 2.5;
  ctx.beginPath();
  ctx.roundRect(px, py, panelW, panelH, 10);
  ctx.fill();
  ctx.stroke();

  // Title
  ctx.fillStyle = "#f4d3a1";
  ctx.font = '600 12px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = "center";
  ctx.fillText("4-Node Shuttle-Weft", px + panelW / 2, py + 20);

  const cx = px + panelW / 2;
  const cy = py + 74;
  const safeR = 26;

  // Safe zone circle
  ctx.strokeStyle = stable
    ? "rgba(107, 158, 100, 0.75)"
    : "rgba(232, 168, 56, 0.65)";
  ctx.fillStyle = stable
    ? "rgba(107, 158, 100, 0.12)"
    : "rgba(224, 90, 71, 0.1)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, safeR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Four balancing nodes arranged as a quad-weft frame
  const spanX = 58;
  const spanY = 26;
  const tiltY = Math.sin(inclinometer.angle) * 14;
  const pitchY = Math.sin(inclinometer.pitch || 0) * 12;

  const nodes = [
    { x: cx - spanX, y: cy - spanY - tiltY - pitchY, color: "#e05a47" }, // TL
    { x: cx + spanX, y: cy - spanY + tiltY - pitchY, color: "#3b8ea5" }, // TR
    { x: cx - spanX, y: cy + spanY - tiltY + pitchY, color: "#e8a838" }, // BL
    { x: cx + spanX, y: cy + spanY + tiltY + pitchY, color: "#6b9e64" }, // BR
  ];

  // Connecting weft threads
  ctx.strokeStyle = "rgba(232, 168, 56, 0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(nodes[0].x, nodes[0].y);
  ctx.lineTo(nodes[1].x, nodes[1].y);
  ctx.lineTo(nodes[3].x, nodes[3].y);
  ctx.lineTo(nodes[2].x, nodes[2].y);
  ctx.closePath();
  ctx.stroke();

  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    const load = inclinometer.nodes ? Math.abs(inclinometer.nodes[i]) : 0;
    const radius = 5.5 + Math.min(3.5, load * 2.5);
    ctx.fillStyle = load > 0.7 ? n.color : "#5b3b24";
    ctx.beginPath();
    ctx.arc(n.x, n.y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = n.color;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Center pivot
  ctx.fillStyle = "#f4d3a1";
  ctx.beginPath();
  ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // 2D Plumb-bob
  const bobX = cx + (inclinometer.plumbAngle / inclinometer.maxAngle) * 52;
  const bobY =
    cy + ((inclinometer.plumbPitch || 0) / inclinometer.maxAngle) * 28;

  ctx.strokeStyle = "#d9c3a3";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(bobX, bobY);
  ctx.stroke();

  // Brass plumb-bob weight (turns red when outside safe zone)
  ctx.fillStyle = stable ? "#6b9e64" : "#e05a47";
  ctx.beginPath();
  ctx.arc(bobX, bobY, 6, 0, Math.PI * 2);
  ctx.fill();

  // Angle & stability status readout
  const deg = Math.round((inclinometer.angle * 180) / Math.PI);
  ctx.fillStyle = "#d9c7b2";
  ctx.font = '11px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`Tilt: ${deg >= 0 ? "+" : ""}${deg}°`, cx, py + panelH - 26);

  ctx.fillStyle = stable ? "#8fd186" : "#ff7b6b";
  ctx.font = '600 11px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(
    stable ? "STABLE" : "UNSTABLE — BALANCE (Q/E)",
    cx,
    py + panelH - 10
  );

  ctx.restore();
}

function drawTangledThreads(ctx, world) {
  if (!world.tangledThreads) return;

  const colors = ["#e05a47", "#e8a838", "#c96480", "#d9c3a3"];
  for (const t of world.tangledThreads) {
    ctx.save();
    ctx.fillStyle = "rgba(224, 90, 71, 0.14)";
    ctx.fillRect(t.x, t.y, t.width, t.height);

    // Tangled crisscross warp threads
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      ctx.strokeStyle = colors[i % colors.length];
      ctx.beginPath();
      ctx.moveTo(t.x + (i * t.width) / 5, t.y);
      ctx.lineTo(t.x + t.width - (i * t.width) / 5, t.y + t.height);
      ctx.stroke();
    }

    ctx.fillStyle = "#ff9b8f";
    ctx.font = '600 9px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("TANGLED WARP", t.x + t.width / 2, t.y - 4);
    ctx.restore();
  }
}

function drawBarriers(ctx, world, inclinometer, cargo, activeColor) {
  if (!world.barriers) return;

  const palette = {
    red: { solid: "#e05a47", glow: "rgba(224, 90, 71, 0.25)" },
    amber: { solid: "#e8a838", glow: "rgba(232, 168, 56, 0.25)" },
    cyan: { solid: "#3b8ea5", glow: "rgba(59, 142, 165, 0.25)" },
  };

  for (const b of world.barriers) {
    const passable = isBarrierPassable(b, inclinometer, cargo, activeColor);
    const colors = palette[b.color] || palette.red;

    ctx.save();
    // Gate frame
    ctx.fillStyle = "#3a271c";
    ctx.fillRect(b.x - 2, b.y - 6, b.width + 4, 6);
    ctx.fillRect(b.x - 2, b.y + b.height, b.width + 4, 6);

    if (passable) {
      // Faint dashed outline when passable
      ctx.strokeStyle = colors.solid;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(b.x, b.y, b.width, b.height);
      ctx.setLineDash([]);
    } else {
      // Solid glowing thread barrier when locked
      ctx.fillStyle = colors.glow;
      ctx.fillRect(b.x - 4, b.y, b.width + 8, b.height);

      ctx.fillStyle = colors.solid;
      ctx.fillRect(b.x + 3, b.y, b.width - 6, b.height);

      // Vertical woven thread stripes
      ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
      ctx.lineWidth = 1.5;
      for (let y = b.y + 8; y < b.y + b.height; y += 12) {
        ctx.beginPath();
        ctx.moveTo(b.x + 3, y);
        ctx.lineTo(b.x + b.width - 3, y + 6);
        ctx.stroke();
      }
    }

    // Rule label above barrier
    ctx.globalAlpha = 1;
    ctx.fillStyle = passable ? "#8fd186" : colors.solid;
    ctx.font = '600 10px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(
      passable ? `${b.label} (OPEN)` : b.label,
      b.x + b.width / 2,
      b.y - 12
    );
    ctx.restore();
  }
}

function drawCargoAndGoal(ctx, cargo, player) {
  // Delivery zone marker
  ctx.save();
  ctx.fillStyle = cargo.delivered
    ? "rgba(107, 158, 100, 0.25)"
    : "rgba(232, 168, 56, 0.2)";
  ctx.strokeStyle = cargo.delivered ? "#6b9e64" : "#e8a838";
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 4]);
  ctx.strokeRect(cargo.goalX, cargo.goalY - 46, cargo.goalWidth, 46);
  ctx.fillRect(cargo.goalX, cargo.goalY - 46, cargo.goalWidth, 46);
  ctx.setLineDash([]);

  ctx.fillStyle = "#f4d3a1";
  ctx.font = '600 11px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = "center";
  ctx.fillText(
    cargo.delivered ? "DELIVERED" : "DROP ZONE",
    cargo.goalX + cargo.goalWidth / 2,
    cargo.goalY - 52
  );

  // Draw movable tapestry bale cargo
  const cx = cargo.x + cargo.width / 2;
  const cy = cargo.y + cargo.height / 2;
  ctx.translate(cx, cy);
  ctx.rotate(cargo.tilt);

  // Bale body
  ctx.fillStyle = "#c96480";
  ctx.fillRect(-cargo.width / 2, -cargo.height / 2, cargo.width, cargo.height);
  // Decorative woven stripes
  ctx.fillStyle = "#e8a838";
  ctx.fillRect(-cargo.width / 2, -6, cargo.width, 5);
  ctx.fillStyle = "#3b8ea5";
  ctx.fillRect(-cargo.width / 2, 4, cargo.width, 4);
  // Rope bindings
  ctx.strokeStyle = "#d9c3a3";
  ctx.lineWidth = 2;
  ctx.strokeRect(-cargo.width / 2, -cargo.height / 2, cargo.width, cargo.height);
  ctx.restore();

  // Tipping warning bar above cargo when carried
  if (cargo.carried && cargo.tipMeter > 0.02) {
    const barW = 44;
    const barX = cargo.x + cargo.width / 2 - barW / 2;
    const barY = cargo.y - 14;
    ctx.fillStyle = "rgba(0,0,0,0.6)";
    ctx.fillRect(barX, barY, barW, 6);
    ctx.fillStyle = cargo.tipMeter > 0.65 ? "#e05a47" : "#e8a838";
    ctx.fillRect(barX, barY, barW * cargo.tipMeter, 6);
  }

  // Pickup hint when nearby
  if (!cargo.carried && !cargo.delivered) {
    const dist = Math.hypot(
      player.x + player.width / 2 - cx,
      player.y + player.height / 2 - cy
    );
    if (dist < 75) {
      ctx.fillStyle = "#f4d3a1";
      ctx.font = '600 11px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = "center";
      ctx.fillText("Press F to Carry", cx, cargo.y - 10);
    }
  }
}

function drawCargoStatusBanner(ctx, message, viewportWidth) {
  ctx.save();
  ctx.fillStyle = "rgba(24, 17, 13, 0.85)";
  ctx.strokeStyle = "rgba(232, 168, 56, 0.6)";
  ctx.lineWidth = 1.5;
  const w = 360;
  const h = 34;
  const x = (viewportWidth - w) / 2;
  const y = 20;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#f5eadc";
  ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = "center";
  ctx.fillText(message, viewportWidth / 2, y + 22);
  ctx.restore();
}

function drawBalanceHUD(ctx, inclinometer, cargo, viewportWidth) {
  const px = 16;
  const py = 86;
  const w = 268;
  const h = 136;

  ctx.save();
  ctx.fillStyle = "rgba(24, 17, 13, 0.8)";
  ctx.strokeStyle = "rgba(222, 184, 135, 0.32)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(px, py, w, h, 10);
  ctx.fill();
  ctx.stroke();

  const innerX = px + 14;
  const barW = w - 28;

  // 1. Balance Meter
  ctx.fillStyle = "#f4d3a1";
  ctx.font = '600 11px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = "left";
  ctx.fillText("Balance Meter", innerX, py + 20);

  const meterY = py + 27;
  ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
  ctx.fillRect(innerX, meterY, barW, 10);

  // Safe zone highlight in center
  const safeRatio = inclinometer.safeZoneAngle / inclinometer.maxAngle;
  const safeW = barW * Math.min(1, safeRatio);
  ctx.fillStyle = "rgba(107, 158, 100, 0.35)";
  ctx.fillRect(innerX + (barW - safeW) / 2, meterY, safeW, 10);

  // Plumb-bob needle on meter
  const normPlumb = Math.max(
    -1,
    Math.min(1, inclinometer.plumbAngle / inclinometer.maxAngle)
  );
  const needleX = innerX + barW / 2 + normPlumb * (barW / 2 - 4);
  ctx.fillStyle = inclinometer.isStable ? "#8fd186" : "#ff7b6b";
  ctx.fillRect(needleX - 3, meterY - 2, 6, 14);

  // 2. Cargo Stability Indicator
  const cargoStability = cargo ? Math.round((1 - cargo.tipMeter) * 100) : 100;
  ctx.fillStyle = "#f4d3a1";
  ctx.fillText(`Cargo Stability: ${cargoStability}%`, innerX, py + 56);

  const stabY = py + 63;
  ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
  ctx.fillRect(innerX, stabY, barW, 8);
  ctx.fillStyle =
    cargoStability > 60
      ? "#6b9e64"
      : cargoStability > 30
        ? "#e8a838"
        : "#e05a47";
  ctx.fillRect(innerX, stabY, barW * (cargoStability / 100), 8);

  // 3. Switchback Progress Display
  let progress = 0;
  if (cargo) {
    if (cargo.delivered) {
      progress = 100;
    } else {
      const totalClimb = cargo.startY - (cargo.goalY - cargo.height);
      const climbed = cargo.startY - cargo.y;
      progress = Math.max(
        0,
        Math.min(100, Math.round((climbed / totalClimb) * 100))
      );
    }
  }
  ctx.fillStyle = "#f4d3a1";
  ctx.fillText(`Climb Progress: ${progress}%`, innerX, py + 89);

  const progY = py + 96;
  ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
  ctx.fillRect(innerX, progY, barW, 8);
  ctx.fillStyle = "#3b8ea5";
  ctx.fillRect(innerX, progY, barW * (progress / 100), 8);

  // 4. Contextual Instruction
  let hint = "Walk to the tapestry bale and press F to carry.";
  if (cargo) {
    if (cargo.delivered) {
      hint = "Delivery complete! Great balance.";
    } else if (cargo.carried) {
      hint = inclinometer.isStable
        ? "Climb the switchbacks. Keep Q/E balanced."
        : "Unstable! Press Q/E to center the plumb-bob.";
    }
  }
  ctx.fillStyle = inclinometer.isStable ? "#d9c7b2" : "#ff9b8f";
  ctx.font = '11px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(hint, innerX, py + 123);

  ctx.restore();
}

function drawBarrierCycleHUD(ctx, barrierCycle, viewportWidth) {
  const colorMap = {
    red: "#e05a47",
    amber: "#e8a838",
    cyan: "#3b8ea5",
  };
  const px = viewportWidth - 226;
  const py = 192;
  const w = 210;
  const h = 58;

  ctx.save();
  ctx.fillStyle = "rgba(24, 17, 13, 0.82)";
  ctx.strokeStyle = colorMap[barrierCycle.activeColor] || "#f4d3a1";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(px, py, w, h, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#f4d3a1";
  ctx.font = '600 11px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = "left";
  ctx.fillText(
    `Barrier Phase: ${barrierCycle.activeColor.toUpperCase()}`,
    px + 12,
    py + 20
  );

  ctx.textAlign = "right";
  ctx.fillStyle = "#d9c7b2";
  ctx.fillText(`${barrierCycle.remaining.toFixed(1)}s`, px + w - 12, py + 20);

  // Countdown bar
  const barW = w - 24;
  ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
  ctx.fillRect(px + 12, py + 29, barW, 8);
  ctx.fillStyle = colorMap[barrierCycle.activeColor] || "#f4d3a1";
  ctx.fillRect(px + 12, py + 29, barW * (1 - barrierCycle.progress), 8);

  ctx.textAlign = "left";
  ctx.fillStyle = "#b8a692";
  ctx.font = '10px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`Next: ${barrierCycle.nextColor.toUpperCase()}`, px + 12, py + 50);
  ctx.restore();
}
