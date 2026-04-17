import { Jimp } from 'jimp';

const src = './images/matcha-hero.png';
const dst = './images/matcha-transparent.png';

const img = await Jimp.read(src);
const { width, height, data } = img.bitmap;

// Get pixel color at position
const getPx = (x, y) => {
  const idx = (y * width + x) << 2;
  return [data[idx], data[idx + 1], data[idx + 2]];
};

// Detect checker color: greyish (low saturation) AND bright
const isChecker = (r, g, b) => {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const diff = max - min;
  const avg = (r + g + b) / 3;
  return diff < 22 && avg > 175;
};

// Flood fill from edges — only transparent checker pixels connected to borders
const visited = new Uint8Array(width * height);
const stack = [];

// Seed with all border pixels that are checker
for (let x = 0; x < width; x++) {
  stack.push([x, 0]);
  stack.push([x, height - 1]);
}
for (let y = 0; y < height; y++) {
  stack.push([0, y]);
  stack.push([width - 1, y]);
}

while (stack.length) {
  const [x, y] = stack.pop();
  if (x < 0 || y < 0 || x >= width || y >= height) continue;
  const i = y * width + x;
  if (visited[i]) continue;
  visited[i] = 1;

  const [r, g, b] = getPx(x, y);
  if (!isChecker(r, g, b)) continue;

  // Make transparent
  const idx = i << 2;
  data[idx + 3] = 0;

  // Push neighbors
  stack.push([x + 1, y]);
  stack.push([x - 1, y]);
  stack.push([x, y + 1]);
  stack.push([x, y - 1]);
}

// Anti-alias edge cleanup: for any remaining pixels near transparent ones, reduce alpha if they're light-grey
for (let y = 1; y < height - 1; y++) {
  for (let x = 1; x < width - 1; x++) {
    const idx = (y * width + x) << 2;
    if (data[idx + 3] === 0) continue;
    const [r, g, b] = [data[idx], data[idx + 1], data[idx + 2]];
    if (!isChecker(r, g, b)) continue;

    // Check if any neighbor is transparent
    const neighbors = [
      ((y - 1) * width + x) << 2,
      ((y + 1) * width + x) << 2,
      (y * width + (x - 1)) << 2,
      (y * width + (x + 1)) << 2,
    ];
    for (const n of neighbors) {
      if (data[n + 3] === 0) {
        data[idx + 3] = 0;
        break;
      }
    }
  }
}

await img.write(dst);
console.log(`Saved: ${dst}`);
