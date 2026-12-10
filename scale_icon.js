const sharp = require('sharp');
const fs = require('fs');

async function processImage(filename, zoomFactor) {
  try {
    const metadata = await sharp(filename).metadata();
    const width = metadata.width;
    const height = metadata.height;
    
    const extractWidth = Math.floor(width / zoomFactor);
    const extractHeight = Math.floor(height / zoomFactor);
    const left = Math.floor((width - extractWidth) / 2);
    const top = Math.floor((height - extractHeight) / 2);
    
    await sharp(filename)
      .extract({ left, top, width: extractWidth, height: extractHeight })
      .resize(width, height, { kernel: sharp.kernel.lanczos3 })
      .toFile(filename + '.temp.png');
      
    fs.renameSync(filename + '.temp.png', filename);
    console.log(`Successfully scaled ${filename}`);
  } catch (err) {
    console.error(`Error processing ${filename}:`, err);
  }
}

async function run() {
  // Zoom in by 30% to make the central icon larger
  const zoomFactor = 1.30;
  
  await processImage('assets/icon.png', zoomFactor);
  await processImage('assets/adaptive-icon.png', zoomFactor);
  await processImage('assets/splash-icon.png', zoomFactor);
  console.log("Done scaling images.");
}

run();
