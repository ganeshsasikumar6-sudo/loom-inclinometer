export class Cargo {
  constructor(startX, startY, goalX, goalY) {
    this.startX = startX;
    this.startY = startY;
    this.x = startX;
    this.y = startY;
    this.width = 36;
    this.height = 30;

    this.goalX = goalX;
    this.goalY = goalY;
    this.goalWidth = 64;

    this.carried = false;
    this.delivered = false;
    this.tilt = 0;
    this.tipMeter = 0; // 0 to 1; at 1 the cargo tips over
    this.statusMessage = "";
    this.messageTimer = 0;
  }

  toggleCarry(player) {
    if (this.delivered) return;

    if (this.carried) {
      this.carried = false;
      this.x = player.x + (player.facing === 1 ? player.width + 4 : -this.width - 4);
      this.y = player.y + player.height - this.height;
      return;
    }

    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;
    const cx = this.x + this.width / 2;
    const cy = this.y + this.height / 2;
    const dist = Math.hypot(px - cx, py - cy);

    if (dist < 75) {
      this.carried = true;
      this.tipMeter = 0;
      this.statusMessage = "Carry across the sloped bridge! Keep balanced (Q/E)";
      this.messageTimer = 3.0;
    }
  }

  update(dt, player, inclinometer) {
    if (this.messageTimer > 0) {
      this.messageTimer = Math.max(0, this.messageTimer - dt);
      if (this.messageTimer === 0) this.statusMessage = "";
    }

    if (this.delivered) return;

    if (this.carried) {
      // Position cargo above/in front of player
      this.x = player.x + (player.width - this.width) / 2;
      this.y = player.y - this.height + 4;
      this.tilt = inclinometer.angle;

      // Tipping logic when inclinometer is unstable
      if (!inclinometer.isStable) {
        this.tipMeter = Math.min(1, this.tipMeter + dt * 0.55);
      } else {
        this.tipMeter = Math.max(0, this.tipMeter - dt * 0.4);
      }

      if (this.tipMeter >= 1) {
        // Tipped over! Reset to start
        this.carried = false;
        this.x = this.startX;
        this.y = this.startY;
        this.tilt = 0;
        this.tipMeter = 0;
        this.statusMessage = "Cargo tipped over! Returned to start.";
        this.messageTimer = 2.8;
        return;
      }

      // Check delivery zone
      const cx = this.x + this.width / 2;
      const cy = player.y + player.height;
      if (
        cx >= this.goalX &&
        cx <= this.goalX + this.goalWidth &&
        Math.abs(cy - this.goalY) < 40
      ) {
        this.carried = false;
        this.delivered = true;
        this.x = this.goalX + (this.goalWidth - this.width) / 2;
        this.y = this.goalY - this.height;
        this.tilt = 0;
        this.statusMessage = "Tapestry bale delivered safely!";
        this.messageTimer = 4.0;
      }
    }
  }
}
