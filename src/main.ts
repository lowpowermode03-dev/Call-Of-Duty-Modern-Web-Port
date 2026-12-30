import { FirstPersonInput } from "./input";
import { WebGpuRenderer } from "./renderer";
import { createTrainingRange } from "./world";
import "./style.css";

const canvas = document.querySelector<HTMLCanvasElement>("#game")!;
const status = document.querySelector<HTMLElement>("#renderer-status")!;
const hint = document.querySelector<HTMLElement>("#hint")!;
const fpsLabel = document.querySelector<HTMLElement>("#fps")!;
const errorPanel = document.querySelector<HTMLElement>("#error-panel")!;

async function boot(): Promise<void> {
  const input = new FirstPersonInput(canvas);
  try {
    const renderer = await WebGpuRenderer.create(canvas, createTrainingRange());
    status.textContent = "WEBGPU ONLINE";
    hint.textContent = "CLICK TO DEPLOY";
    let previous = performance.now();
    let frameCount = 0;
    let fpsElapsed = 0;

    const frame = (now: number) => {
      const delta = Math.min((now - previous) / 1000, 0.05);
      previous = now;
      input.update(delta);
      renderer.render(input);
      frameCount++;
      fpsElapsed += delta;
      if (fpsElapsed >= 0.5) {
        fpsLabel.innerHTML = `${Math.round(frameCount / fpsElapsed)} <small>FPS</small>`;
        frameCount = 0;
        fpsElapsed = 0;
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    window.addEventListener("game-lock-change", ((event: Event) => {
      hint.textContent = (event as CustomEvent<boolean>).detail ? "DEPLOYED — MOVE OUT" : "CLICK TO DEPLOY";
    }) as EventListener);
    window.addEventListener("gpu-device-lost", ((event: Event) => {
      const message = (event as CustomEvent<string>).detail;
      showError(`The GPU device was lost: ${message}`);
      status.textContent = "GPU LOST";
    }) as EventListener);
    window.addEventListener("beforeunload", () => {
      input.dispose();
      renderer.dispose();
    }, { once: true });
  } catch (error) {
    input.dispose();
    status.textContent = "GPU UNAVAILABLE";
    showError(error instanceof Error ? error.message : String(error));
  }
}

function showError(message: string): void {
  errorPanel.hidden = false;
  errorPanel.textContent = message;
}

void boot();
