const fs = require('fs');

const html = fs.readFileSync('ika.html', 'utf8');

// 1. Overview Stats Extractor
const overviewRegex = /"locked_ika":(\d+),"unlocked_ika":(\d+),"locked_isui":(\d+),"unlocked_isui":(\d+),"nft_reveals":(\d+),"riddle":(\d+),"riddle_sub":(\d+),"riddle_pools":(\d+)/;
const overviewMatch = html.match(overviewRegex);

// 2. Lock Distribution Extractor
const lockDistRegex = /"data":(\[\{"id":"[^"]+","duration":0,"label":"Season Lock".*?\}\])/;
const lockDistMatch = html.match(lockDistRegex);

// 3. Riddle Pools
const poolsRegex = /"data":\{"pool1":(\d+),"pool2":(\d+),"pool3":(\d+),"total":(\d+)/;
const poolsMatch = html.match(poolsRegex);

// 4. NFT Stats
const nftRegex = /\{"total_reveals":(\d+),"total_drizzlets":(\d+),"avg_per_reveal":(\d+),"unique_wallets":(\d+)\}/;
const nftMatch = html.match(nftRegex);

// 5. Codes Stats
const codesRegex = /\{"wallets_with_code":(\d+),"unique_codes":(\d+)\}/;
const codesMatch = html.match(codesRegex);

console.log('Overview Exists:', !!overviewMatch);
console.log('Lock Dist Exists:', !!lockDistMatch);
console.log('Riddle Pools Exists:', !!poolsMatch);
console.log('NFT Stats Exists:', !!nftMatch);
console.log('Codes Stats Exists:', !!codesMatch);

if(overviewMatch) {
  console.log("Locked IKA:", overviewMatch[1]);
}
if(lockDistMatch) {
  try {
    const arr = JSON.parse(lockDistMatch[1]);
    console.log("Lock array length:", arr.length);
  } catch(e) {
    console.log("JSON parse error on Lock array", e.message);
  }
}
