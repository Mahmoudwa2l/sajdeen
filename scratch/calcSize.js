const fs = require('fs');
const path = require('path');

function getDirSize(dirPath) {
  let size = 0;
  const files = fs.readdirSync(dirPath);

  for (let i = 0; i < files.length; i++) {
    const filePath = path.join(dirPath, files[i]);
    const stats = fs.statSync(filePath);

    if (stats.isDirectory()) {
      if (files[i] !== 'node_modules' && files[i] !== '.git' && files[i] !== 'android' && files[i] !== 'ios') {
        size += getDirSize(filePath);
      }
    } else {
      size += stats.size;
    }
  }

  return size;
}

const totalSize = getDirSize(__dirname + '/../');
console.log('Project size (excluding node_modules, android, ios, .git):', (totalSize / (1024 * 1024)).toFixed(2) + ' MB');

function getAssetsSize() {
  let size = 0;
  if (fs.existsSync(__dirname + '/../assets')) {
    const files = fs.readdirSync(__dirname + '/../assets');
    for (const f of files) {
      size += fs.statSync(path.join(__dirname + '/../assets', f)).size;
    }
  }
  return size;
}
console.log('Assets size:', (getAssetsSize() / (1024 * 1024)).toFixed(2) + ' MB');
