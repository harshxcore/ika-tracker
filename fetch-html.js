import fs from 'fs';

async function fetchHtml() {
  const res = await fetch('https://ika-analytics.vercel.app/');
  const html = await res.text();
  fs.writeFileSync('vercel.html', html, 'utf8');
  console.log('Saved to vercel.html');
}

fetchHtml();
