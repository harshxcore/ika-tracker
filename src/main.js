import {
  fetchLiveAnalytics,
  fetchSeason1WalletStats,
  fetchSingleAddressBalance,
  fetchTokenHolders,
  fetchTokenMarketData
} from './api.js';
import {
  renderAnalytics,
  renderDistribution,
  renderHolders,
  renderPrice,
  renderStats,
  setConnectionStatus,
  showLoading,
  showRefreshIndicator,
  updateLastRefreshed
} from './ui.js';
import { formatCompact, suiVisionAddressUrl, suiVisionCoinUrl } from './utils.js';

let marketData = null;
let currentHolders = [];
let currentPage = 1;

const PAGE_SIZE = 20;
const DEFAULT_TOTAL_HOLDERS = 27170;
const TOTAL_IKA_SUPPLY_ASSUMED = 3_000_000_000;

let totalHolders = DEFAULT_TOTAL_HOLDERS;
let firstMarketLoad = true;
let searchQuery = '';
let holdersSource = 'live';

const MARKET_REFRESH_INTERVAL_MS = 30_000;
const HOLDERS_REFRESH_INTERVAL_MS = 120_000;
const ANALYTICS_REFRESH_INTERVAL_MS = 300_000;

const ACTIVE_TAB_STORAGE_KEY = 'ika.activeTab';
const DEFAULT_ACTIVE_TAB = 'tracker';
const VALID_TABS = new Set(['tracker', 'analytics']);

const APP_MIN_LOADING_MS = 0;
const APP_LOADING_EXIT_MS = 240;
const pageStartTime = performance.now();

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function resolveInitialTab() {
  const hashTab = window.location.hash.replace('#', '').trim();
  if (VALID_TABS.has(hashTab)) return hashTab;

  try {
    const savedTab = window.localStorage.getItem(ACTIVE_TAB_STORAGE_KEY);
    if (VALID_TABS.has(savedTab)) return savedTab;
  } catch (error) {
    console.warn('Unable to read saved tab:', error);
  }

  return DEFAULT_ACTIVE_TAB;
}

function applyActiveTab(nextTab, tabButtons, panes) {
  const safeTab = VALID_TABS.has(nextTab) ? nextTab : DEFAULT_ACTIVE_TAB;

  tabButtons.forEach((tabButton) => {
    const isActive = tabButton.getAttribute('data-tab') === safeTab;
    tabButton.classList.toggle('active', isActive);
  });

  panes.forEach((pane) => {
    const isActive = pane.id === `tab-${safeTab}`;
    pane.classList.toggle('hidden', !isActive);
    pane.classList.toggle('active', isActive);
  });

  try {
    window.localStorage.setItem(ACTIVE_TAB_STORAGE_KEY, safeTab);
  } catch (error) {
    console.warn('Unable to save tab state:', error);
  }

  const desiredHash = `#${safeTab}`;
  if (window.location.hash !== desiredHash) {
    const nextUrl = `${window.location.pathname}${window.location.search}${desiredHash}`;
    window.history.replaceState(null, '', nextUrl);
  }

  return safeTab;
}

function clearBootStateOnNextFrame() {
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      document.documentElement.removeAttribute('data-page-boot');
    });
  });
}

async function finishAppLoadingAnimation() {
  const htmlEl = document.documentElement;
  if (!htmlEl.hasAttribute('data-app-loading')) return;

  const elapsed = performance.now() - pageStartTime;
  const waitMs = Math.max(0, APP_MIN_LOADING_MS - elapsed);
  if (waitMs > 0) {
    await sleep(waitMs);
  }

  htmlEl.setAttribute('data-app-loading-exit', '1');
  await sleep(APP_LOADING_EXIT_MS);
  htmlEl.removeAttribute('data-app-loading-exit');
  htmlEl.removeAttribute('data-app-loading');
}

function getFilteredHolders() {
  if (!searchQuery) return currentHolders;
  return currentHolders.filter((holder) => {
    const addr = String(holder.address || '').toLowerCase();
    const label = String(holder.label || '').toLowerCase();
    return addr.includes(searchQuery) || label.includes(searchQuery);
  });
}

function getTotalPages() {
  return Math.max(1, Math.ceil(totalHolders / PAGE_SIZE));
}

function updateTotalHolders(nextTotal) {
  const numeric = Number(nextTotal);
  if (Number.isFinite(numeric) && numeric > 0) {
    totalHolders = Math.floor(numeric);
  }
}

function renderHoldersSourceBadge() {
  const badge = document.getElementById('holders-source-badge');
  if (!badge) return;

  if (holdersSource === 'live') {
    badge.textContent = '🔴 Live data';
    badge.classList.remove('warning');
    return;
  }

  badge.textContent = 'Snapshot (60 only)';
  badge.classList.add('warning');
}

async function loadHoldersPage(pageNumber) {
  const maxPages = getTotalPages();
  if (pageNumber < 1 || pageNumber > maxPages) return;

  showLoading('holders-tbody', PAGE_SIZE);

  const offset = (pageNumber - 1) * PAGE_SIZE;
  const payload = await fetchTokenHolders(PAGE_SIZE, offset);

  updateTotalHolders(payload?.total);
  holdersSource = payload?.source === 'live' ? 'live' : 'snapshot';
  renderHoldersSourceBadge();

  currentHolders = payload?.holders ?? [];
  currentPage = pageNumber;

  const updatedPages = getTotalPages();
  if (currentPage > updatedPages) {
    currentPage = updatedPages;
    await loadHoldersPage(currentPage);
    return;
  }

  renderHolders(getFilteredHolders(), marketData?.price ?? null, totalHolders);
  renderPagination();
}

function renderPagination() {
  const paginationWrapper = document.getElementById('pagination-wrapper');
  if (!paginationWrapper) return;

  if (searchQuery && !/^0x[a-f0-9]{64}$/.test(searchQuery)) {
    paginationWrapper.style.display = 'none';
    return;
  }

  if (totalHolders <= PAGE_SIZE) {
    paginationWrapper.style.display = 'none';
    return;
  }

  paginationWrapper.style.display = 'flex';

  const totalPages = getTotalPages();
  const showingStart = (currentPage - 1) * PAGE_SIZE + 1;
  const showingEnd = Math.min(currentPage * PAGE_SIZE, totalHolders);

  const showingStartEl = document.getElementById('pag-showing-start');
  const showingEndEl = document.getElementById('pag-showing-end');
  const totalEl = document.getElementById('pag-total');
  const numbersEl = document.getElementById('pag-numbers');
  const prevBtn = document.getElementById('pag-prev');
  const nextBtn = document.getElementById('pag-next');
  const gotoInput = document.getElementById('pag-goto-input');

  if (showingStartEl) showingStartEl.textContent = String(showingStart);
  if (showingEndEl) showingEndEl.textContent = showingEnd.toLocaleString();
  if (totalEl) totalEl.textContent = totalHolders.toLocaleString();
  if (!numbersEl || !prevBtn || !nextBtn || !gotoInput) return;

  numbersEl.innerHTML = '';

  let pageItems = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i += 1) {
      pageItems.push(i);
    }
  } else if (currentPage <= 4) {
    pageItems = [1, 2, 3, 4, 5, '...', totalPages];
  } else if (currentPage >= totalPages - 3) {
    pageItems = [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  } else {
    pageItems = [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
  }

  pageItems.forEach((item) => {
    if (item === '...') {
      const ellipsis = document.createElement('span');
      ellipsis.className = 'pag-ellipsis';
      ellipsis.textContent = '...';
      numbersEl.appendChild(ellipsis);
      return;
    }

    const page = Number(item);
    const button = document.createElement('button');
    button.className = `pag-btn ${page === currentPage ? 'active' : ''}`;
    button.textContent = String(page);
    button.addEventListener('click', () => {
      if (page !== currentPage) {
        loadHoldersPage(page);
      }
    });
    numbersEl.appendChild(button);
  });

  prevBtn.disabled = currentPage === 1;
  nextBtn.disabled = currentPage === totalPages;
  gotoInput.value = String(currentPage);
}

function setupHoldersSearch() {
  const searchInput = document.getElementById('holder-search');
  const clearButton = document.getElementById('holder-search-clear');
  if (!searchInput) return;

  let searchDebounceId;

  const updateClearButton = () => {
    if (!clearButton) return;
    const hasValue = searchInput.value.trim().length > 0;
    clearButton.classList.toggle('visible', hasValue);
  };

  const rerenderHolders = (forceFullList = false) => {
    const holders = forceFullList ? currentHolders : getFilteredHolders();
    renderHolders(holders, marketData?.price ?? null, totalHolders);
    renderPagination();
  };

  clearButton?.addEventListener('click', () => {
    clearTimeout(searchDebounceId);
    searchInput.value = '';
    searchQuery = '';
    updateClearButton();
    rerenderHolders(true);
    searchInput.focus();
  });

  searchInput.addEventListener('input', async (event) => {
    clearTimeout(searchDebounceId);

    const query = event.target.value.toLowerCase().trim();
    searchQuery = query;
    updateClearButton();

    const localMatches = getFilteredHolders();
    if (localMatches.length > 0 || !searchQuery) {
      renderHolders(localMatches, marketData?.price ?? null, totalHolders);
      renderPagination();
      return;
    }

    if (/^0x[a-f0-9]{64}$/.test(query)) {
      showLoading('holders-tbody', 1);
      const requestedAddress = query;

      searchDebounceId = setTimeout(async () => {
        const walletBalance = await fetchSingleAddressBalance(requestedAddress);
        const latestQuery = searchInput.value.toLowerCase().trim();
        if (latestQuery !== requestedAddress) return;

        if (walletBalance !== null && walletBalance >= 0) {
          const searchedWalletRow = {
            rank: '—',
            address: requestedAddress,
            balance: walletBalance,
            percentage: (walletBalance / TOTAL_IKA_SUPPLY_ASSUMED) * 100,
            label: 'Searched Wallet',
            image: null,
            website: null
          };

          renderHolders([searchedWalletRow], marketData?.price ?? null, 1);
          const paginationWrapper = document.getElementById('pagination-wrapper');
          if (paginationWrapper) {
            paginationWrapper.style.display = 'none';
          }
          return;
        }

        rerenderHolders(true);
      }, 400);
      return;
    }

    rerenderHolders(true);
  });

  updateClearButton();
}

function setupPaginationControls() {
  const prevBtn = document.getElementById('pag-prev');
  const nextBtn = document.getElementById('pag-next');
  const gotoInput = document.getElementById('pag-goto-input');

  prevBtn?.addEventListener('click', () => loadHoldersPage(currentPage - 1));
  nextBtn?.addEventListener('click', () => loadHoldersPage(currentPage + 1));
  gotoInput?.addEventListener('change', (event) => {
    const page = parseInt(event.target.value, 10);
    if (!Number.isNaN(page)) {
      loadHoldersPage(page);
    }
  });
}

async function refreshAnalytics() {
  try {
    const liveAnalytics = await fetchLiveAnalytics();
    if (liveAnalytics) {
      renderAnalytics(liveAnalytics);
    }
  } catch (error) {
    console.error('Analytics refresh failed:', error);
  }
}

async function refreshHoldersData() {
  try {
    const offset = (currentPage - 1) * PAGE_SIZE;
    const payload = await fetchTokenHolders(PAGE_SIZE, offset);

    updateTotalHolders(payload?.total);
    holdersSource = payload?.source === 'live' ? 'live' : 'snapshot';
    renderHoldersSourceBadge();

    const updatedPages = getTotalPages();
    if (currentPage > updatedPages) {
      await loadHoldersPage(updatedPages);
      return;
    }

    const refreshedHolders = payload?.holders ?? [];
    if (refreshedHolders.length > 0) {
      currentHolders = refreshedHolders;
      renderHolders(getFilteredHolders(), marketData?.price ?? null, totalHolders);
      renderPagination();
    }
  } catch (error) {
    console.error('Holder refresh failed:', error);
  }
}

async function refreshMarketData() {
  try {
    marketData = await fetchTokenMarketData();

    if (marketData) {
      renderPrice(marketData);
      renderStats(marketData);
      const visibleRows = getFilteredHolders();
      if (visibleRows.length > 0) {
        renderHolders(visibleRows, marketData.price, totalHolders);
      }
      setConnectionStatus(true);
    } else {
      const visibleRows = getFilteredHolders();
      if (visibleRows.length > 0) {
        renderHolders(visibleRows, null, totalHolders);
      }
      setConnectionStatus(false);
    }

    if (!firstMarketLoad) {
      showRefreshIndicator();
    }
    updateLastRefreshed();
  } catch (error) {
    console.error('Market data refresh failed:', error);
    setConnectionStatus(false);
  }
}

function setupSeasonWalletSearch() {
  const statusEl = document.getElementById('season-wallet-status');
  const inputEl = document.getElementById('season-wallet-input');
  const searchBtn = document.getElementById('season-wallet-search-btn');
  const clearBtn = document.getElementById('season-wallet-clear-btn');
  const resultEl = document.getElementById('season-wallet-result');
  const addressEl = document.getElementById('season-wallet-address');
  const stakedEl = document.getElementById('season-wallet-staked');
  const drizzletsEl = document.getElementById('season-wallet-drizzlets');

  if (!statusEl || !inputEl || !searchBtn || !clearBtn || !resultEl || !addressEl || !stakedEl || !drizzletsEl) {
    return;
  }

  const setStatus = (text, state = 'neutral') => {
    statusEl.textContent = text;
    statusEl.classList.remove('status-loading', 'status-error', 'status-ok');
    if (state === 'loading') statusEl.classList.add('status-loading');
    if (state === 'error') statusEl.classList.add('status-error');
    if (state === 'ok') statusEl.classList.add('status-ok');
  };

  const setBusy = (busy) => {
    searchBtn.disabled = busy;
    clearBtn.disabled = busy;
    inputEl.disabled = busy;
    searchBtn.textContent = busy ? 'Searching...' : 'Search';
  };

  const resetResult = () => {
    resultEl.classList.add('hidden');
    addressEl.textContent = '--';
    addressEl.href = 'https://suivision.xyz';
    stakedEl.textContent = '--';
    drizzletsEl.textContent = '--';
  };

  const runSearch = async () => {
    const rawAddress = inputEl.value.trim();
    if (!rawAddress) {
      setStatus('Enter a Sui wallet address', 'error');
      resetResult();
      return;
    }

    setBusy(true);
    setStatus('Fetching Season 1 wallet stats...', 'loading');

    try {
      const walletStats = await fetchSeason1WalletStats(rawAddress);

      addressEl.href = suiVisionAddressUrl(walletStats.address);
      addressEl.textContent = walletStats.address;

      if (!walletStats.found) {
        stakedEl.textContent = '0 IKA';
        drizzletsEl.textContent = '0';
        resultEl.classList.remove('hidden');
        setStatus('No Season 1 record found for this wallet', 'error');
        return;
      }

      stakedEl.textContent = `${formatCompact(walletStats.ikaStaked)} IKA`;
      drizzletsEl.textContent = formatCompact(walletStats.drizzletsEarned);
      resultEl.classList.remove('hidden');

      const lockSuffix = walletStats.lockEntries === 1 ? 'lock entry' : 'lock entries';
      setStatus(`Loaded data from ${walletStats.lockEntries} ${lockSuffix}`, 'ok');
    } catch (error) {
      const message = String(error?.message || '').toLowerCase();
      if (message.includes('invalid') && message.includes('address')) {
        setStatus('Invalid Sui address format', 'error');
      } else {
        setStatus('Unable to fetch wallet stats right now', 'error');
      }
      resetResult();
    } finally {
      setBusy(false);
    }
  };

  searchBtn.addEventListener('click', runSearch);
  clearBtn.addEventListener('click', () => {
    inputEl.value = '';
    setStatus('Enter a Sui wallet address');
    resetResult();
    inputEl.focus();
  });
  inputEl.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      runSearch();
    }
  });

  setStatus('Enter a Sui wallet address');
  resetResult();
}

async function setupTabs() {
  const tabButtons = document.querySelectorAll('.nav-tab');
  const panes = document.querySelectorAll('.tab-pane');
  if (!tabButtons.length || !panes.length) return;

  tabButtons.forEach((tabButton) => {
    tabButton.addEventListener('click', () => {
      const tabId = tabButton.getAttribute('data-tab');
      const active = applyActiveTab(tabId, tabButtons, panes);
      if (active === 'analytics') {
        refreshAnalytics();
      }
    });
  });

  const active = applyActiveTab(resolveInitialTab(), tabButtons, panes);
  if (active === 'analytics') {
    await refreshAnalytics();
  }
}

function setupAnalyticsRefreshButton() {
  const refreshBtn = document.querySelector('.refresh-data-btn');
  if (!refreshBtn) return;

  refreshBtn.addEventListener('click', () => {
    refreshBtn.style.opacity = '0.5';
    refreshAnalytics().then(() => {
      refreshBtn.style.opacity = '1';
      showRefreshIndicator();
    });
  });
}

async function init() {
  console.log('🔮 IKA Tracker initializing...');
  clearBootStateOnNextFrame();

  const suiVisionLink = document.getElementById('suivision-link');
  if (suiVisionLink) {
    suiVisionLink.href = suiVisionCoinUrl();
  }

  showLoading('holders-tbody', PAGE_SIZE);
  renderDistribution();

  setupHoldersSearch();
  setupPaginationControls();
  setupSeasonWalletSearch();
  setupAnalyticsRefreshButton();

  const holdersPromise = loadHoldersPage(1);
  const marketPromise = refreshMarketData();
  const tabsPromise = setupTabs();

  await Promise.allSettled([holdersPromise, marketPromise, tabsPromise]);

  document.documentElement.removeAttribute('data-tab-boot');

  await finishAppLoadingAnimation();
  firstMarketLoad = false;

  setInterval(refreshMarketData, MARKET_REFRESH_INTERVAL_MS);
  setInterval(refreshHoldersData, HOLDERS_REFRESH_INTERVAL_MS);
  setInterval(refreshAnalytics, ANALYTICS_REFRESH_INTERVAL_MS);
  setInterval(updateLastRefreshed, 1000);

  console.log('✅ IKA Tracker ready');
}

document.addEventListener('DOMContentLoaded', init);
