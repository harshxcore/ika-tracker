import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });

const SYSTEM = '0x215de95d27454d102d6f82ff9c54d8071eb34d5706be85b5c73cbd8173013c80';

async function explore() {
  try {
     console.log('--- Exploring SYSTEM Dynamic Fields ---');
     const fields = await client.getDynamicFields({
       parentId: SYSTEM
     });
     console.log('Dynamic Fields:', JSON.stringify(fields, null, 2));
     
     const obj = await client.getObject({
         id: SYSTEM,
         options: { showContent: true }
     });
     console.log('System Object Content:', JSON.stringify(obj.data.content.fields, null, 2));

  } catch (err) {
    console.error('Failed:', err.message);
  }
}

explore();
