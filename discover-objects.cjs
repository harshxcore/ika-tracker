const { SuiClient, getFullnodeUrl } = require('@mysten/sui.js/client');

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });

const STAKING_PACKAGE = '0xd69f947d7ee6f224dd0dd31ec3ec30c0dd0f713a1de55d564e8e98910c4f9553';

async function discover() {
  console.log('--- Discovering IKA Staking Objects ---');
  
  try {
    // Search for objects related to the package
    const objects = await client.getOwnedObjects({
      owner: STAKING_PACKAGE,
      options: { showType: true, showContent: true }
    });
    
    console.log('Owned Objects:', JSON.stringify(objects, null, 2));

    // Try to find shared objects by querying the leaderboard or other known objects
    const knownObjects = [
      '0x1c0173515624e7c16e5013c5ce35841e9954cee47c01ebf57830efc2856fb619', // Leaderboard
    ];

    for (const id of knownObjects) {
      const res = await client.getObject({
        id,
        options: { showContent: true, showType: true }
      });
      console.log(`Object ${id}:`, JSON.stringify(res, null, 2));
    }

  } catch (err) {
    console.error('Discovery failed:', err.message);
  }
}

discover();
