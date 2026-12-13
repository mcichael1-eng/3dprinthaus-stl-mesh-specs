/**
 * Zero-dependency watertight Binary STL writer & mesh volume calculator.
 * Extracted from the browser-side geometry engine powering https://3dprinthaus.com
 *
 * Binary STL Layout (Little-Endian):
 *   Bytes 0..79   : 80-byte ASCII header (must not start with "solid ")
 *   Bytes 80..83  : uint32 triangle count
 *   Bytes 84+     : 50 bytes per triangle:
 *                   - 3x float32 outward unit normal (nx, ny, nz)
 *                   - 3x3 float32 vertices in right-handed CCW order (v1, v2, v3)
 *                   - uint16 attribute byte count (0)
 */

export type Vec3 = [number, number, number];

export interface Triangle {
  normal: Vec3;
  v: [Vec3, Vec3, Vec3];
}

export interface MeshStats {
  triangles: number;
  sizeX: number;
  sizeY: number;
  sizeZ: number;
  volumeCm3: number;
  estimatedGramsPLA: number;
}

export function computeNormal(a: Vec3, b: Vec3, c: Vec3): Vec3 {
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
  const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
  const nx = uy * vz - uz * vy;
  const ny = uz * vx - ux * vz;
  const nz = ux * vy - uy * vx;
  const len = Math.hypot(nx, ny, nz) || 1;
  return [nx / len, ny / len, nz / len];
}

export class BinaryStlMesh {
  readonly triangles: Triangle[] = [];

  addTriangle(a: Vec3, b: Vec3, c: Vec3): void {
    this.triangles.push({ normal: computeNormal(a, b, c), v: [a, b, c] });
  }

  /** Appends an axis-aligned watertight box (12 triangles, outward CCW normals). */
  addBox(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): void {
    const p000: Vec3 = [x0, y0, z0], p100: Vec3 = [x1, y0, z0];
    const p110: Vec3 = [x1, y1, z0], p010: Vec3 = [x0, y1, z0];
    const p001: Vec3 = [x0, y0, z1], p101: Vec3 = [x1, y0, z1];
    const p111: Vec3 = [x1, y1, z1], p011: Vec3 = [x0, y1, z1];
    // Bottom (-Z) & Top (+Z)
    this.addTriangle(p000, p010, p110); this.addTriangle(p000, p110, p100);
    this.addTriangle(p001, p101, p111); this.addTriangle(p001, p111, p011);
    // Front (-Y) & Back (+Y)
    this.addTriangle(p000, p100, p101); this.addTriangle(p000, p101, p001);
    this.addTriangle(p010, p011, p111); this.addTriangle(p010, p111, p110);
    // Left (-X) & Right (+X)
    this.addTriangle(p000, p001, p011); this.addTriangle(p000, p011, p010);
    this.addTriangle(p100, p110, p111); this.addTriangle(p100, p111, p101);
  }

  /** Computes signed tetrahedral volume (mm^3 -> cm^3) & bounding box. */
  getStats(plaDensityGPerCm3 = 1.24): MeshStats {
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    let signedVolMm3 = 0;

    for (const tri of this.triangles) {
      const [a, b, c] = tri.v;
      for (const p of tri.v) {
        if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
        if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
        if (p[2] < minZ) minZ = p[2]; if (p[2] > maxZ) maxZ = p[2];
      }
      signedVolMm3 += (
        a[0] * (b[1] * c[2] - b[2] * c[1]) +
        a[1] * (b[2] * c[0] - b[0] * c[2]) +
        a[2] * (b[0] * c[1] - b[1] * c[0])
      ) / 6;
    }
    const volumeCm3 = Math.abs(signedVolMm3) / 1000;
    return {
      triangles: this.triangles.length,
      sizeX: Number.isFinite(minX) ? maxX - minX : 0,
      sizeY: Number.isFinite(minY) ? maxY - minY : 0,
      sizeZ: Number.isFinite(minZ) ? maxZ - minZ : 0,
      volumeCm3,
      estimatedGramsPLA: volumeCm3 * plaDensityGPerCm3,
    };
  }

  /** Encodes the mesh into a little-endian Binary STL Uint8Array. */
  toBinarySTL(headerLabel = "3D PrintHaus (3dprinthaus.com)"): Uint8Array {
    const n = this.triangles.length;
    const buf = new ArrayBuffer(84 + n * 50);
    const view = new DataView(buf);
    const safeHeader = `${headerLabel} - Binary STL`.replace(/^solid/i, "mesh ").slice(0, 79);
    for (let i = 0; i < safeHeader.length; i++) {
      view.setUint8(i, safeHeader.charCodeAt(i));
    }
    view.setUint32(80, n, true);

    let offset = 84;
    for (let i = 0; i < n; i++) {
      const { normal, v } = this.triangles[i];
      view.setFloat32(offset, normal[0], true);
      view.setFloat32(offset + 4, normal[1], true);
      view.setFloat32(offset + 8, normal[2], true);
      for (let k = 0; k < 3; k++) {
        const base = offset + 12 + k * 12;
        view.setFloat32(base, v[k][0], true);
        view.setFloat32(base + 4, v[k][1], true);
        view.setFloat32(base + 8, v[k][2], true);
      }
      view.setUint16(offset + 48, 0, true);
      offset += 50;
    }
    return new Uint8Array(buf);
  }
}
