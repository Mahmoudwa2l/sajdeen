const fs = require('fs');
const content = fs.readFileSync('src/data/duasData.js', 'utf8');
const idRegex = /"id":\s*"(.*?)".*?"benefit":\s*"(.*?)"/gs;
let m;
const benefits = {};
while ((m = idRegex.exec(content)) !== null) {
  benefits[m[1]] = m[2];
}
console.log(JSON.stringify(benefits, null, 2));
