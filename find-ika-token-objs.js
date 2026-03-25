import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });

const IKA_TOKEN_PKG = '0x7262fb2f7a3a14c888c438a3cd9b912469a58cf60f367352c46584262e8299aa';

async function findTreasury() {
  console.log('--- Searching for IKA Token Objects ---');
  try {
     const txs = await client.queryTransactionBlocks({
       filter: { InputObject: IKA_TOKEN_PKG },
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

findTreasury();
