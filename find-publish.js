import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });

const PKG = '0xd69f947d7ee6f224dd0dd31ec3ec30c0dd0f713a1de55d564e8e98910c4f9553';

async function findPublishTx() {
  try {
     const txs = await client.queryTransactionBlocks({
       filter: { InputObject: PKG },
       limit: 10,
       order: 'ascending',
       options: { showObjectChanges: true }
     });
     
     console.log('Publish/Early Txs:', JSON.stringify(txs, null, 2));
  } catch (err) {
    console.error('Failed:', err.message);
  }
}

findPublishTx();
