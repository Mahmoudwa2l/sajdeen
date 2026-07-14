/**
 * Generate simple tab icon PNGs for Android native tabs.
 * iOS uses SF Symbols, so these are Android-only fallbacks.
 * 
 * Run: node scripts/generateTabIcons.js
 */
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const OUTPUT_DIR = path.join(__dirname, '..', 'assets', 'tab-icons');
if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });

const SIZE = 26;
const ICONS = {
  home: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${SIZE}" height="${SIZE}"><path fill="#000" d="M416 174.74V48h-80v58.45L256 32 0 272h64v208h144V320h96v160h144V272h64z"/></svg>`,
  heart: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${SIZE}" height="${SIZE}"><path fill="#000" d="M256 448l-30.164-27.211C118.718 322.927 48 258.636 48 179.99 48 114.205 101.573 64 166.4 64c36.9 0 72.242 17.136 89.6 43.882C273.358 81.136 308.7 64 345.6 64 410.427 64 464 114.205 464 179.99c0 78.646-70.718 142.937-177.836 240.799z"/></svg>`,
  book: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${SIZE}" height="${SIZE}"><path fill="#000" d="M256 160c16-63.16 76.43-95.41 208-96a15.94 15.94 0 0 1 16 16v288a16 16 0 0 1-16 16c-128.11 0-177.45 28.23-208 64-30.55-35.77-79.89-64-208-64a16 16 0 0 1-16-16V80a15.94 15.94 0 0 1 16-16c131.57.59 192 32.84 208 96z"/></svg>`,
  calendar: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${SIZE}" height="${SIZE}"><path fill="#000" d="M480 128a64 64 0 0 0-64-64h-16V48a16 16 0 0 0-32 0v16H144V48a16 16 0 0 0-32 0v16H96a64 64 0 0 0-64 64v12a4 4 0 0 0 4 4h440a4 4 0 0 0 4-4zM32 416a64 64 0 0 0 64 64h320a64 64 0 0 0 64-64V180H32z"/></svg>`,
  person: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${SIZE}" height="${SIZE}"><path fill="#000" d="M256 256a112 112 0 1 0-112-112 112 112 0 0 0 112 112zm0 32c-79.529 0-238 39.947-238 120v40a16 16 0 0 0 16 16h444a16 16 0 0 0 16-16v-40c0-80.053-158.471-120-238-120z"/></svg>`,
};

async function generate() {
  for (const [name, svg] of Object.entries(ICONS)) {
    // 1x (mdpi - 26dp)
    await sharp(Buffer.from(svg))
      .resize(SIZE, SIZE)
      .png()
      .toFile(path.join(OUTPUT_DIR, `${name}.png`));
    
    // 2x (xhdpi - 52dp)
    await sharp(Buffer.from(svg))
      .resize(SIZE * 2, SIZE * 2)
      .png()
      .toFile(path.join(OUTPUT_DIR, `${name}@2x.png`));
      
    // 3x (xxhdpi - 78dp)
    await sharp(Buffer.from(svg))
      .resize(SIZE * 3, SIZE * 3)
      .png()
      .toFile(path.join(OUTPUT_DIR, `${name}@3x.png`));
      
    console.log(`✓ Generated ${name} (1x, 2x, 3x)`);
  }
  console.log('\nDone! High-res Tab icons generated.');
}

generate().catch(console.error);
