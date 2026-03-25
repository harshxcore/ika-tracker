import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });

const SYSTEM_INNER = '0xce10049615f440d5bb0ec3ce82be1fa479510cc98f59848903ee2a7050d0aee7';

async function explore() {
  try {
     console.log('--- Exploring SYSTEM_INNER Dynamic Fields ---');
     const fields = await client.getDynamicFields({
       parentId: SYSTEM_INNER
     });
     console.log('Dynamic Fields:', JSON.stringify(fields, null, 2));
     
     // Also search for iSUI coin metadata
     // Common iSUI could be 0x...::isui::ISUI
  } catch (err) {
    console.error('Failed:', err.message);
  }
}

explore();
