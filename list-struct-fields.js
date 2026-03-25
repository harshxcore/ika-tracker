import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });

const PKG = '0xd69f947d7ee6f224dd0dd31ec3ec30c0dd0f713a1de55d564e8e98910c4f9553';

async function listAllStructs() {
  try {
    const modules = await client.getNormalizedMoveModulesByPackage({
      package: PKG
    });
    
    for (const [modName, mod] of Object.entries(modules)) {
      console.log(`\n--- Module: ${modName} ---`);
      for (const [structName, struct] of Object.entries(mod.structs)) {
        console.log(`Struct: ${structName}`);
        if (struct.fields) {
            console.log(`  Fields: ${struct.fields.map(f => f.name).join(', ')}`);
        }
      }
    }
  } catch (err) {
    console.error('Failed:', err.message);
  }
}

listAllStructs();
