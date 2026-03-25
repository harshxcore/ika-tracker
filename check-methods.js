import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';

const client = new SuiClient({ url: getFullnodeUrl('mainnet') });

console.log('Available SuiClient Methods:');
console.log(Object.getOwnPropertyNames(Object.getPrototypeOf(client)));
