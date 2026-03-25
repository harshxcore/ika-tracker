import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });
const SYSTEM = '0x215de95d27454d102d6f82ff9c54d8071eb34d5706be85b5c73cbd8173013c80';

async function query() {
  const res = await client.getObject({ id: SYSTEM, options: { showContent: true } });
  console.log(JSON.stringify(res.data.content.fields, null, 2));
}

query();
