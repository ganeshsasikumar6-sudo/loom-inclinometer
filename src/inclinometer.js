export class Inclinometer {
  constructor() {
    // Roll (left-right) and Pitch (fore-aft) in radians
    this.angle = 0;
    this.angularVelocity = 0;
    this.pitch = 0;
    this.pitchVelocity = 0;
    this.maxAngle = 0.48; // ~27.5 degrees

    // 2D Plumb-bob swing relative to vertical center
    this.plumbAngle = 0;
    this.plumbVelocity = 0;
    this.plumbPitch = 0;
    this.plumbPitchVelocity = 0;

    // Tighter safe zone for 4-node stability control
    this.safeZoneAngle = 0.19; // ~10.9 degrees
    this.isStable = true;
    this.stability = 1.0;

    // Four balancing nodes: [topLeft, topRight, bottomLeft, bottomRight]
    this.nodes = [0, 0, 0, 0];
  }

  update(dt, input, player) {
    let steer = 0;
    if (input.left) steer -= 1;
    if (input.right) steer += 1;

    let manualTilt = 0;
    if (input.tiltLeft) manualTilt -= 1;
    if (input.tiltRight) manualTilt += 1;

    // Pitch responds to vertical velocity (jumping/falling) and tucking
    const verticalFactor = Math.max(-1, Math.min(1, player.vy / 650));
    const tuckFactor = input.tuck ? 0.18 : 0;
    const targetPitch = verticalFactor * 0.22 + tuckFactor;

    const velocityFactor = player.vx / player.moveSpeed;
    const slopeTilt = (player.currentSlope || 0) * 0.65;
    const beamSensitivity = player.onBalanceBeam ? 1.45 : 1.0;
    const targetAngle =
      (steer * 0.24 + velocityFactor * 0.18) * beamSensitivity +
      slopeTilt +
      manualTilt * 0.36;

    // Spring-damper for roll (responsive for rapid repositioning)
    const beamStiffness = manualTilt !== 0 ? 44 : 30;
    const beamDamping = manualTilt !== 0 ? 9.0 : 6.8;
    this.angularVelocity += (targetAngle - this.angle) * beamStiffness * dt;
    this.angularVelocity *= Math.exp(-beamDamping * dt);
    this.angle = Math.max(
      -this.maxAngle,
      Math.min(this.maxAngle, this.angle + this.angularVelocity * dt)
    );

    // Spring-damper for pitch
    this.pitchVelocity += (targetPitch - this.pitch) * 26 * dt;
    this.pitchVelocity *= Math.exp(-7.0 * dt);
    this.pitch = Math.max(
      -this.maxAngle,
      Math.min(this.maxAngle, this.pitch + this.pitchVelocity * dt)
    );

    // Four balancing node loads
    const r = this.angle / this.maxAngle;
    const p = this.pitch / this.maxAngle;
    this.nodes = [
      -r - p, // Top-Left
      r - p,  // Top-Right
      -r + p, // Bottom-Left
      r + p,  // Bottom-Right
    ];

    // 2D Plumb-bob responds to both roll and pitch
    const plumbStiffness = manualTilt !== 0 ? 48 : 36;
    const plumbDamping = manualTilt !== 0 ? 6.5 : 4.8;
    const targetPlumbX = -this.angle * 0.9 - velocityFactor * 0.2;
    const targetPlumbY = -this.pitch * 0.85;

    this.plumbVelocity += (targetPlumbX - this.plumbAngle) * plumbStiffness * dt;
    this.plumbVelocity *= Math.exp(-plumbDamping * dt);
    this.plumbAngle += this.plumbVelocity * dt;

    this.plumbPitchVelocity +=
      (targetPlumbY - this.plumbPitch) * plumbStiffness * dt;
    this.plumbPitchVelocity *= Math.exp(-plumbDamping * dt);
    this.plumbPitch += this.plumbPitchVelocity * dt;

    // Evaluate 2D radial distance against safe zone
    const radialDist = Math.hypot(this.plumbAngle, this.plumbPitch);
    this.isStable = radialDist <= this.safeZoneAngle;
    if (this.isStable) {
      this.stability = Math.min(1, this.stability + dt * 0.4);
    } else {
      this.stability = Math.max(0, this.stability - dt * 0.4);
    }
  }
}
