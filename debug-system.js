import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });
const SYSTEM_INNER = '0xce10298a000676a1006708b7ba3d488fa291bdba4a7aae84b70d188f440f393';

async function query() {
  try {
    const res = await client.getObject({ id: SYSTEM_INNER, options: { showType: true, showContent: true } });
    if (!res.data) {
        console.log(`Object ${SYSTEM_INNER} NOT FOUND`);
        return;
    }
    console.log('Type:', res.data.type);
    console.log('Content:', JSON.stringify(res.data.content, null, 2));
  } catch (err) {
    console.error('Failed:', err.message);
  }
}

query();
