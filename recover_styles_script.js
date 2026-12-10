const fs = require('fs');
const readline = require('readline');

async function recover() {
  const fileStream = fs.createReadStream('C:/Users/FlutterUser/.gemini/antigravity-ide/brain/819fecb3-0f27-48b7-9237-6dc45b9c4339/.system_generated/logs/transcript_full.jsonl');
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity
  });

  let latestDua = null;
  let latestPrayer = null;

  for await (const line of rl) {
    if (line.includes('"type":"VIEW_FILE"')) {
      if (line.includes('DuaScreen.styles.js')) {
        latestDua = line;
      }
      if (line.includes('PrayerScreen.styles.js')) {
        latestPrayer = line;
      }
    }
  }

  function extractContent(logLine, filename) {
    try {
      const parsed = JSON.parse(logLine);
      const content = parsed.content || "";
      const marker = 'leading space.\n';
      const startIndex = content.indexOf(marker);
      if (startIndex === -1) {
         console.log('Marker not found in', filename);
         return null;
      }
      let actualContent = content.substring(startIndex + marker.length);
      
      const lines = actualContent.split('\n').map(l => {
        const colonIndex = l.indexOf(': ');
        if (colonIndex !== -1 && colonIndex < 10) {
          return l.substring(colonIndex + 2);
        }
        return l;
      });
      
      if (lines[lines.length - 1].includes('The above content')) {
        lines.pop();
      }
      
      return lines.join('\n');
    } catch (e) {
      console.error(e);
      return null;
    }
  }

  if (latestDua) {
    const content = extractContent(latestDua, 'DuaScreen.styles.js');
    if (content) {
      fs.writeFileSync('C:/Users/FlutterUser/OneDrive/Desktop/sajdeen/src/screens/DuaScreen/DuaScreen.styles.js', content.replace(/\r/g, ''));
      console.log('Recovered DuaScreen.styles.js');
    }
  } else {
    console.log('Could not find latest DuaScreen.styles.js in transcript');
  }
  
  if (latestPrayer) {
    const content = extractContent(latestPrayer, 'PrayerScreen.styles.js');
    if (content) {
      fs.writeFileSync('C:/Users/FlutterUser/OneDrive/Desktop/sajdeen/src/screens/PrayerScreen/PrayerScreen.styles.js', content.replace(/\r/g, ''));
      console.log('Recovered PrayerScreen.styles.js');
    }
  } else {
    console.log('Could not find latest PrayerScreen.styles.js in transcript');
  }
}

recover();
