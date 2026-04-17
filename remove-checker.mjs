import { Jimp } from 'jimp';

const src = './images/matcha-hero.png';
const dst = './images/matcha-transparent.png';

const img = await Jimp.read(src);
const { width, height } = img.bitmap;

// The checker pattern uses two grey/white values alternating every ~16-24 pixels
// Typical checker: #FFFFFF and #CCCCCC (or similar)
// We detect these by: pixel is near-grey (R≈G≈B) AND falls on the checker pattern
// Simpler: any pixel that is light grey or white in the non-drink areas is made transparent

// Strategy: flood-fill-ish from corners + detect grey checker pixels
// Easier: threshold-based — if R,G,B are all close (grey) AND bright enough, make transparent

img.scan(0, 0, width, height, function (x, y, idx) {
  const r = this.bitmap.data[idx + 0];
  const g = this.bitmap.data[idx + 1];
  const b = this.bitmap.data[idx + 2];

  // Detect grey/near-grey pixels (R≈G≈B, low saturation)
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const diff = max - min;
  const avg = (r + g + b) / 3;

  // Checker pattern pixels: low saturation (diff<15) AND bright (avg > 180)
  if (diff < 20 && avg > 170) {
    this.bitmap.data[idx + 3] = 0; // fully transparent
  }
});

await img.write(dst);
console.log(`Saved transparent PNG: ${dst}`);
