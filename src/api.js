import { IKA_COIN_TYPE } from './utils.js';

// ── CoinGecko Free API (no key) ──
const COINGECKO_BASE = 'https://api.coingecko.com/api/v3';

// ── Blockberry API (proxied via Vite to avoid CORS) ──
const BLOCKBERRY_API = '/api/blockberry';
const ANALYTICS_API = '/api/ika-analytics';

// ── Sui JSON-RPC API (for single address fallback lookups) ──
const SUI_RPC = 'https://fullnode.mainnet.sui.io:443';
const INK_DROPLETS_TASKS_TABLE_ID =
  '0x3e8f1888ee4c97828e7038e6cf66b987a8f50543165ca4f3b2ee905051c7b367';

// Track if API is available
let apiAvailable = true;

function normalizeSuiAddress(input) {
  if (typeof input !== 'string') return '';
  const cleaned = input.trim().toLowerCase();
  if (!cleaned) return '';
  if (/^0x[a-f0-9]{64}$/.test(cleaned)) return cleaned;
  if (/^[a-f0-9]{64}$/.test(cleaned)) return `0x${cleaned}`;
  return '';
}

function isDynamicFieldNotFoundError(err) {
  const msg = String(err?.message || '').toLowerCase();
  return (
    msg.includes('dynamic') && msg.includes('field') && msg.includes('not') && msg.includes('found')
  );
}

async function rpcRequest(method, params) {
  const res = await fetch(SUI_RPC, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method,
      params
    })
  });

  const json = await res.json();
  if (!res.ok) {
    throw new Error(`${method} failed: HTTP ${res.status}`);
  }

  if (json?.error) {
    throw new Error(json.error?.message || `${method} failed`);
  }

  return json.result;
}

/**
 * Fetch token balance directly from Sui RPC for a specific address.
 * Used when a user searches for an arbitrary address not in the top holders list.
 */
export async function fetchSingleAddressBalance(address) {
  try {
    const res = await fetch(SUI_RPC, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'suix_getBalance',
        params: [address, IKA_COIN_TYPE]
      })
    });
    const json = await res.json();
    if (json.error) return null; // Invalid address or RPC error
    
    // IKA has 9 decimals
    const rawBalance = json.result?.totalBalance || '0';
    const balance = parseInt(rawBalance, 10) / 1e9;
    
    return balance;
  } catch (err) {
    console.error('Failed to fetch individual balance:', err);
    return null;
  }
}

/**
 * Fetch IKA token price + market data from CoinGecko
 */
export async function fetchTokenMarketData() {
  try {
    const res = await fetch(
      `${COINGECKO_BASE}/coins/ika?localization=false&tickers=false&community_data=false&developer_data=false&sparkline=false`
    );
    if (!res.ok) throw new Error(`CoinGecko error: ${res.status}`);
    const data = await res.json();
    return {
      price: data.market_data?.current_price?.usd ?? null,
      priceChange24h: data.market_data?.price_change_percentage_24h ?? null,
      marketCap: data.market_data?.market_cap?.usd ?? null,
      volume24h: data.market_data?.total_volume?.usd ?? null,
      totalSupply: data.market_data?.total_supply ?? null,
      circulatingSupply: data.market_data?.circulating_supply ?? null,
      high24h: data.market_data?.high_24h?.usd ?? null,
      low24h: data.market_data?.low_24h?.usd ?? null,
      ath: data.market_data?.ath?.usd ?? null,
      athDate: data.market_data?.ath_date?.usd ?? null,
      image: data.image?.large ?? data.image?.small ?? null,
      name: data.name ?? 'IKA',
      symbol: data.symbol?.toUpperCase() ?? 'IKA',
    };
  } catch (err) {
    console.error('Failed to fetch market data:', err);
    return null;
  }
}

/**
 * Fetch token holders from Blockberry API.
 * Uses pagination to support "Load More" all the way to 27,000 holders.
 * Fallback to static data if the API limit is hit or fails.
 */
export async function fetchTokenHolders(limit = 20, offset = 0) {
  // If API has previously failed/exhausted, instantly serve static data
  if (!apiAvailable) {
    return {
      holders: getStaticHolders(limit, offset),
      total: STATIC_HOLDERS.length,
      source: 'static',
    };
  }

  try {
    const page = Math.floor(offset / limit);
    const url = `${BLOCKBERRY_API}/sui/v1/coins/${IKA_COIN_TYPE}/holders?page=${page}&size=${limit}&orderBy=DESC&sortBy=AMOUNT`;
    
    // Attempt live fetch
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      }
    });

    if (response.status === 401 || response.status === 403 || response.status === 429) {
      console.warn(`Blockberry API limit reached (${response.status}). Falling back to static data.`);
      apiAvailable = false;
      return {
        holders: getStaticHolders(limit, offset),
        total: STATIC_HOLDERS.length,
        source: 'static',
      };
    }
    
    if (!response.ok) {
      throw new Error(`Blockberry HTTP Error: ${response.status}`);
    }

    const json = await response.json();
    
    const holders = Array.isArray(json.content)
      ? json.content.map((h, i) => ({
        rank: offset + i + 1,
        address: h.holderAddress,
        balance: h.amount,
        percentage: h.percentage,
        label: h.holderName || null,
        image: h.holderImg || null,
        website: null
      }))
      : [];
    return {
      holders,
      total: extractTotalHolders(json),
      source: 'live',
    };

  } catch (error) {
    console.warn('Blockberry API failed, falling back to static data.', error);
    apiAvailable = false;
    return {
      holders: getStaticHolders(limit, offset),
      total: STATIC_HOLDERS.length,
      source: 'static',
    };
  }
}

function extractTotalHolders(payload) {
  const candidates = [
    payload?.total,
    payload?.totalCount,
    payload?.totalElements,
    payload?.count,
    payload?.page?.total,
    payload?.page?.totalCount,
    payload?.page?.totalElements,
    payload?.pagination?.total,
    payload?.pagination?.totalCount,
    payload?.pagination?.totalElements,
  ];
  for (const value of candidates) {
    const num = Number(value);
    if (Number.isFinite(num) && num > 0) {
      return Math.floor(num);
    }
  }
  return null;
}

/**
 * Static holder data from SuiVision (March 2026 snapshot)
 */
function getStaticHolders(limit, offset) {
  const slice = STATIC_HOLDERS.slice(offset, offset + limit);
  return slice.map((h, i) => ({
    rank: offset + i + 1,
    address: h.address,
    balance: h.balance,
    percentage: h.percentage,
    label: h.label,
    image: null,
    website: null,
  }));
}

/** Is the API live or using static data? */
export function isLiveData() {
  return apiAvailable;
}

/**
 * Fetch Mainnet Tasks: Season 1 wallet stats.
 * - drizzletsEarned: ink_droplets_earned
 * - ikaStaked: sum of active locked_i_sui balances (converted from 1e9 decimals)
 */
export async function fetchSeason1WalletStats(address) {
  const normalizedAddress = normalizeSuiAddress(address);
  if (!normalizedAddress) {
    throw new Error('Invalid Sui address format');
  }

  let dynamicField;
  try {
    dynamicField = await rpcRequest('suix_getDynamicFieldObject', [
      INK_DROPLETS_TASKS_TABLE_ID,
      { type: 'address', value: normalizedAddress }
    ]);
  } catch (err) {
    if (isDynamicFieldNotFoundError(err)) {
      return {
        found: false,
        address: normalizedAddress,
        ikaStaked: 0,
        drizzletsEarned: 0,
        lockEntries: 0
      };
    }
    throw err;
  }

  const taskFields = dynamicField?.data?.content?.fields;
  if (!taskFields) {
    return {
      found: false,
      address: normalizedAddress,
      ikaStaked: 0,
      drizzletsEarned: 0,
      lockEntries: 0
    };
  }

  const drizzletsRaw = Number(taskFields.ink_droplets_earned || 0);
  const lockedBalanceIds = Array.isArray(taskFields?.locked_i_sui_balance_ids?.fields?.contents)
    ? taskFields.locked_i_sui_balance_ids.fields.contents
    : [];

  let totalLockedRaw = 0;
  if (lockedBalanceIds.length > 0) {
    const chunkSize = 40;
    for (let i = 0; i < lockedBalanceIds.length; i += chunkSize) {
      const chunk = lockedBalanceIds.slice(i, i + chunkSize);
      const objects = await rpcRequest('sui_multiGetObjects', [chunk, { showContent: true }]);
      for (const obj of objects || []) {
        const currentBalance = Number(obj?.data?.content?.fields?.current_balance || 0);
        if (Number.isFinite(currentBalance) && currentBalance > 0) {
          totalLockedRaw += currentBalance;
        }
      }
    }
  }

  return {
    found: true,
    address: normalizedAddress,
    drizzletsEarned: Number.isFinite(drizzletsRaw) ? drizzletsRaw : 0,
    ikaStaked: totalLockedRaw / 1e9,
    lockEntries: lockedBalanceIds.length
  };
}

// ── Static fallback data (60 holders from SuiVision, March 2026) ──
const STATIC_HOLDERS = [
  { address: '0x62f36b79d7ea8ae189491854edd9318b29c75346792177b230a95f333ffa53ad', balance: 148265047, percentage: 1.48, label: 'Gate' },
  { address: '0x7399b11721204f4190417dd62f8104d06f4808750afdf34a264b079fb03f2942', balance: 87000000, percentage: 0.86, label: null },
  { address: '0xea0dde08fce87beb1315f3a3a1756ad748565e395c7dc1a1714f1d822aaca77f', balance: 83336869, percentage: 0.83, label: null },
  { address: '0xcc4bff19309fd2549ba19fa2053fd08bb926444912b42311063802e0512aaf5b', balance: 83303011, percentage: 0.83, label: null },
  { address: '0xc280c7824d29319343898787dd2b5f240ae8571d1877442a8377ce33abbf17db', balance: 83139531, percentage: 0.83, label: null },
  { address: '0x05b8699e1112352e3aaec91e2c5869c93f62a0b8afdde8de44f1a912b71798a5', balance: 82578863, percentage: 0.82, label: null },
  { address: '0x3a1520d6be3a16f89655f542f6e5b050d3065ff67d7287ed8005259c4a0b36b7', balance: 82277069, percentage: 0.82, label: 'Bitget' },
  { address: '0xcd63350134862b8ce33b0611ffa8bf3f8ad674ffb42da3a5d6d9f992021e3210', balance: 80000000, percentage: 0.80, label: null },
  { address: '0x330f799868ff41470ca72db3c5baf35c4c04f71dae6d251c2f48fe429e55a885', balance: 67626092, percentage: 0.67, label: null },
  { address: '0xdc46d78750022e3b9b6c3a9e96c4ce046344eb876192f5c6bca2ca68bca261a9', balance: 66000000, percentage: 0.66, label: null },
  { address: '0x03f9585617d8db99a8e849666a220eba4f881b075c2691212b626240967bfa06', balance: 65000000, percentage: 0.65, label: null },
  { address: '0x47f7352919758301e350aae2e2a4be06fc823bf7d6001bce8266a7c34fae628b', balance: 65000000, percentage: 0.65, label: null },
  { address: '0xd66e27d36ac7bf3641868acd378c3db134e5f62e6731fd61672c36f4bdf370fe', balance: 65000000, percentage: 0.65, label: null },
  { address: '0x751c42cf84847f88b9d02bb23f316380e98a0343ebddd5ab812fe49bd24b26da', balance: 65000000, percentage: 0.65, label: null },
  { address: '0xbf7b5c2c403d628cb678bbd8f11ad7e47c57940358b0545b921f9cc546c3fcde', balance: 65000000, percentage: 0.65, label: null },
  { address: '0x6ae67b2e2eebdae5f9719318d39b025e4cdd22ca1411e5768401b617365ebb26', balance: 65000000, percentage: 0.65, label: null },
  { address: '0xd9b2447516fd7b92c60f7a776318b88d3b5e4da3872106a29ef3395b1df2e3ed', balance: 64554983, percentage: 0.64, label: null },
  { address: '0x90a8516db8bb0c24d3ff99419c9eb3c44f6edb1ba65b56c370b380411a046885', balance: 62500000, percentage: 0.62, label: null },
  { address: '0xc9404ab26cb8d506cb1689d2d42a34ad819eefc46470302b10730912eae8695d', balance: 62500000, percentage: 0.62, label: null },
  { address: '0x9814f97b5d8abf242b86d7f80b44e3e92319022bf992d62faa15907020febb78', balance: 62500000, percentage: 0.62, label: null },
  { address: '0x97229b04b7777fb889d208031e3fa5f6969dce3cea58039c0a4edf32e209ef72', balance: 60000000, percentage: 0.60, label: null },
  { address: '0x46f63a7997a4dd6df8ed4daf9bc5d3fd460d84d6573362e09e4762199a3c0ba4', balance: 60000000, percentage: 0.60, label: null },
  { address: '0x9b85b8071d4a25e6c12269297c01c3895c0d560b2c43a53525937bf54dff0f3d', balance: 60000000, percentage: 0.60, label: null },
  { address: '0x5f2d2a6c5de87ed5bdce8e062fe0a1baf436adbcf5be0262b2c01c3d62951c1c', balance: 60000000, percentage: 0.60, label: null },
  { address: '0xd54baec59a8631a2c0823f2d1472f3cc51acbc712d865bf1ce70489b4c9da88e', balance: 60000000, percentage: 0.60, label: null },
  { address: '0x28ef8ffacfa3d0e5fc62414db82b06c4fcaef073b811a54dc26195ca22647b6f', balance: 60000000, percentage: 0.60, label: null },
  { address: '0x550eea69860c507215d49db6d0d55b95793b30b2bf08c109c5e29eebb6b09c22', balance: 60000000, percentage: 0.60, label: null },
  { address: '0xe3de7fc55634f63c5c51483c3d855cde1c4c101e04a34e329ee5e44c91b151a8', balance: 60000000, percentage: 0.60, label: null },
  { address: '0x8942911b47b4ec3f0818bc5599fd8cedb6ef22d61e9cddc18664fd5c63ce6e5d', balance: 60000000, percentage: 0.60, label: null },
  { address: '0xdc6515edabf33be5ef7914ce53e813bab7e749484348949c1575aa3304df58b4', balance: 60000000, percentage: 0.60, label: null },
  { address: '0xe2583606492acfc4d59a7963c91357ac477b1cb9c0a030914da52f33134f52de', balance: 60000000, percentage: 0.60, label: null },
  { address: '0x58a9a5e49b083466bfad3d87582e55d950fd9da4a1f6b4e5612e23d63290902c', balance: 60000000, percentage: 0.60, label: null },
  { address: '0xf68fd9776f13a54d50810410db638ea7765cf065c412fb72ce1dbf364da15411', balance: 60000000, percentage: 0.60, label: null },
  { address: '0xfcd11d738aa6714357f6e14f15a06d0b16e15ee4ff17eb3886340d6d18cb1ab3', balance: 60000000, percentage: 0.60, label: null },
  { address: '0xb9a2c0da3d07ad45d22631cad845703cf88c9ac4e6083f0f827c0dd28729bcb1', balance: 60000000, percentage: 0.60, label: null },
  { address: '0xcbb4781f2779d3c6423a7b96acd78477d8df0bb089d362ad8c550f99b40910a7', balance: 60000000, percentage: 0.60, label: null },
  { address: '0x35eefb025664834f1debf184164ed92f84c0e243ce88c2cfc3f9812e287a7ce0', balance: 60000000, percentage: 0.60, label: null },
  { address: '0xa3ef8f2b91ec185c55befd96703476522f39c1fc54b430456db63f568b8e9fff', balance: 60000000, percentage: 0.60, label: null },
  { address: '0x5fb92565838413d36e15d33ed455fc0b1667f8a3076a33f364ad240e00520c28', balance: 60000000, percentage: 0.60, label: null },
  { address: '0xa741ac02550b435ff09472f916a5404489334e84f69247cad4750112cdbae864', balance: 60000000, percentage: 0.60, label: null },
  { address: '0xbdc0b7acb0c695a61e6b0fc17c132bf05e3118c2a5cf6e5f34d398820ab0c054', balance: 57692308, percentage: 0.57, label: null },
  { address: '0xcfe2464f29fedaac592cb9e5ac457a3130a26b2f90507486f1fa9050384d6dcb', balance: 56818750, percentage: 0.56, label: null },
  { address: '0x0dc9bbbf0cb1d7a10bc946a36438a38d6b7a83c37ad0cc48abb13ea338c167e1', balance: 53894336, percentage: 0.53, label: null },
  { address: '0x543b579d50a4d0149a8e6e5cd2cef8d6c1222a8d13130da131423a84481c431c', balance: 51668434, percentage: 0.51, label: null },
  { address: '0x024381b462f6cd26c5a1b56141f677b3a02b8469eaa5fff29bee3c3c4a60f2f8', balance: 51651505, percentage: 0.51, label: null },
  { address: '0x4fd91622a0b8a2adc6cd8788e49192091df05fc27d17b4749ec4507d321105d8', balance: 51569765, percentage: 0.51, label: null },
  { address: '0x48f080b920f629666596ab28ea92b2594a574503d88530dd0de610e89c26ebfa', balance: 51289431, percentage: 0.51, label: null },
  { address: '0x26a94971cadc4e1cd6569c8c5a5b8795f3a9ba816849ae552298635dd142ba7c', balance: 50000000, percentage: 0.50, label: null },
  { address: '0xa844c9f975db4056bf08090eebf1641db3afb664490866bdbcbac4fa0a101b4a', balance: 49652752, percentage: 0.49, label: null },
  { address: '0x33357df3576c50fb5507e28c6c62bba58b1124090f15f635e8ddb77c328f63ef', balance: 41658724, percentage: 0.41, label: null },
  { address: '0x7ad8378ff6edcf4ade0a35ae1532ca4203d43952a5adb8f12366f8ca708b7579', balance: 41617688, percentage: 0.41, label: null },
  { address: '0xb16730a2814d583f83fd3f505929cee95e688b38972e3ed7b649b6a4250ff74c', balance: 41203780, percentage: 0.41, label: null },
  { address: '0x1db683e4e644cc4b7bf50a445a2e9a7dc1a879c1aa9c4d2b5e5ab9082ca9b607', balance: 41094974, percentage: 0.41, label: null },
  { address: '0x8e38eb6c402f9e0ca50b16cd59c9fc91d221a987c36e0cf52a215eec0bda202a', balance: 40760309, percentage: 0.40, label: null },
  { address: '0xfe1e01443f83c80a0e5b7ff456f6c8bd07f1c4fab78d56477b7106ccc0215a52', balance: 40742332, percentage: 0.40, label: null },
  { address: '0xf70d398bd945a65a931b5125ac7df8b3d912066209e9924cfc534818e6fa1ef0', balance: 30829362, percentage: 0.30, label: null },
  { address: '0xc8d111e5f95994d26db66813af135e9e182dfca1681e00554269a8fc52ac2c28', balance: 30808844, percentage: 0.30, label: null },
  { address: '0xe06bfe453ebfac12e587bded24a06f4eb2cdfe664e61178f16367638a1facaa9', balance: 30601890, percentage: 0.30, label: null },
  { address: '0x2d19b6c6152cad69642bcf971cc2c1311a6f501490a19b3eb5001c970e17f751', balance: 30380154, percentage: 0.30, label: null },
  { address: '0x4bcd35c97745ffa5b0b75f68c4d35f5726c90e893038fa088d1bc0a3762e0917', balance: 30371166, percentage: 0.30, label: null },
];

// ── Fetch Live Analytics Data from Private Supabase Indexer ──
export async function fetchLiveAnalytics() {
  try {
    const res = await fetch(`${ANALYTICS_API}/rest/v1/ika_analytics?id=eq.1&select=data`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json'
      }
    });

    if (!res.ok) throw new Error('Supabase analytics fetch failed');
    const records = await res.json();
    
    if (records && records.length > 0) {
      return records[0].data;
    } else {
      console.warn('⚠️ No analytics data found in Supabase yet.');
      return null;
    }
  } catch (err) {
    console.error('❌ Supabase Fetch Error:', err.message);
    return null;
  }
}
