import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });
const STATE = '0x1f9310238ee9298fb703c3419030b35b22bb1cc37113e3bb5007c99aec79e5b8';

async function query() {
  try {
    const res = await client.getObject({ id: STATE, options: { showContent: true } });
    console.log(JSON.stringify(res.data.content.fields, null, 2));
  } catch (err) {
    console.error('Failed:', err.message);
  }
}

query();
