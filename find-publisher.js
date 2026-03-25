import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });

const PKG = '0x0b490b62d277395afdc9b5349f93660e8672be6de9e83dca6381d300eb892e7a';

async function findPublisher() {
  try {
     const pkg = await client.getObject({
       id: PKG,
       options: { showOwner: true }
     });
     console.log('Package Owner:', JSON.stringify(pkg.data.owner, null, 2));
     
     // Packages are immutable, but they were published by SOMEONE.
     // In 0.54.1, we can't easily get the publisher address from the package object itself
     // without looking at the transaction. 
     // But wait! If we can't find the transaction, it might be an older transaction not indexed.
     
     // Let's try to search for the Publisher object for this package
     // We'll use the search_web for "IKA 0x0b49... publisher"
  } catch (err) {
    console.error('Failed:', err.message);
  }
}

findPublisher();
