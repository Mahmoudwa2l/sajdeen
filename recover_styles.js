const fs = require('fs');
const lines = fs.readFileSync('C:/Users/FlutterUser/.gemini/antigravity-ide/brain/819fecb3-0f27-48b7-9237-6dc45b9c4339/.system_generated/logs/transcript_full.jsonl', 'utf8').split('\n');
let latestDua = '';
let latestPrayer = '';

for (let i = lines.length - 1; i >= 0; i--) {
  const l = lines[i];
  if (!latestDua && l.includes('DuaScreen.styles.js') && l.includes('ReplacementContent') && !l.includes('multi_replace_file_content')) {
     latestDua = l;
  }
  if (!latestPrayer && l.includes('PrayerScreen.styles.js') && l.includes('ReplacementContent') && !l.includes('multi_replace_file_content')) {
     latestPrayer = l;
  }
  
  if (latestDua && latestPrayer) break;
}

fs.writeFileSync('recover.json', JSON.stringify({dua: latestDua.substring(0, 500), prayer: latestPrayer.substring(0, 500)}));
