# Call of Duty — Modern Web Port

An independent, WebGPU-first browser FPS technology prototype built with TypeScript and WGSL.

> **Status:** first playable renderer prototype. This is not yet a complete Call of Duty game or a port of a specific Modern Warfare release.

## Current features

- WebGPU-only renderer: no WebGL fallback and no GLSL shaders.
- WGSL vertex/fragment shader.
- First-person WASD movement, mouse look and sprint.
- Pointer-lock controls with a clean WebGPU-unavailable message.
- Original procedural greybox training area.
- Responsive canvas and a small in-game HUD.

## Run locally

Requirements: Node.js 20+ and a browser with WebGPU enabled.

```sh
npm install
npm run dev
```

Click the game view to capture the mouse. Use WASD to move, mouse to look, Shift to sprint and Escape to release the pointer.

```sh
npm run typecheck
npm run build
```

## Architecture

- `src/renderer.ts` — WebGPU adapter/device, canvas configuration, depth texture, pipeline and frame rendering.
- `src/shaders/scene.wgsl` — all GPU shader code in WGSL.
- `src/input.ts` — pointer lock, mouse look and keyboard input.
- `src/world.ts` — original greybox geometry.
- `src/math.ts` — matrix and vector operations.
- `src/main.ts` — application boot, HUD and animation loop.

The renderer requests `navigator.gpu` and reports a clear error if WebGPU is unavailable. It never silently falls back to WebGL.

## Reference projects

- [3Samourai/psp-web-recomp-call-of](https://github.com/3Samourai/psp-web-recomp-call-of) — MIT-licensed PSP web recompilation reference. Its README describes a PSP game recompilation pipeline and a WebGL2 renderer; this project does not copy its generated game output or proprietary game data.
- [Producdevity/cod-boz-online](https://github.com/Producdevity/cod-boz-online) — MIT-licensed Go matchmaking/signaling backend reference. It is a separate service, not a game renderer.
- [eithan1231/open-fastfile](https://github.com/eithan1231/open-fastfile) — reference for a browser FPS engine, text-authored worlds and a Call of Duty map-import workflow. No code or game assets are copied from it. Its repository does not expose a license file; do not reuse its code without permission.

## Game data and legal boundaries

This repository contains original engine scaffolding and an original test scene only. It does not include Call of Duty executables, maps, textures, sounds, fonts or other publisher-owned assets. Keep any game data you are legally entitled to use outside Git and follow applicable game terms. This unofficial project is not affiliated with or endorsed by Activision or any Call of Duty publisher.

## Roadmap

1. WebGPU renderer and WGSL pipeline — **started**.
2. First-person controls and greybox test range — **started**.
3. glTF world loading, collision and map tooling.
4. Weapon/viewmodel framework, animation and gameplay state.
5. Multiplayer client integration with a separately deployed and secured service.
6. Touch controls, performance profiling and device testing.
