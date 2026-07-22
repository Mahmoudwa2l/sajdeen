const fs = require('fs');
const content = fs.readFileSync('src/data/duasData.js', 'utf8');
const regex = /"id":\s*"(.*?)"/g;
const ids = [];
let m;
while ((m = regex.exec(content)) !== null) {
  ids.push(m[1]);
}
console.log('Total IDs:', ids.length);
