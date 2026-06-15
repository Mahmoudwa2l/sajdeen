const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const assetsDir = path.join(__dirname, '..', 'assets');
const images = [
  'icon.png',
  'adaptive-icon.png',
  'splash-icon.png',
  'favicon.png',
  'images/banner.png'
];

async function optimizeImages() {
  for (const img of images) {
    const imgPath = path.join(assetsDir, img);
    if (!fs.existsSync(imgPath)) continue;
    
    const tempPath = imgPath + '.tmp.png';
    const metadata = await sharp(imgPath).metadata();
    
    console.log(`Optimizing ${img}... Original size: ${(fs.statSync(imgPath).size / 1024 / 1024).toFixed(2)} MB`);
    
    await sharp(imgPath)
      .png({ quality: 80, compressionLevel: 9 })
      .toFile(tempPath);
      
    fs.renameSync(tempPath, imgPath);
    console.log(`Finished ${img}. New size: ${(fs.statSync(imgPath).size / 1024 / 1024).toFixed(2)} MB\n`);
  }
}

optimizeImages().catch(console.error);
