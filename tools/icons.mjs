// Clean Muji-inspired house + office-split emblem for ca-t2125-home.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function distSegment(px, py, ax, ay, bx, by) {
  const vx = bx - ax;
  const vy = by - ay;
  const wx = px - ax;
  const wy = py - ay;
  const len2 = vx * vx + vy * vy;
  const t = len2 ? Math.max(0, Math.min(1, (wx * vx + wy * vy) / len2)) : 0;
  const dx = px - (ax + t * vx);
  const dy = py - (ay + t * vy);
  return Math.hypot(dx, dy);
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = n * 0.032;
  const thin = n * 0.022;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      // House outline: roof peak (0.5, 0.22), eaves (0.20, 0.45) & (0.80, 0.45), base (0.26..0.74, 0.78)
      const roofL = distSegment(u, v, n * 0.20, n * 0.45, n * 0.50, n * 0.21) < stroke;
      const roofR = distSegment(u, v, n * 0.50, n * 0.21, n * 0.80, n * 0.45) < stroke;
      const wallL = distSegment(u, v, n * 0.26, n * 0.42, n * 0.26, n * 0.77) < stroke;
      const wallR = distSegment(u, v, n * 0.74, n * 0.42, n * 0.74, n * 0.77) < stroke;
      const floor = distSegment(u, v, n * 0.26, n * 0.77, n * 0.74, n * 0.77) < stroke;
      // Split grid inside house indicating dedicated home-office percentage
      const splitV = distSegment(u, v, n * 0.52, n * 0.45, n * 0.52, n * 0.77) < thin;
      const splitH = distSegment(u, v, n * 0.26, n * 0.58, n * 0.52, n * 0.58) < thin;
      // Subtle filled office quadrant (bottom-left room)
      const officeFill = u > n * 0.29 && u < n * 0.49 && v > n * 0.61 && v < n * 0.74;
      const ink = roofL || roofR || wallL || wallR || floor || splitV || splitH;
      const color = ink ? 0xf5f3ec : (officeFill ? 0x4c7361 : 0x345747);
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
