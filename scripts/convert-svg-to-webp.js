const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ASSETS_DIR = path.join(__dirname, '../assets');
const OUTPUT_DIR = path.join(__dirname, '../assets/mushaf-webp');

async function convertAll() {
  // Ensure output directory exists
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  // Find all .svg files in the assets directory
  const files = fs.readdirSync(ASSETS_DIR).filter(f => f.endsWith('.svg'));
  console.log(`Found ${files.length} SVG files to convert to WebP in ${ASSETS_DIR}.`);

  let count = 0;
  for (const file of files) {
    const inputPath = path.join(ASSETS_DIR, file);
    const outputPath = path.join(OUTPUT_DIR, file.replace('.svg', '.webp'));

    try {
      // Use density 144 for 2x resolution to ensure the text is crisp
      await sharp(inputPath, { density: 144 })
        .webp({ quality: 80, effort: 6 }) // quality 80 is excellent, effort 6 is max compression
        .toFile(outputPath);
      
      count++;
      if (count % 50 === 0) {
        console.log(`Converted ${count}/${files.length} (${Math.round((count/files.length)*100)}%)`);
      }
    } catch (err) {
      console.error(`Error converting ${file}:`, err);
    }
  }

  console.log(`\n✅ Conversion complete! Successfully converted ${count} files.`);
  console.log(`WebP files are located in: ${OUTPUT_DIR}`);
}

convertAll();
