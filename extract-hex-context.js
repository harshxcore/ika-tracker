import fs from 'fs';

const content = fs.readFileSync('c:\\Users\\rajh2\\.gemini\\antigravity\\playground\\shining-glenn\\vercel.html', 'utf8');
const regex = /0x[a-fA-F0-9]{32,}/g;
const matches = content.match(regex) || [];
const unique = [...new Set(matches)];

console.log('Hex strings found:', unique.length);
unique.forEach(m => {
  const context = content.substring(content.indexOf(m) - 50, content.indexOf(m) + 150);
  console.log(`- ${m} CONTEXT: ${context.replace(/\n/g, ' ')}`);
});
