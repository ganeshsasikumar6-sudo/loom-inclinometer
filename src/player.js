export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width = 34;
    this.height = 54;

    this.vx = 0;
    this.vy = 0;

    this.moveSpeed = 340;
    this.jumpVelocity = -640;
    this.gravity = 1650;
    this.maxFallSpeed = 950;

    this.onGround = false;
    this.facing = 1; // 1 = right, -1 = left
    this.walkCycle = 0;
  }

  update(dt, input, world) {
    // Horizontal movement
    let moveDir = 0;
    if (input.left) moveDir -= 1;
    if (input.right) moveDir += 1;

    this.vx = moveDir * this.moveSpeed;
    if (moveDir !== 0) {
      this.facing = moveDir;
    }

    // Jump
    if (input.jump && this.onGround) {
      this.vy = this.jumpVelocity;
      this.onGround = false;
    }

    // Gravity
    this.vy = Math.min(this.vy + this.gravity * dt, this.maxFallSpeed);

    // Move horizontally and clamp to world
    this.x += this.vx * dt;
    if (this.x < 0) this.x = 0;
    if (this.x + this.width > world.width) {
      this.x = world.width - this.width;
    }

    // Move vertically and resolve platform collisions
    const prevBottom = this.y + this.height;
    this.y += this.vy * dt;
    this.onGround = false;

    const newBottom = this.y + this.height;

    if (this.vy >= 0) {
      for (const plat of world.platforms) {
        const withinX =
          this.x + this.width > plat.x + 4 && this.x < plat.x + plat.width - 4;

        if (withinX && prevBottom <= plat.y + 6 && newBottom >= plat.y) {
          this.y = plat.y - this.height;
          this.vy = 0;
          this.onGround = true;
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
