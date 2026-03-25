import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });

const VALIDATORS_TABLE = '0x5c0b7a63d317c4f6d56b34aa6706c4aa3d38244865568ed6f262eb66c3ab6629';

async function listFields() {
  try {
    const fields = await client.getDynamicFields({
      parentId: VALIDATORS_TABLE
    });
    console.log('Fields:', JSON.stringify(fields, null, 2));
    
    if (fields.data.length > 0) {
      const firstFieldId = fields.data[0].objectId;
      const res = await client.getObject({
        id: firstFieldId,
        options: { showContent: true }
      });
      console.log('First Validator Wrapper:', JSON.stringify(res.data.content.fields, null, 2));
      
      // Usually, the value is another object
      const valObjId = res.data.content.fields.value;
      if (typeof valObjId === 'string') {
          const valRes = await client.getObject({
            id: valObjId,
            options: { showContent: true }
          });
          console.log('Validator Data:', JSON.stringify(valRes.data.content.fields, null, 2));
      } else if (res.data.content.fields.value.id) {
          const valRes = await client.getObject({
            id: res.data.content.fields.value.id.id,
            options: { showContent: true }
          });
          console.log('Validator Data:', JSON.stringify(valRes.data.content.fields, null, 2));
      }
    }
  } catch (err) {
    console.error('Failed:', err.message);
  }
}

listFields();
