import type { Vec3 } from "./math";

export interface WorldMesh {
  vertices: Float32Array;
  vertexCount: number;
}

export function createTrainingRange(): WorldMesh {
  const data: number[] = [];
  const quad = (a: Vec3, b: Vec3, c: Vec3, d: Vec3, color: Vec3) => {
    for (const point of [a, b, c, a, c, d]) data.push(...point, ...color);
  };
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, color: Vec3) => {
    const x0 = x - w / 2, x1 = x + w / 2;
    const y0 = y, y1 = y + h;
    const z0 = z - d / 2, z1 = z + d / 2;
    quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],color);
    quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],color);
    quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],color);
    quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],color);
    quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],color);
    quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],color);
  };

  // Broad concrete floor.
  quad([-45,0,45],[45,0,45],[45,0,-45],[-45,0,-45],[0.19,0.23,0.24]);
  // Low cover and original greybox structures.
  box(0,0,-13,10,3,1.2,[0.32,0.38,0.37]);
  box(-8,0,-19,3.2,2.4,3.2,[0.28,0.34,0.34]);
  box(8,0,-23,4.2,4.4,4.2,[0.35,0.39,0.36]);
  box(-15,0,-9,2,3.2,7,[0.27,0.32,0.32]);
  box(15,0,-12,2,3.2,7,[0.27,0.32,0.32]);
  box(-4,0,-32,7,2,2,[0.31,0.35,0.34]);
  box(10,0,-36,8,2.8,2,[0.31,0.35,0.34]);
  box(-20,0,-29,5,1.5,5,[0.30,0.34,0.33]);
  // A few muted training markers.
  box(-4,0,-7,0.25,1.8,0.25,[0.62,0.39,0.18]);
  box(4,0,-7,0.25,1.8,0.25,[0.62,0.39,0.18]);
  return { vertices: new Float32Array(data), vertexCount: data.length / 6 };
}
