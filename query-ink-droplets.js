import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });

const INK_DROPLETS = '0x30cbf174d7b80b290ea0b92ed51b69d917216407a22c658f734450390578db21';

async function query() {
  try {
    const res = await client.getObject({
      id: INK_DROPLETS,
      options: { showContent: true }
    });
    console.log('--- InkDroplets State ---');
    console.log(JSON.stringify(res.data.content.fields, null, 2));
  } catch (err) {
    console.error('Failed:', err.message);
  }
}

query();
