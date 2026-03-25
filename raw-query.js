import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });

const STAKING_PKG = '0xd69f947d7ee6f224dd0dd31ec3ec30c0dd0f713a1de55d564e8e98910c4f9553';

async function search() {
  console.log(`Searching for objects of package: ${STAKING_PKG}`);
  try {
     // Search for object by type prefix - this is technically suix_getOwnedObjects but we can filter
     // Wait, shared objects don't have an owner.
     // We can use suix_queryObjects with a filter.
     
     // In 0.54.1, let's check if queryObjects works with a different filter
     const res2 = await client.call('suix_queryObjects', [
       {
         MatchAll: [
           { StructType: `${STAKING_PKG}::system_inner::SystemInner` }
         ]
       },
       null, // cursor
       10,   // limit
       { showContent: true, showType: true }
     ]);
     console.log('Query SystemInner:', JSON.stringify(res2, null, 2));

     const res3 = await client.call('suix_queryObjects', [
        {
          MatchAll: [
            { StructType: `${STAKING_PKG}::staked_ika::StakedIka` }
          ]
        },
        null, // cursor
        10,   // limit
        { showContent: true, showType: true }
      ]);
      console.log('Query StakedIka:', JSON.stringify(res3, null, 2));

  } catch (err) {
    console.error('Search failed:', err.message);
  }
}

search();
