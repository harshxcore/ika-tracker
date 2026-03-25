import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });

const REGISTRY = '0xb120c0d55432630fce61f7854795a3463deb6e3b443cc4ae72e1282073ff56e4';

async function query() {
  try {
    const res = await client.getObject({
      id: REGISTRY,
      options: { showType: true, showContent: true }
    });
    console.log('--- Registry State ---');
    console.log(`Type: ${res.data.type}`);
    console.log(JSON.stringify(res.data.content, null, 2));
  } catch (err) {
    console.error('Failed:', err.message);
  }
}

query();
