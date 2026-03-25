import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });

const SYSTEM = '0x215de95d27454d102d6f82ff9c54d8071eb34d5706be85b5c73cbd8173013c80';

async function traceSystem() {
  console.log(`Tracing System object: ${SYSTEM}`);
  try {
     const txs = await client.queryTransactionBlocks({
       filter: { InputObject: SYSTEM },
       limit: 10,
       options: { showObjectChanges: true, showInput: true }
     });
     
     for (const tx of txs.data) {
        console.log(`TX: ${tx.digest} BY: ${tx.transaction.data.sender}`);
        // Log all created objects in these admin transactions
        if (tx.objectChanges) {
           for (const change of tx.objectChanges) {
              if (change.type === 'created') {
                 console.log(`- Created: ${change.objectId} (${change.objectType})`);
              }
           }
        }
     }
  } catch (err) {
    console.error('Trace failed:', err.message);
  }
}

traceSystem();
