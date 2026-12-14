import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const PUBLIC_DIR = path.join(process.cwd(), 'public');
fs.mkdirSync(PUBLIC_DIR, { recursive: true });

// Minimal zero-dependency PNG encoder (RGBA 8-bit)
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const compressed = zlib.deflateSync(raw, { level: 9 });

  return Buffer.concat([
    signature,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

function blendPixel(buf, width, x, y, r, g, b, a) {
  if (x < 0 || y < 0 || x >= width) return;
  const idx = (y * width + x) * 4;
  if (idx < 0 || idx + 3 >= buf.length) return;
  const alpha = Math.max(0, Math.min(1, a));
  buf[idx] = Math.round(buf[idx] * (1 - alpha) + r * alpha);
  buf[idx + 1] = Math.round(buf[idx + 1] * (1 - alpha) + g * alpha);
  buf[idx + 2] = Math.round(buf[idx + 2] * (1 - alpha) + b * alpha);
  buf[idx + 3] = 255;
}

function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const l2 = dx * dx + dy * dy;
  if (l2 === 0) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function renderCyberIcon(size, maskable) {
  const buf = Buffer.alloc(size * size * 4);
  const cx = size / 2;
  const cy = size / 2;
  // Maskable icons keep artwork inside central 68% (~16% safe margin each side)
  const scale = maskable ? 0.66 : 0.82;
  const radius = (size * scale) / 2;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      // Deep cyber obsidian gradient background
      const nx = (x - cx) / size;
      const ny = (y - cy) / size;
      const radial = Math.hypot(nx, ny);
      const glow = Math.max(0, 1 - radial * 2.1);

      const bgR = Math.round(5 + glow * 10);
      const bgG = Math.round(7 + glow * 26);
      const bgB = Math.round(13 + glow * 44);
      buf[idx] = bgR;
      buf[idx + 1] = bgG;
      buf[idx + 2] = bgB;
      buf[idx + 3] = 255;

      // Subtle architectural grid
      const gridStep = Math.max(12, Math.round(size / 10));
      if (x % gridStep === 0 || y % gridStep === 0) {
        blendPixel(buf, size, x, y, 0, 240, 255, 0.06);
      }

      // Octagonal cyber emblem border
      const ax = Math.abs(x - cx);
      const ay = Math.abs(y - cy);
      const octDist = Math.max(ax, ay, (ax + ay) * 0.7071);
      const borderWidth = Math.max(2, size * 0.022);

      if (Math.abs(octDist - radius) <= borderWidth) {
        const edgeAlpha = 1 - Math.abs(octDist - radius) / borderWidth;
        const mix = (x / size);
        const r = Math.round(0 * (1 - mix) + 255 * mix);
        const g = Math.round(240 * (1 - mix) + 42 * mix);
        const b = Math.round(255 * (1 - mix) + 133 * mix);
        blendPixel(buf, size, x, y, r, g, b, edgeAlpha * 0.95);
      }

      // Geometric "Y" cyber monogram inside emblem
      const s = radius * 0.56;
      const stroke = Math.max(2.2, size * 0.044);
      const d1 = distToSegment(x, y, cx - s * 0.78, cy - s * 0.72, cx, cy + s * 0.04);
      const d2 = distToSegment(x, y, cx + s * 0.78, cy - s * 0.72, cx, cy + s * 0.04);
      const d3 = distToSegment(x, y, cx, cy + s * 0.04, cx, cy + s * 0.85);
      const dMin = Math.min(d1, d2, d3);

      if (dMin < stroke * 1.9) {
        const halo = Math.max(0, 1 - dMin / (stroke * 1.9));
        blendPixel(buf, size, x, y, 0, 240, 255, halo * 0.25);
      }
      if (dMin <= stroke) {
        const core = Math.min(1, (stroke - dMin) * 1.4);
        blendPixel(buf, size, x, y, 240, 252, 255, core);
      }

      // High-voltage yellow accent node at top center
      const dotDist = Math.hypot(x - cx, y - (cy - s * 0.72));
      const dotR = Math.max(2, size * 0.045);
      if (dotDist <= dotR) {
        blendPixel(buf, size, x, y, 252, 238, 10, 0.98);
      }
    }
  }

  return encodePng(size, size, buf);
}

const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="cyberStroke" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#00F0FF"/>
      <stop offset="100%" stop-color="#FF2A85"/>
    </linearGradient>
    <radialGradient id="cyberGlow" cx="50%" cy="50%" r="55%">
      <stop offset="0%" stop-color="#0C243D"/>
      <stop offset="100%" stop-color="#05070D"/>
    </radialGradient>
  </defs>
  <rect width="512" height="512" fill="url(#cyberGlow)"/>
  <polygon points="154,54 358,54 458,154 458,358 358,458 154,458 54,358 54,154" fill="none" stroke="url(#cyberStroke)" stroke-width="14"/>
  <path d="M164 176 L256 266 L348 176 M256 266 L256 364" fill="none" stroke="#F0FCFF" stroke-width="30" stroke-linecap="square" stroke-linejoin="miter"/>
  <circle cx="256" cy="158" r="18" fill="#FCEE0A"/>
</svg>
`;

fs.writeFileSync(path.join(PUBLIC_DIR, 'icon.svg'), iconSvg, 'utf8');
fs.writeFileSync(path.join(PUBLIC_DIR, 'pwa-192x192.png'), renderCyberIcon(192, false));
fs.writeFileSync(path.join(PUBLIC_DIR, 'pwa-512x512.png'), renderCyberIcon(512, false));
fs.writeFileSync(
  path.join(PUBLIC_DIR, 'pwa-maskable-512x512.png'),
  renderCyberIcon(512, true),
);
fs.writeFileSync(
  path.join(PUBLIC_DIR, 'apple-touch-icon.png'),
  renderCyberIcon(180, false),
);

console.log('Generated PWA SVG and PNG icons in public/.');
