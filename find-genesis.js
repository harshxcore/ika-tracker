import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });

const PKG = '0x0b490b62d277395afdc9b5349f93660e8672be6de9e83dca6381d300eb892e7a';

async function findGenesis() {
  console.log('--- Searching for Package Genesis Transaction ---');
  try {
     // Get transactions where this package was an input or created
     // Order ascending to find the first ones
     const txs = await client.queryTransactionBlocks({
       filter: { InputObject: PKG },
       order: 'ascending',
       limit: 10,
       options: { showObjectChanges: true }
     });
     
     console.log(`Found ${txs.data.length} early transactions.`);
     for (const tx of txs.data) {
        console.log(`TX: ${tx.digest}`);
        if (tx.objectChanges) {
           for (const change of tx.objectChanges) {
              if (change.type === 'created' || change.type === 'published') {
                 console.log(`- ${change.type}: ${change.objectId} (${change.objectType})`);
              }
           }
        }
     }
  } catch (err) {
    console.error('Failed:', err.message);
  }
}

findGenesis();
