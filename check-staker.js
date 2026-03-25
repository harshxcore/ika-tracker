import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });

const TOP_STAKER = '0x4410b378438d8a6fd9eacf565b16615d9589b83c62f2d11a16f4e4ed95a0c3ca';

async function checkStaker() {
  console.log(`Checking staker: ${TOP_STAKER}`);
  try {
     const objects = await client.getOwnedObjects({
       owner: TOP_STAKER,
       options: { showType: true, showContent: true }
     });
     
     console.log('Owned Objects count:', objects.data.length);
     for (const obj of objects.data) {
        if (obj.data.type && (obj.data.type.includes('ika') || obj.data.type.includes('stake'))) {
           console.log(`- FOUND: ${obj.data.objectId} TYPE: ${obj.data.type}`);
           console.log('  Fields:', JSON.stringify(obj.data.content.fields, null, 2));
        }
     }
  } catch (err) {
    console.error('Failed:', err.message);
  }
}

checkStaker();
