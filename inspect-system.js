import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });

const SYSTEM_INNER = '0xce10049615f440d5bb0ec3ce82be1fa479510cc98f59848903ee2a7050d0aee7';

async function inspect() {
  try {
    const res = await client.getObject({
      id: SYSTEM_INNER,
      options: { showContent: true }
    });
    console.log('SYSTEM_INNER fields:', JSON.stringify(res.data.content.fields, null, 2));
    
    // Also check the System wrapper if it exists (usually has a shorter ID or near the package)
    // Sometimes the system object is at 0x5? No that's for Sui native.
    // Let's search for objects with type containing "::system::System"
  } catch (err) {
    console.error('Failed:', err.message);
  }
}

inspect();
