import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });

const PKG = '0xd69f947d7ee6f224dd0dd31ec3ec30c0dd0f713a1de55d564e8e98910c4f9553';

async function findShared() {
  console.log('--- Finding Shared Objects for Staking ---');
  
  try {
    // Query last few transactions for this package
    const txs = await client.queryTransactionBlocks({
      filter: { InputObject: PKG }, // This might be too broad or wrong for package
      limit: 10,
      options: { showObjectChanges: true }
    });

    // Alternatively, search by MoveFunction?
    const txs2 = await client.queryTransactionBlocks({
      filter: { MoveFunction: { package: PKG, module: 'staked_ika', function: 'stake' } },
      limit: 10,
      options: { showObjectChanges: true }
    });

    const allTxs = [...txs.data, ...txs2.data];

    for (const tx of allTxs) {
      if (!tx.objectChanges) continue;
      for (const change of tx.objectChanges) {
        if (change.type === 'mutated' || change.type === 'created') {
          if (change.objectType && change.objectType.includes(PKG)) {
            console.log(`FOUND OBJ: ${change.objectId} TYPE: ${change.objectType}`);
          }
        }
      }
    }

  } catch (err) {
    console.error('Failed:', err.message);
  }
}

findShared();
