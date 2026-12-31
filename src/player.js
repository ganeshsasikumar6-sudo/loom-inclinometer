export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width = 34;
    this.height = 54;

    this.vx = 0;
    this.vy = 0;

    this.moveSpeed = 340;
    this.groundAccel = 2600;
    this.airAccel = 1800;
    this.jumpVelocity = -650;
    this.gravity = 1650;
    this.maxFallSpeed = 950;

    this.onGround = false;
    this.currentSlope = 0;
    this.onBalanceBeam = false;
    this.standingPlatform = null;
    this.onBalanceBeam = false;
    this.coyoteTime = 0.1;
    this.coyoteTimer = 0;
    this.jumpBufferTime = 0.12;
    this.jumpBufferTimer = 0;
    this.prevJumpHeld = false;

    this.facing = 1; // 1 = right, -1 = left
    this.walkCycle = 0;
  }

  update(dt, input, world, inclinometer, cargo, activeColor) {
    // Carry player along with moving platform if standing on one
    if (this.onGround && this.standingPlatform && this.standingPlatform.kind === "moving") {
      this.x += this.standingPlatform.dx || 0;
      this.y += this.standingPlatform.dy || 0;
    }

    // Horizontal movement with smooth acceleration
    let moveDir = 0;
    if (input.left) moveDir -= 1;
    if (input.right) moveDir += 1;

    const targetVx = moveDir * this.moveSpeed;
    const accel = this.onGround ? this.groundAccel : this.airAccel;
    if (this.vx < targetVx) {
      this.vx = Math.min(this.vx + accel * dt, targetVx);
    } else if (this.vx > targetVx) {
      this.vx = Math.max(this.vx - accel * dt, targetVx);
    }

    if (moveDir !== 0) {
      this.facing = moveDir;
    }

    // Coyote time & jump buffering
    if (this.onGround) {
      this.coyoteTimer = this.coyoteTime;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    const jumpJustPressed = input.jump && !this.prevJumpHeld;
    if (jumpJustPressed) {
      this.jumpBufferTimer = this.jumpBufferTime;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }
    this.prevJumpHeld = input.jump;

    // Execute jump if buffered and within coyote time
    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.vy = this.jumpVelocity;
      this.onGround = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
    }

    // Variable jump height when releasing jump early
    if (!input.jump && this.vy < -220) {
      this.vy *= Math.pow(0.45, dt * 10);
    }

    // Gravity
    this.vy = Math.min(this.vy + this.gravity * dt, this.maxFallSpeed);

    // Move horizontally and clamp to world
    const prevX = this.x;
    this.x += this.vx * dt;
    if (this.x < 0) this.x = 0;
    if (this.x + this.width > world.width) {
      this.x = world.width - this.width;
    }

    // Check color-coded barriers
    if (world.barriers) {
      for (const b of world.barriers) {
        const passable = isBarrierPassable(b, inclinometer, cargo, activeColor);
        if (passable) continue;

        const overlapX =
          this.x + this.width > b.x && this.x < b.x + b.width;
        const overlapY =
          this.y + this.height > b.y && this.y < b.y + b.height;

        if (overlapX && overlapY) {
          if (prevX + this.width <= b.x) {
            this.x = b.x - this.width;
          } else if (prevX >= b.x + b.width) {
            this.x = b.x + b.width;
          } else {
            this.x = prevX;
          }
          this.vx = 0;
        }
      }
    }

    // Move vertically and resolve platform collisions
    const prevBottom = this.y + this.height;
    this.y += this.vy * dt;
    this.onGround = false;
    this.currentSlope = 0;
    this.onBalanceBeam = false;
    this.standingPlatform = null;

    const newBottom = this.y + this.height;

    if (this.vy >= 0) {
      for (const plat of world.platforms) {
        const withinX =
          this.x + this.width > plat.x + 4 && this.x < plat.x + plat.width - 4;
        if (!withinX) continue;

        let surfaceY = plat.y;
        let slope = 0;
        if (plat.kind === "slope") {
          const centerX = this.x + this.width / 2;
          const t = Math.max(0, Math.min(1, (centerX - plat.x) / plat.width));
          surfaceY = plat.y + (plat.yEnd - plat.y) * t;
          slope = (plat.yEnd - plat.y) / plat.width;
        } else if (plat.kind === "rotating") {
          const centerX = this.x + this.width / 2;
          const pivotX = plat.x + plat.width / 2;
          const angle = plat.currentAngle || 0;
          surfaceY = plat.y + Math.tan(angle) * (centerX - pivotX);
          slope = Math.tan(angle);
        }

        if (prevBottom <= surfaceY + 10 && newBottom >= surfaceY) {
          this.y = surfaceY - this.height;
          this.vy = 0;
          this.onGround = true;
          this.currentSlope = slope;
          this.onBalanceBeam = plat.kind === "balance-beam";
          this.standingPlatform = plat;
          break;
        }
      }
    }

    // Walk animation timer
    if (this.onGround && Math.abs(this.vx) > 10) {
      this.walkCycle += dt * 10;
    } else {
      this.walkCycle = 0;
    }
  }
}

export function isBarrierPassable(barrier, inclinometer, cargo, activeColor) {
  if (activeColor && barrier.color !== activeColor) {
    return false;
  }
  if (barrier.color === "red") {
    return inclinometer ? inclinometer.isStable : true;
  }
  if (barrier.color === "amber") {
    return cargo ? cargo.carried : false;
  }
  if (barrier.color === "cyan") {
    return cargo ? !cargo.carried : true;
  }
  return true;
}
