const fs = require('fs');

const files = ['001.svg', '002.svg', '003.svg', '004.svg', '100.svg', '300.svg', '604.svg'];
files.forEach(f => {
  const c = fs.readFileSync('./assets/mushaf/' + f, 'utf8');
  const match = c.match(/viewBox="(.*?)"/);
  console.log(f, match ? match[1] : 'no viewBox');
});
