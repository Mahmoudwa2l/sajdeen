const fs = require('fs');
const content = fs.readFileSync('src/data/duasData.js', 'utf8');
const regex = /"source":\s*"(.*?)"/g;
const counts = {};
let match;
while ((match = regex.exec(content)) !== null) {
  counts[match[1]] = (counts[match[1]] || 0) + 1;
}
const sorted = Object.entries(counts).sort((a,b) => b[1] - a[1]).map(([k,v]) => `${v}: ${k}`);
console.log(sorted.join('\n'));
