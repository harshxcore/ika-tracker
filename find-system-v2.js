import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });
const PKG = '0xd69f947d7ee6f224dd0dd31ec3ec30c0dd0f713a1de55d564e8e98910c4f9553';

async function findSystem() {
  console.log(`--- Searching for system::System objects ---`);
  try {
     // Search for transaction that created the system
     // We'll search for MoveCalls to system::initialize
     const txs = await client.queryTransactionBlocks({
       filter: { MoveFunction: { package: PKG, module: 'system', function: 'initialize' } },
       limit: 10,
       options: { showObjectChanges: true }
     });
     
     if (txs.data.length > 0) {
        console.log(`Found ${txs.data.length} initialization transactions.`);
        txs.data.forEach(tx => {
           tx.objectChanges.forEach(change => {
              if (change.type === 'created' && change.objectType.includes('::system::System')) {
                 console.log(`!!! FOUND SYSTEM: ${change.objectId} !!!`);
              }
           });
        });
     } else {
        console.log('No initialize calls found in recent history.');
     }
  } catch (err) {
    console.error('Search failed:', err.message);
  }
}

findSystem();
