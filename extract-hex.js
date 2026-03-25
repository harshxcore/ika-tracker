import fs from 'fs';

const content = fs.readFileSync('c:\\Users\\rajh2\\.gemini\\antigravity\\playground\\shining-glenn\\vercel.html', 'utf8');
const regex = /0x[a-fA-F0-9]{40,}/g;
const matches = content.match(regex);

if (matches) {
  const unique = [...new Set(matches)];
  console.log('Found Hex Strings:', unique);
} else {
  console.log('No hex strings found.');
}
