import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });

const OTHER_PKG = '0xb874c9b51b63e05425b74a22891c35b8da447900e577667b52e85a16d4d85486';

async function search() {
  console.log(`--- Searching Other Package: ${OTHER_PKG} ---`);
  try {
     const txs = await client.queryTransactionBlocks({
       filter: { InputObject: OTHER_PKG },
       limit: 50,
       options: { showObjectChanges: true }
     });
     
     for (const tx of txs.data) {
        if (tx.objectChanges) {
           for (const change of tx.objectChanges) {
              if (change.type === 'created' || change.type === 'mutated') {
                 console.log(`- FOUND: ${change.objectId} TYPE: ${change.objectType}`);
              }
           }
        }
     }
  } catch (err) {
    console.error('Search failed:', err.message);
  }
}

search();
