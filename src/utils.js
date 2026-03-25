// ── IKA Token Constants ──
export const IKA_COIN_TYPE =
  '0x7262fb2f7a3a14c888c438a3cd9b912469a58cf60f367352c46584262e8299aa::ika::IKA';

export const SUI_RPC = 'https://fullnode.mainnet.sui.io:443';

// ── Address Helpers ──
export function truncateAddress(addr, start = 6, end = 4) {
  if (!addr) return '';
  if (addr.length <= start + end + 3) return addr;
  return `${addr.slice(0, start)}...${addr.slice(-end)}`;
}

// ── Number Formatting ──
export function formatCompact(num) {
  if (num == null || isNaN(num)) return '—';
  if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
  if (num >= 1e3) return `${(num / 1e3).toFixed(2)}K`;
  return num.toFixed(2);
}

export function formatPrice(num) {
  if (num == null || isNaN(num)) return '—';
  if (num < 0.01) return `$${num.toFixed(6)}`;
  if (num < 1) return `$${num.toFixed(4)}`;
  return `$${num.toFixed(2)}`;
}

export function formatPercent(num) {
  if (num == null || isNaN(num)) return '—';
  const sign = num >= 0 ? '+' : '';
  return `${sign}${num.toFixed(2)}%`;
}

// ── Time Formatting ──
export function timeAgo(timestamp) {
  const now = Date.now();
  const diff = now - timestamp;
  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

// ── SuiVision URL Builders ──
export function suiVisionTxUrl(digest) {
  return `https://suivision.xyz/txblock/${digest}`;
}

export function suiVisionAddressUrl(address) {
  return `https://suivision.xyz/account/${address}`;
}

export function suiVisionCoinUrl() {
  return `https://suivision.xyz/coin/${IKA_COIN_TYPE}`;
}

// ── SUI Amount Formatting ──
export function formatSuiAmount(amount, decimals = 9) {
  if (!amount) return '0';
  const value = Number(amount) / Math.pow(10, decimals);
  return formatCompact(value);
}
