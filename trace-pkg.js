import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });

const PKG = '0xd69f947d7ee6f224dd0dd31ec3ec30c0dd0f713a1de55d564e8e98910c4f9553';

async function trace() {
  try {
    const pkgObj = await client.getObject({
      id: PKG,
      options: { showOwner: true }
    });
    console.log('Package Owner:', JSON.stringify(pkgObj.data.owner, null, 2));

    // Search for the Publisher object
    const publisherRes = await client.call('suix_queryObjects', [
       {
         MatchAll: [
           { StructType: '0x2::display::Publisher' }
         ]
       },
       null, 10, { showContent: true }
    ]);
    // This might fail again if Method not found.
    
    // Instead, search for recent transactions involving the package
    const txs = await client.queryTransactionBlocks({
       filter: { InputObject: PKG },
       limit: 20,
       options: { showObjectChanges: true, showInput: true }
    });
    console.log('Recent Txs count:', txs.data.length);
    for (const tx of txs.data) {
       console.log(`TX: ${tx.digest}`);
       if (tx.objectChanges) {
          for (const change of tx.objectChanges) {
             if (change.type === 'published') {
                console.log('--- PUBLISHED PACKAGE ---');
             }
             if (change.objectType && change.objectType.includes(PKG)) {
                console.log(`- Related Object: ${change.objectId} (${change.objectType})`);
             }
          }
       }
    }
  } catch (err) {
    console.error('Failed:', err.message);
  }
}

trace();
