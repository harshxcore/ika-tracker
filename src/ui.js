import {
  truncateAddress,
  formatPrice,
  formatCompact,
  formatPercent,
  suiVisionAddressUrl,
} from './utils.js';

// Loading Skeletons
export function showLoading(containerId, count = 5) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = Array(count)
    .fill('')
    .map(() => '<div class="skeleton-row"><div class="skeleton shimmer"></div></div>')
    .join('');
}

// Price Display
export function renderPrice(data) {
  if (!data) return;

  const priceEl = document.getElementById('price-value');
  const changeEl = document.getElementById('price-change');
  const logoEl = document.getElementById('token-logo');
  const nameEl = document.getElementById('token-name');

  if (priceEl) priceEl.textContent = formatPrice(data.price);
  if (changeEl) {
    changeEl.textContent = formatPercent(data.priceChange24h);
    changeEl.className = `price-change ${data.priceChange24h >= 0 ? 'positive' : 'negative'}`;
  }
  if (logoEl && data.image) {
    logoEl.src = data.image;
    logoEl.alt = data.name;
  }
  if (nameEl) nameEl.textContent = `${data.name}`;
}

// Stats Cards
export function renderStats(data) {
  if (!data) return;

  const updates = {
    'stat-mcap': data.marketCap ? `$${formatCompact(data.marketCap)}` : '--',
    'stat-volume': data.volume24h ? `$${formatCompact(data.volume24h)}` : '--',
    'stat-supply': data.circulatingSupply ? formatCompact(data.circulatingSupply) : '--',
    'stat-high': data.high24h ? formatPrice(data.high24h) : '--',
    'stat-low': data.low24h ? formatPrice(data.low24h) : '--',
    'stat-ath': data.ath ? formatPrice(data.ath) : '--',
  };

  Object.entries(updates).forEach(([id, value]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  });
}

// Holders Table
export function renderHolders(holders, currentPrice = null, totalHolders = null) {
  const tbody = document.getElementById('holders-tbody');
  if (!tbody) return;

  if (!holders || holders.length === 0) {
    tbody.innerHTML = `
      <tr class="empty-row">
        <td colspan="5">
          <div class="empty-state">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4-4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 00-3-3.87"/>
              <path d="M16 3.13a4 4 0 010 7.75"/>
            </svg>
            <p>Loading IKA holders...</p>
            <span class="hint">Fetching holder data from SuiVision</span>
          </div>
        </td>
      </tr>`;
    return;
  }

  const fragment = document.createDocumentFragment();
  for (const holder of holders) {
    const rankVal = Number(holder.rank);
    const pctVal = Number(holder.percentage);
    const balanceVal = Number(holder.balance);
    const addr = typeof holder.address === 'string' ? holder.address : '';
    const label = typeof holder.label === 'string' ? holder.label : '';

    let rankClass = '';
    if (rankVal === 1) rankClass = 'rank-gold';
    else if (rankVal === 2) rankClass = 'rank-silver';
    else if (rankVal === 3) rankClass = 'rank-bronze';

    const tr = document.createElement('tr');
    tr.className = 'holder-row';

    const rankTd = document.createElement('td');
    const rankBadge = document.createElement('span');
    rankBadge.className = (`rank-badge ${rankClass}`).trim();
    rankBadge.textContent = Number.isFinite(rankVal) ? `#${rankVal}` : String(holder.rank ?? '--');
    rankTd.appendChild(rankBadge);
    tr.appendChild(rankTd);

    const addrTd = document.createElement('td');
    const addrCell = document.createElement('div');
    addrCell.className = 'holder-addr-cell';

    const addrLink = document.createElement('a');
    addrLink.className = 'addr-link';
    addrLink.target = '_blank';
    addrLink.rel = 'noopener';
    addrLink.href = suiVisionAddressUrl(addr);
    addrLink.textContent = truncateAddress(addr, 10, 8);

    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.setAttribute('width', '12');
    icon.setAttribute('height', '12');
    icon.setAttribute('viewBox', '0 0 24 24');
    icon.setAttribute('fill', 'none');
    icon.setAttribute('stroke', 'currentColor');
    icon.setAttribute('stroke-width', '2');

    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6');
    const polyline = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    polyline.setAttribute('points', '15 3 21 3 21 9');
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', '10');
    line.setAttribute('y1', '14');
    line.setAttribute('x2', '21');
    line.setAttribute('y2', '3');
    icon.appendChild(path);
    icon.appendChild(polyline);
    icon.appendChild(line);

    addrLink.appendChild(document.createTextNode(' '));
    addrLink.appendChild(icon);
    addrCell.appendChild(addrLink);

    if (label) {
      const labelTag = document.createElement('span');
      labelTag.className = 'holder-label-tag';
      labelTag.textContent = label;
      addrCell.appendChild(labelTag);
    }

    addrTd.appendChild(addrCell);
    tr.appendChild(addrTd);

    const amountTd = document.createElement('td');
    amountTd.className = 'amount-cell';
    amountTd.textContent = `${formatCompact(balanceVal)} IKA`;
    tr.appendChild(amountTd);

    const pctTd = document.createElement('td');
    pctTd.className = 'pct-cell';
    pctTd.textContent = Number.isFinite(pctVal) ? `${pctVal.toFixed(2)}%` : '--';
    tr.appendChild(pctTd);

    const usdTd = document.createElement('td');
    usdTd.className = 'usd-cell';
    usdTd.textContent =
      currentPrice && Number.isFinite(balanceVal)
        ? `$${formatCompact(balanceVal * currentPrice)}`
        : '--';
    tr.appendChild(usdTd);

    fragment.appendChild(tr);
  }

  tbody.replaceChildren(fragment);

  const countEl = document.getElementById('total-holders-count');
  if (countEl) {
    const total = Number(totalHolders);
    if (Number.isFinite(total) && total > 0) {
      countEl.textContent = `Showing ${holders.length.toLocaleString()} of ${total.toLocaleString()} holders`;
    } else {
      countEl.textContent = `Showing ${holders.length.toLocaleString()} holders`;
    }
  }
}

// Token Distribution (bottom cards)
export function renderDistribution() {
  const container = document.getElementById('distribution-grid');
  if (!container) return;

  const items = [
    {
      label: 'Treasury & Staking',
      desc: 'Protocol reserves and staking pools',
      pct: 46.0,
      val: '4.6B',
      color: '#3b82f6',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="width: 20px; height: 20px;"><path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 14v3M12 14v3M16 14v3"/></svg>'
    },
    {
      label: 'Team (Vested)',
      desc: 'Team allocation with vesting schedule',
      pct: 23.0,
      val: '2.3B',
      color: '#ef4444',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="width: 20px; height: 20px;"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>'
    },
    {
      label: 'Foundation',
      desc: 'Foundation reserve allocation',
      pct: 16.0,
      val: '1.6B',
      color: '#8b5cf6',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="width: 20px; height: 20px;"><rect x="2" y="20" width="20" height="2"/><rect x="4" y="10" width="2" height="10"/><rect x="10" y="10" width="2" height="10"/><rect x="16" y="10" width="2" height="10"/><path d="M2 10l10-5 10 5"/></svg>'
    },
    {
      label: 'Ecosystem',
      desc: 'Ecosystem growth fund',
      pct: 8.25,
      val: '825M',
      color: '#10b981',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="width: 20px; height: 20px;"><circle cx="12" cy="12" r="10"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/><path d="M2 12h20"/></svg>'
    },
    {
      label: 'Community',
      desc: 'Community rewards & airdrops',
      pct: 6.75,
      val: '675M',
      color: '#f59e0b',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="width: 20px; height: 20px;"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4-4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>'
    }
  ];

  container.innerHTML = items
    .map(
      (item) => `
    <div class="dist-card">
      <div class="dist-header">
        <div class="dist-icon-wrapper" style="color: ${item.color}; background: ${item.color}15;">
          ${item.icon}
        </div>
        <div class="dist-info">
          <span class="dist-label">${item.label}</span>
          <span class="dist-desc">${item.desc}</span>
        </div>
      </div>
      <div class="dist-data">
        <div class="dist-stats">
          <span class="dist-pct" style="color: ${item.color}">${item.pct}%</span>
          <span class="dist-val">${item.val} IKA</span>
        </div>
        <div class="dist-bar-wrapper">
          <div class="dist-bar-fill" style="width: ${item.pct}%; background: ${item.color}; box-shadow: 0 0 10px ${item.color}50;"></div>
        </div>
      </div>
    </div>`
    )
    .join('');
}

// Refresh Indicator
export function showRefreshIndicator() {
  const indicator = document.getElementById('refresh-indicator');
  if (indicator) {
    indicator.classList.add('active');
    setTimeout(() => indicator.classList.remove('active'), 1500);
  }
}

// Last Updated
export function updateLastRefreshed() {
  const el = document.getElementById('last-updated');
  if (el) {
    const now = new Date();
    el.textContent = `Last updated: ${now.toLocaleTimeString()}`;
  }
}

// Connection Status
export function setConnectionStatus(isConnected) {
  const dot = document.getElementById('connection-dot');
  const text = document.getElementById('connection-text');
  if (dot) dot.className = `conn-dot ${isConnected ? 'connected' : 'disconnected'}`;
  if (text) text.textContent = isConnected ? 'Live' : 'Offline';
}

// Live Analytics Render
export function renderAnalytics(data) {
  if (!data) return;

  const n = (v) => {
    const value = Number(v);
    return Number.isFinite(value) ? value : 0;
  };

  const lockDistPrimary = Array.isArray(data.lock_distribution) ? data.lock_distribution : [];
  const lockDistFallback = Array.isArray(data.lockDist) ? data.lockDist : [];
  const lockDist = lockDistPrimary.length > 0 ? lockDistPrimary : lockDistFallback;
  const lockDistSum = lockDist.reduce((acc, curr) => acc + n(curr.total_ika || curr.amount), 0);
  const totalIkaStaked = lockDistSum > 0 ? lockDistSum : n(data.overview?.locked_ika);

  const fmt = (num) => new Intl.NumberFormat('en-US').format(n(num));
  const formatMillions = (num) => {
    const value = n(num);
    if (value >= 1_000_000_000) return (value / 1_000_000_000).toFixed(3) + 'B';
    if (value >= 1_000_000) return (value / 1_000_000).toFixed(2) + 'M';
    if (value >= 1_000) return (value / 1_000).toFixed(2) + 'K';
    return value.toString();
  };

  const aCardValues = document.querySelectorAll('.a-card .a-card-value');
  if (aCardValues.length >= 1) {
    aCardValues[0].textContent = formatMillions(totalIkaStaked) + ' IKA';
  }

  if (data.riddlePools) {
    const rbVals = document.querySelectorAll('.rbox .rb-val');
    if (rbVals.length >= 3) {
      rbVals[0].textContent = formatMillions(data.riddlePools.pool1);
      rbVals[1].textContent = formatMillions(data.riddlePools.pool2);
      rbVals[2].textContent = formatMillions(data.riddlePools.pool3);
    }
  }

  if (data.nftStats) {
    const csbVals = document.querySelectorAll('.comm-card .csb-val');
    if (csbVals.length >= 4) {
      csbVals[0].textContent = fmt(data.nftStats.total_reveals);
      csbVals[1].textContent = fmt(data.nftStats.unique_wallets);
      csbVals[2].textContent = formatMillions(data.nftStats.total_drizzlets);
      csbVals[3].textContent = fmt(data.nftStats.avg_per_reveal);
    }
  }

  if (data.codes) {
    const cbVals = document.querySelectorAll('.codes-split .cb-val');
    if (cbVals.length >= 2) {
      cbVals[0].textContent = fmt(data.codes.wallets_with_code);
      cbVals[1].textContent = fmt(data.codes.unique_codes);
    }
  }

  if (data.overview) {
    const locked = n(data.overview.locked_ika);
    const unlocked = n(data.overview.unlocked_ika);
    const nftReveals = n(data.overview.nft_reveals);
    const riddle = n(data.overview.riddle_pools) + n(data.overview.riddle_sub);
    const ddSvgContainer = document.getElementById('drizzlet-donut-container');
    if (ddSvgContainer) {
      const ddStats = [
        { label: 'Locked IKA', val: locked, color: '#f43f5e' },
        { label: 'Unlocked IKA', val: unlocked, color: '#fca5a5' },
        { label: 'NFT Reveals', val: nftReveals, color: '#f59e0b' },
        { label: 'Riddle', val: riddle, color: '#10b981' },
      ];

      const grandTotal = ddStats.reduce((acc, curr) => acc + curr.val, 0);
      if (grandTotal > 0) {
        let svgHtml = '<svg class="svg-donut" viewBox="0 0 100 100">';
        let currentOffset = 0;

        ddStats.forEach((slice) => {
          if (slice.val === 0) return;
          const pct = (slice.val / grandTotal) * 100;
          svgHtml += `<circle r="30" cx="50" cy="50" fill="transparent"
            stroke="${slice.color}"
            stroke-dasharray="${pct} 100"
            stroke-dashoffset="${-currentOffset}"
            pathLength="100"
            data-label="${slice.label}"
            data-val="${slice.val}"
            data-pct="${pct.toFixed(3)}"></circle>`;
          currentOffset += pct;
        });
        svgHtml += '</svg>';
        ddSvgContainer.innerHTML = svgHtml;

        const legends = document.querySelectorAll('.donut-legend .legend-item strong');
        if (legends.length >= 4) {
          const getPct = (val) => ((val / grandTotal) * 100);
          legends[0].textContent = getPct(locked).toFixed(1) + '%';
          legends[1].textContent = getPct(unlocked).toFixed(1) + '%';
          legends[2].textContent = getPct(nftReveals).toFixed(1) + '%';
          legends[3].textContent = getPct(riddle).toFixed(3) + '%';
        }

        bindDonutEvents(ddSvgContainer);
      }
    }
  }
}

// Shared Tooltip Binding Logic
function bindDonutEvents(container) {
  const tooltip = document.getElementById('global-tooltip');
  const ttLabel = document.getElementById('gt-label');
  const ttVal = document.getElementById('gt-val');
  const ttSub = document.getElementById('gt-sub');

  const circles = container.querySelectorAll('circle');
  circles.forEach((circle) => {
    circle.addEventListener('mouseenter', (e) => {
      if (!tooltip || !ttLabel || !ttVal || !ttSub) return;
      const target = e.target;
      ttLabel.textContent = target.getAttribute('data-label') || 'Slice';
      const num = Number(target.getAttribute('data-val'));
      let fmtNum = Number.isFinite(num) ? num : 0;
      if (fmtNum >= 1_000_000_000) fmtNum = (fmtNum / 1_000_000_000).toFixed(3) + 'B';
      else if (fmtNum >= 1_000_000) fmtNum = (fmtNum / 1_000_000).toFixed(2) + 'M';
      else if (fmtNum >= 1_000) fmtNum = (fmtNum / 1_000).toFixed(2) + 'K';

      ttVal.textContent = String(fmtNum);
      ttSub.textContent = (target.getAttribute('data-pct') || '0') + '% of total';
      tooltip.classList.add('active');
      ttLabel.style.color = target.getAttribute('stroke') || '#fff';
    });

    circle.addEventListener('mousemove', (e) => {
      if (!tooltip) return;
      tooltip.style.left = e.clientX + 15 + 'px';
      tooltip.style.top = e.clientY + 15 + 'px';
    });

    circle.addEventListener('mouseleave', () => {
      if (tooltip) tooltip.classList.remove('active');
    });
  });
}
