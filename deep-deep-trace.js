import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });

const PKG = '0x0b490b62d277395afdc9b5349f93660e8672be6de9e83dca6381d300eb892e7a';

async function deepDeepTrace() {
  console.log('--- Deep Tracing Package Shared Objects ---');
  try {
     // Search for transactions that used this package
     // We'll search in chunks
     let cursor = null;
     for (let i = 0; i < 5; i++) {
        const txs = await client.queryTransactionBlocks({
          filter: { InputObject: PKG },
          cursor,
          limit: 50,
          options: { showObjectChanges: true }
        });
        
        for (const tx of txs.data) {
           if (tx.objectChanges) {
              for (const change of tx.objectChanges) {
                 if (change.type === 'created' && change.objectType && change.objectType.includes('::ink_sack_tasks::InkDroplets')) {
                    console.log(`!!! FOUND InkDroplets !!!`);
                    console.log(`ID: ${change.objectId}`);
                    console.log(`Type: ${change.objectType}`);
                    return;
                 }
              }
           }
        }
        
        if (!txs.hasNextPage) break;
        cursor = txs.nextCursor;
     }
     console.log('Finished deep trace. Not found in recent chunks.');
  } catch (err) {
    console.error('Trace failed:', err.message);
  }
}

deepDeepTrace();
