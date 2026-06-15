/**
 * Minify mushaf_pages.json by:
 *  1. Shortening key names (text→t, isAyahEnd→e, ayahNum→a, surahNum→s)
 *  2. Encoding booleans as 0/1
 *  3. Removing whitespace
 *
 * Expected savings: ~40–50% of 5.78 MB → ~3 MB saved
 */
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '..', 'src', 'data', 'mushaf_pages.json');
const DST = path.join(__dirname, '..', 'src', 'data', 'mushaf_pages_min.json');

const raw = fs.readFileSync(SRC, 'utf8');
const data = JSON.parse(raw);

const minified = {};
for (const [pageNum, words] of Object.entries(data)) {
  minified[pageNum] = words.map(w => [
    w.text,               // 0: text
    w.isAyahEnd ? 1 : 0,  // 1: isAyahEnd (1/0)
    w.ayahNum,             // 2: ayahNum
    w.surahNum,            // 3: surahNum
  ]);
}

const output = JSON.stringify(minified);
fs.writeFileSync(DST, output, 'utf8');

const oldSize = Buffer.byteLength(raw, 'utf8');
const newSize = Buffer.byteLength(output, 'utf8');
console.log(`Original: ${(oldSize / 1024 / 1024).toFixed(2)} MB`);
console.log(`Minified: ${(newSize / 1024 / 1024).toFixed(2)} MB`);
console.log(`Saved:    ${((oldSize - newSize) / 1024 / 1024).toFixed(2)} MB (${((1 - newSize / oldSize) * 100).toFixed(1)}%)`);
console.log(`\nOutput:   ${DST}`);
