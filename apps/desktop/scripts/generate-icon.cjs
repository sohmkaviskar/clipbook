const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const svgPath = path.join(__dirname, '..', 'logo.svg');
const publicDir = path.join(__dirname, '..', 'public');

if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });

const svgBuffer = fs.readFileSync(svgPath);

// Generate PNGs at multiple sizes
const sizes = [16, 32, 48, 64, 128, 256, 512];

Promise.all(
  sizes.map((size) =>
    sharp(svgBuffer)
      .resize(size, size)
      .png()
      .toFile(path.join(publicDir, `icon-${size}.png`))
  )
).then(() => {
  // Main 256 PNG used by Electron
  return sharp(svgBuffer)
    .resize(256, 256)
    .png()
    .toFile(path.join(publicDir, 'icon.png'));
}).then(() => {
  console.log('Icons generated successfully.');
}).catch((err) => {
  console.error('Failed to generate icons:', err);
  process.exit(1);
});
