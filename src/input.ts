import type { Vec3 } from "./math";

export class FirstPersonInput {
  readonly position: Vec3 = [0, 1.75, 5];
  yaw = 0;
  pitch = -0.03;
  private readonly keys = new Set<string>();
  private locked = false;

  constructor(private readonly element: HTMLCanvasElement) {
    element.addEventListener("click", this.requestPointerLock);
    document.addEventListener("pointerlockchange", this.onPointerLockChange);
    document.addEventListener("mousemove", this.onMouseMove);
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.clearKeys);
  }

  private requestPointerLock = () => {
    if (document.pointerLockElement !== this.element) void this.element.requestPointerLock();
  };

  private onPointerLockChange = () => {
    this.locked = document.pointerLockElement === this.element;
    window.dispatchEvent(new CustomEvent("game-lock-change", { detail: this.locked }));
  };

  private onMouseMove = (event: MouseEvent) => {
    if (!this.locked) return;
    this.yaw += event.movementX * 0.0022;
    this.pitch -= event.movementY * 0.0022;
    this.pitch = Math.max(-1.48, Math.min(1.48, this.pitch));
  };

  private onKeyDown = (event: KeyboardEvent) => {
    this.keys.add(event.code);
    if (["KeyW","KeyA","KeyS","KeyD","Space"].includes(event.code)) event.preventDefault();
  };

  private onKeyUp = (event: KeyboardEvent) => this.keys.delete(event.code);
  private clearKeys = () => this.keys.clear();

  update(deltaSeconds: number): void {
    const forward: Vec3 = [Math.sin(this.yaw), 0, -Math.cos(this.yaw)];
    const right: Vec3 = [Math.cos(this.yaw), 0, Math.sin(this.yaw)];
    let x = 0, z = 0;
    if (this.keys.has("KeyW")) { x += forward[0]; z += forward[2]; }
    if (this.keys.has("KeyS")) { x -= forward[0]; z -= forward[2]; }
    if (this.keys.has("KeyD")) { x += right[0]; z += right[2]; }
    if (this.keys.has("KeyA")) { x -= right[0]; z -= right[2]; }
    const length = Math.hypot(x, z);
    if (length > 0) {
      const sprint = this.keys.has("ShiftLeft") || this.keys.has("ShiftRight");
      const speed = sprint ? 10.5 : 6.2;
      this.position[0] += (x / length) * speed * deltaSeconds;
      this.position[2] += (z / length) * speed * deltaSeconds;
    }
  }

  get isLocked(): boolean { return this.locked; }

  dispose(): void {
    this.element.removeEventListener("click", this.requestPointerLock);
    document.removeEventListener("pointerlockchange", this.onPointerLockChange);
    document.removeEventListener("mousemove", this.onMouseMove);
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("blur", this.clearKeys);
  }
}
