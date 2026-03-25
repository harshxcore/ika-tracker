import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });

const PKG = '0xd69f947d7ee6f224dd0dd31ec3ec30c0dd0f713a1de55d564e8e98910c4f9553';

async function listModules() {
  try {
    const modules = await client.getNormalizedMoveModulesByPackage({
      package: PKG
    });
    console.log('Modules:', Object.keys(modules));
    for (const modName of Object.keys(modules)) {
      console.log(`\nModule: ${modName}`);
      const structs = modules[modName].structs;
      console.log('Structs:', Object.keys(structs));
    }
  } catch (err) {
    console.error('Failed:', err.message);
  }
}

listModules();
