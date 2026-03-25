import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 1080 });
  await page.goto('https://inksack.wal.app/mainnet', { waitUntil: 'networkidle0' });
  
  // Wait a bit just in case
  await new Promise(r => setTimeout(r, 5000));
  
  await page.screenshot({ path: 'inksack-screenshot.png', fullPage: true });
  console.log('Screenshot saved to inksack-screenshot.png');
  
  await browser.close();
})();
