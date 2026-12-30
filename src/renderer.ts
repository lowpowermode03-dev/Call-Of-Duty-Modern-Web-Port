import shaderSource from "./shaders/scene.wgsl?raw";
import { lookAt, multiply, perspective } from "./math";
import type { Vec3 } from "./math";
import type { WorldMesh } from "./world";

export interface CameraState {
  position: Vec3;
  yaw: number;
  pitch: number;
}

export class WebGpuRenderer {
  private readonly device: GPUDevice;
  private readonly context: GPUCanvasContext;
  private readonly format: GPUTextureFormat;
  private readonly pipeline: GPURenderPipeline;
  private readonly vertexBuffer: GPUBuffer;
  private readonly uniformBuffer: GPUBuffer;
  private readonly bindGroup: GPUBindGroup;
  private depthTexture: GPUTexture | null = null;
  private depthSize = "";

  private constructor(
    private readonly canvas: HTMLCanvasElement,
    device: GPUDevice,
    context: GPUCanvasContext,
    format: GPUTextureFormat,
    mesh: WorldMesh,
  ) {
    this.device = device;
    this.context = context;
    this.format = format;
    const shader = device.createShaderModule({ label: "scene.wgsl", code: shaderSource });
    this.uniformBuffer = device.createBuffer({
      label: "camera uniforms",
      size: 64,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });
    const layout = device.createBindGroupLayout({
      entries: [{ binding: 0, visibility: GPUShaderStage.VERTEX, buffer: { type: "uniform" } }],
    });
    this.bindGroup = device.createBindGroup({
      layout,
      entries: [{ binding: 0, resource: { buffer: this.uniformBuffer } }],
    });
    this.pipeline = device.createRenderPipeline({
      label: "WGSL forward pipeline",
      layout: device.createPipelineLayout({ bindGroupLayouts: [layout] }),
      vertex: {
        module: shader,
        entryPoint: "vertex_main",
        buffers: [{
          arrayStride: 24,
          attributes: [
            { shaderLocation: 0, offset: 0, format: "float32x3" },
            { shaderLocation: 1, offset: 12, format: "float32x3" },
          ],
        }],
      },
      fragment: {
        module: shader,
        entryPoint: "fragment_main",
        targets: [{ format }],
      },
      primitive: { topology: "triangle-list", cullMode: "back" },
      depthStencil: { format: "depth24plus", depthWriteEnabled: true, depthCompare: "less" },
    });
    this.vertexBuffer = device.createBuffer({
      label: "training range geometry",
      size: mesh.vertices.byteLength,
      usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
    });
    device.queue.writeBuffer(this.vertexBuffer, 0, mesh.vertices);
    this.vertexCount = mesh.vertexCount;
    this.resize();
    window.addEventListener("resize", this.resize);
  }

  private readonly vertexCount: number;

  static async create(canvas: HTMLCanvasElement, mesh: WorldMesh): Promise<WebGpuRenderer> {
    if (!("gpu" in navigator) || !navigator.gpu) {
      throw new Error("WebGPU is unavailable. Open this page in a WebGPU-capable browser with hardware acceleration enabled.");
    }
    const adapter = await navigator.gpu.requestAdapter({ powerPreference: "high-performance" });
    if (!adapter) throw new Error("No compatible WebGPU adapter was found.");
    const device = await adapter.requestDevice();
    device.lost.then((info) => {
      window.dispatchEvent(new CustomEvent("gpu-device-lost", { detail: info.message }));
    });
    const context = canvas.getContext("webgpu");
    if (!context) throw new Error("Could not create a WebGPU canvas context.");
    const format = navigator.gpu.getPreferredCanvasFormat();
    context.configure({ device, format, alphaMode: "opaque" });
    return new WebGpuRenderer(canvas, device, context, format, mesh);
  }

  private resize = (): void => {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.75);
    const width = Math.max(1, Math.floor(this.canvas.clientWidth * pixelRatio));
    const height = Math.max(1, Math.floor(this.canvas.clientHeight * pixelRatio));
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    const size = `${width}x${height}`;
    if (size !== this.depthSize) {
      this.depthTexture?.destroy();
      this.depthTexture = this.device.createTexture({
        size: { width, height },
        format: "depth24plus",
        usage: GPUTextureUsage.RENDER_ATTACHMENT,
      });
      this.depthSize = size;
    }
  };

  render(camera: CameraState): void {
    this.resize();
    const direction: Vec3 = [
      Math.sin(camera.yaw) * Math.cos(camera.pitch),
      Math.sin(camera.pitch),
      -Math.cos(camera.yaw) * Math.cos(camera.pitch),
    ];
    const target: Vec3 = [
      camera.position[0] + direction[0],
      camera.position[1] + direction[1],
      camera.position[2] + direction[2],
    ];
    const projection = perspective(Math.PI / 3, this.canvas.width / this.canvas.height, 0.1, 180);
    const view = lookAt(camera.position, target);
    this.device.queue.writeBuffer(this.uniformBuffer, 0, multiply(projection, view));

    const encoder = this.device.createCommandEncoder({ label: "frame encoder" });
    const pass = encoder.beginRenderPass({
      colorAttachments: [{
        view: this.context.getCurrentTexture().createView(),
        clearValue: { r: 0.055, g: 0.075, b: 0.08, a: 1 },
        loadOp: "clear",
        storeOp: "store",
      }],
      depthStencilAttachment: {
        view: this.depthTexture!.createView(),
        depthClearValue: 1,
        depthLoadOp: "clear",
        depthStoreOp: "store",
      },
    });
    pass.setPipeline(this.pipeline);
    pass.setBindGroup(0, this.bindGroup);
    pass.setVertexBuffer(0, this.vertexBuffer);
    pass.draw(this.vertexCount);
    pass.end();
    this.device.queue.submit([encoder.finish()]);
  }

  dispose(): void {
    window.removeEventListener("resize", this.resize);
    this.depthTexture?.destroy();
    this.vertexBuffer.destroy();
    this.uniformBuffer.destroy();
    this.device.destroy();
  }
}
