const fs = require('fs');
const lines = fs.readFileSync('C:/Users/FlutterUser/.gemini/antigravity-ide/brain/819fecb3-0f27-48b7-9237-6dc45b9c4339/.system_generated/logs/transcript_full.jsonl', 'utf8').split('\n');

let duaFile = '';
let prayerFile = '';

for (let i = lines.length - 1; i >= 0; i--) {
  const line = lines[i];
  // Parse JSON
  try {
     const step = JSON.parse(line);
     if (step.type === 'CODE_ACTION' && step.content) {
         if (!duaFile && step.content.includes('DuaScreen.styles.js') && step.content.includes('File Path:')) {
             const m = step.content.match(/File Path: `[^`]*DuaScreen\.styles\.js`[\s\S]*?(?=The above content|$)/);
             if (m) duaFile = m[0];
         }
         if (!prayerFile && step.content.includes('PrayerScreen.styles.js') && step.content.includes('File Path:')) {
             const m = step.content.match(/File Path: `[^`]*PrayerScreen\.styles\.js`[\s\S]*?(?=The above content|$)/);
             if (m) prayerFile = m[0];
         }
     }
  } catch (e) {}
}

fs.writeFileSync('dua_recover.txt', duaFile);
fs.writeFileSync('prayer_recover.txt', prayerFile);
