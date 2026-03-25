import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  page.on('response', async (response) => {
    const url = response.url();
    if (url.includes('api') || url.includes('graphql') || url.includes('rpc')) {
      try {
        const text = await response.text();
        console.log(`[API RESPONSE] ${url}: ${text.substring(0, 300)}`);
      } catch(e) {}
    }
  });

  await page.goto('https://inksack.wal.app/mainnet', { waitUntil: 'networkidle0' });
  const html = await page.content();
  console.log('[PAGE HTML EXTRACT]:', html.substring(0, 500));
  await browser.close();
})();
