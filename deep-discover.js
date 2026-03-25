import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });

const PACKAGES = [
  '0xd69f947d7ee6f224dd0dd31ec3ec30c0dd0f713a1de55d564e8e98910c4f9553', // Staking
  '0xd2197b1ce2096e96e726c29fa2c138c5c6748da169b81d34927c522b7499f1d7', // NFT
  '0x0b490b62d277395afdc9b5349f93660e8672be6de9e83dca6381d300eb892e7a'  // Riddle
];

async function discover() {
  console.log('--- Searching for IKA Shared Objects ---');
  
  for (const pkg of PACKAGES) {
    console.log(`\nScanning Package: ${pkg}`);
    try {
      // Query objects created by this package
      // This is a common pattern for finding shared objects if we don't have the ID
      let hasNextPage = true;
      let cursor = null;
      
      while (hasNextPage) {
        const res = await client.queryObjects({
          filter: { Package: pkg },
          options: { showType: true, showContent: true },
          cursor,
          limit: 50
        });

        for (const obj of res.data) {
          console.log(`- FOUND [${obj.data.objectId}] : ${obj.data.type}`);
          // If it's a vault or registry, it's likely what we need
          if (obj.data.type.toLowerCase().includes('vault') || 
              obj.data.type.toLowerCase().includes('registry') ||
              obj.data.type.toLowerCase().includes('pool') ||
              obj.data.type.toLowerCase().includes('staked')) {
            console.log('  >>> POTENTIAL MATCH:', JSON.stringify(obj.data.content.fields, null, 2));
          }
        }

        hasNextPage = res.hasNextPage;
        cursor = res.nextCursor;
        if (!hasNextPage) break;
      }

    } catch (err) {
      console.error(`- Error scanning ${pkg}:`, err.message);
    }
  }
}

discover();
