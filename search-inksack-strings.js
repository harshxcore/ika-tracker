import fs from 'fs';

async function searchStrings() {
  console.log('--- Searching Inksack JS Bundle Strings ---');
  try {
    const res = await fetch('https://inksack.wal.app/assets/index-CLGwWHse.js');
    const content = await res.text();
    const terms = ['1 Day Lock', '7 Day Lock', '30 Day Lock', 'total_staked', 'IKA', 'locked_ika'];
    
    terms.forEach(term => {
      const idx = content.indexOf(term);
      if (idx !== -1) {
        const context = content.substring(idx - 50, idx + 150);
        console.log(`- FOUND "${term}" CONTEXT: ${context.replace(/\n/g, ' ')}`);
      }
    });
  } catch (err) {
    console.error('Failed:', err.message);
  }
}

searchStrings();
