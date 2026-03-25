import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });
const SYSTEM_INNER = '0xce10298a000676a1006708b7ba3d488fa291bdba4a7aae84b70d188f440f393';

async function query() {
  const res = await client.getObject({ id: SYSTEM_INNER, options: { showContent: true } });
  console.log(JSON.stringify(res.data.content.fields, null, 2));
}

query();
