export class Inclinometer {
  constructor() {
    // Tilt angle in radians (-maxAngle to +maxAngle)
    this.angle = 0;
    this.angularVelocity = 0;
    this.maxAngle = 0.48; // ~27.5 degrees

    // Plumb-bob swing angle relative to vertical
    this.plumbAngle = 0;
    this.plumbVelocity = 0;

    // Safe zone & stability state
    this.safeZoneAngle = 0.22; // ~12.6 degrees
    this.isStable = true;
    this.stability = 1.0; // 0.0 (critical) to 1.0 (perfectly balanced)

    // Two balancing node heights (normalized -1 to 1)
    this.leftNodeLoad = 0;
    this.rightNodeLoad = 0;
  }

  update(dt, input, player) {
    // Player horizontal input shifts weight between the two balancing nodes
    let steer = 0;
    if (input.left) steer -= 1;
    if (input.right) steer += 1;

    // Manual counter-balance adjustment (Q / E)
    let manualTilt = 0;
    if (input.tiltLeft) manualTilt -= 1;
    if (input.tiltRight) manualTilt += 1;

    // Target tilt from player movement + slope gradient + manual adjustment
    const velocityFactor = player.vx / player.moveSpeed;
    const slopeTilt = (player.currentSlope || 0) * 0.55;
    const beamSensitivity = player.onBalanceBeam ? 1.35 : 1.0;
    const targetAngle =
      (steer * 0.22 + velocityFactor * 0.16) * beamSensitivity +
      slopeTilt +
      manualTilt * 0.34;

    // Spring-damper for the two-node shuttle-weft beam
    const beamStiffness = 28;
    const beamDamping = 7.5;
    const beamForce = (targetAngle - this.angle) * beamStiffness;
    this.angularVelocity += beamForce * dt;
    this.angularVelocity *= Math.exp(-beamDamping * dt);
    this.angle += this.angularVelocity * dt;
    this.angle = Math.max(-this.maxAngle, Math.min(this.maxAngle, this.angle));

    // Update two balancing node loads
    this.leftNodeLoad = -this.angle / this.maxAngle;
    this.rightNodeLoad = this.angle / this.maxAngle;

    // Plumb-bob responds to gravity (wants to hang at 0) + inertial kick from beam & player
    const plumbStiffness = 34;
    const plumbDamping = 5.2;
    const targetPlumb = -this.angle * 0.85 - velocityFactor * 0.18;
    const plumbForce = (targetPlumb - this.plumbAngle) * plumbStiffness;
    this.plumbVelocity += plumbForce * dt;
    this.plumbVelocity *= Math.exp(-plumbDamping * dt);
    this.plumbAngle += this.plumbVelocity * dt;

    // Evaluate safe zone
    this.isStable = Math.abs(this.plumbAngle) <= this.safeZoneAngle;
    if (this.isStable) {
      this.stability = Math.min(1, this.stability + dt * 0.45);
    } else {
      this.stability = Math.max(0, this.stability - dt * 0.35);
    }
  }
}
