import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });

const STAKING_PKG = '0xd69f947d7ee6f224dd0dd31ec3ec30c0dd0f713a1de55d564e8e98910c4f9553';

async function findEvents() {
  console.log('--- Searching for Staking Package Events ---');
  try {
     // Search for events from this package
     const events = await client.queryEvents({
       query: { Package: STAKING_PKG },
       limit: 50,
       order: 'ascending'
     });
     
     console.log(`Found ${events.data.length} events.`);
     for (const event of events.data) {
        console.log(`- EVENT: ${event.type}`);
        console.log(JSON.stringify(event.parsedJson, null, 2));
     }
  } catch (err) {
    console.error('Failed:', err.message);
  }
}

findEvents();
