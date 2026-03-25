import fs from 'fs';
import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });
const IDs = JSON.parse(fs.readFileSync('ids.json', 'utf8'));

async function audit() {
  console.log(`--- Auditing ${IDs.length} IDs ---`);
  const results = [];
  
  // Batch requests in chunks of 20
  for (let i = 0; i < IDs.length; i += 20) {
    const chunk = IDs.slice(i, i + 20);
    try {
      const res = await client.multiGetObjects({
        ids: chunk,
        options: { showType: true }
      });
      
      res.forEach(obj => {
        if (obj.data) {
          results.push({ id: obj.data.objectId, type: obj.data.type });
        }
      });
    } catch (err) {
      console.error(`Error auditing chunk starting at ${i}:`, err.message);
    }
  }
  
  console.log('--- Audit Results ---');
  results.forEach(r => {
    if (r.type && (r.type.includes('ika') || r.type.includes('stake') || r.type.includes('Droplets') || r.type.includes('System'))) {
      console.log(`[TARGET] ${r.id} : ${r.type}`);
    } else {
      // console.log(`${r.id} : ${r.type}`);
    }
  });

  fs.writeFileSync('audit_results.json', JSON.stringify(results, null, 2));
}

audit();
