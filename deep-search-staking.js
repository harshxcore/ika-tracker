import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });

const STAKING_PKG = '0xd69f947d7ee6f224dd0dd31ec3ec30c0dd0f713a1de55d564e8e98910c4f9553';

async function deepSearch() {
  console.log(`--- Deep Searching Staking Package Shared Objects ---`);
  try {
     let cursor = null;
     const found = new Set();
     
     // Search 200 transactions
     for (let i = 0; i < 4; i++) {
        const txs = await client.queryTransactionBlocks({
          filter: { InputObject: STAKING_PKG },
          cursor,
          limit: 50,
          options: { showObjectChanges: true }
        });
        
        for (const tx of txs.data) {
           if (tx.objectChanges) {
              for (const change of tx.objectChanges) {
                 if (change.type === 'created' || change.type === 'mutated') {
                    if (change.objectType && change.objectType.includes(STAKING_PKG)) {
                       if (!found.has(change.objectId)) {
                          console.log(`- FOUND OBJECT: ${change.objectId} TYPE: ${change.objectType}`);
                          found.add(change.objectId);
                       }
                    }
                 }
              }
           }
        }
        
        if (!txs.hasNextPage) break;
        cursor = txs.nextCursor;
     }
  } catch (err) {
    console.error('Search failed:', err.message);
  }
}

deepSearch();
