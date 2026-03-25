import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });

const RIDDLE_PKG = '0x0b490b62d277395afdc9b5349f93660e8672be6de9e83dca6381d300eb892e7a';

async function findInkDroplets() {
  console.log(`Searching for InkDroplets object...`);
  try {
     // Search for transaction that created InkDroplets
     const txs = await client.queryTransactionBlocks({
       filter: { InputObject: RIDDLE_PKG },
       limit: 50,
       options: { showObjectChanges: true }
     });
     
     for (const tx of txs.data) {
        if (tx.objectChanges) {
           for (const change of tx.objectChanges) {
              if (change.objectType && change.objectType.includes('InkDroplets')) {
                 console.log(`FOUND InkDroplets: ${change.objectId}`);
                 console.log(`Type: ${change.objectType}`);
                 return;
              }
           }
        }
     }
     console.log('Not found in recent transactions.');
  } catch (err) {
    console.error('Search failed:', err.message);
  }
}

findInkDroplets();
