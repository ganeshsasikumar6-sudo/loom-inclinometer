export class Camera {
  constructor(viewportWidth, viewportHeight) {
    this.x = 0;
    this.y = 0;
    this.viewportWidth = viewportWidth;
    this.viewportHeight = viewportHeight;
    this.smoothness = 8;
  }

  resize(width, height) {
    this.viewportWidth = width;
    this.viewportHeight = height;
  }

  update(dt, target, world) {
    const targetCenterX = target.x + target.width / 2;
    const targetCenterY = target.y + target.height / 2;

    let desiredX = targetCenterX - this.viewportWidth / 2;
    let desiredY = targetCenterY - this.viewportHeight * 0.55;

    // Clamp to world bounds
    const maxX = Math.max(0, world.width - this.viewportWidth);
    const maxY = Math.max(0, world.height - this.viewportHeight);

    desiredX = Math.max(0, Math.min(desiredX, maxX));
    desiredY = Math.max(0, Math.min(desiredY, maxY));

    const t = 1 - Math.exp(-this.smoothness * dt);
    this.x += (desiredX - this.x) * t;
    this.y += (desiredY - this.y) * t;
  }
}
