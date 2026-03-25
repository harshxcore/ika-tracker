import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });

const INK_DROPLETS = '0x30cbf174d7b80b290ea0b92ed51b69d917216407a22c658f734450390578db21';

async function findCreation() {
  console.log(`--- Finding Creation of InkDroplets: ${INK_DROPLETS} ---`);
  try {
     // suiClient.getObject with showPreviousTransaction
     const obj = await client.getObject({
       id: INK_DROPLETS,
       options: { showPreviousTransaction: true }
     });
     
     const txDigest = obj.data.previousTransaction;
     console.log(`Creation/Mutation TX: ${txDigest}`);
     
     const tx = await client.getTransactionBlock({
       digest: txDigest,
       options: { showObjectChanges: true }
     });
     
     console.log('--- Objects Created/Mutated in this TX ---');
     if (tx.objectChanges) {
        tx.objectChanges.forEach(change => {
           if (change.type === 'created') {
              console.log(`- Created: ${change.objectId} TYPE: ${change.objectType}`);
           }
        });
     }
  } catch (err) {
    console.error('Failed:', err.message);
  }
}

findCreation();
