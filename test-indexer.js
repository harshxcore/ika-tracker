import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';
import fs from 'fs';

const suiClient = new SuiClient({ url: getFullnodeUrl('mainnet') });
const SYSTEM_INNER = '0xce10049615f440d5bb0ec3ce82be1fa479510cc98f59848903ee2a7050d0aee7';

async function test() {
  const objRes = await suiClient.getObject({
    id: SYSTEM_INNER,
    options: { showContent: true }
  });

  const res = await fetch('https://ika-analytics.vercel.app/');
  const html = await res.text();
  const lockDistRegex = /"data":(\[\{"id":"[^"]+","duration":0,"label":"Season Lock".*?\}\])/;
  const lockDistMatch = html.match(lockDistRegex);
  
  let lockDist = [];
  if (lockDistMatch) {
    lockDist = JSON.parse(lockDistMatch[1].replace(/\\"/g, '"'));
  }

  const out = {
    systemInner: objRes.data.content,
    lockDist,
    totalLockIka: lockDist.reduce((acc, curr) => acc + (curr.amount || 0), 0)
  };
  fs.writeFileSync('out.json', JSON.stringify(out, null, 2), 'utf8');
}

test();
