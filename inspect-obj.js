import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });

const OBJ = '0xbb3fe1abd0a3e67a028cb00732b295ec7b3e2ff64c78e33db13802a528d5c187';

async function inspect() {
  try {
    const res = await client.getObject({
      id: OBJ,
      options: { showContent: true }
    });
    console.log('Object fields:', JSON.stringify(res.data.content.fields, null, 2));
  } catch (err) {
    console.error('Failed:', err.message);
  }
}

inspect();
