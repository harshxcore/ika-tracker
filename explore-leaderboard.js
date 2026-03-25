import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });

const LEADERBOARD = '0x1c0173515624e7c16e5013c5ce35841e9954cee47c01ebf57830efc2856fb619';

async function explore() {
  try {
     console.log('--- Exploring LEADERBOARD Dynamic Fields ---');
     const fields = await client.getDynamicFields({
       parentId: LEADERBOARD
     });
     console.log('Dynamic Fields:', JSON.stringify(fields, null, 2));

  } catch (err) {
    console.error('Failed:', err.message);
  }
}

explore();
