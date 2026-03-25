import fs from 'fs';

async function findInJS() {
  console.log('--- Searching Inksack JS Bundle ---');
  try {
    const res = await fetch('https://inksack.wal.app/assets/index-CLGwWHse.js');
    const content = await res.text();
    const regex = /0x[a-fA-F0-9]{40,}/g;
    const matches = content.match(regex) || [];
    const unique = [...new Set(matches)];
    console.log(`Found ${unique.length} hex addresses.`);
    fs.writeFileSync('ids.json', JSON.stringify(unique, null, 2));
    console.log('Saved to ids.json');
  } catch (err) {
    console.error('Failed:', err.message);
  }
}

findInJS();
