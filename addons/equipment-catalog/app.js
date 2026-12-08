(function () {
  'use strict';

  var cfg = Object.assign(
    {
      teamNumber: '0000',
      teamName: 'Your FRC Team Name',
      location: 'City, Country',
      contactEmail: 'sponsors@team0000.org',
      website: '',
      seasonLabel: '2027 Season',
      defaultCurrency: 'USD',
      fxRatesPerUsd: { USD: 1, EUR: 0.92, TRY: 36.5, CAD: 1.38 },
      proposalIntro:
        'Non-consumable capital equipment requested to build and maintain our student-led FIRST Robotics Competition workshop.',
      catalogUrl: './data/sample-catalog.json',
    },
    window.TEAM_CATALOG_CONFIG || {}
  );

  var STORAGE_PREFIX = 'openteamhq-catalog-' + String(cfg.teamNumber).replace(/[^a-zA-Z0-9_-]/g, '');
  var STORAGE_TRIAGE = STORAGE_PREFIX + '-triage-v1';
  var STORAGE_PREFS = STORAGE_PREFIX + '-prefs-v1';

  var CURRENCY_META = {
    USD: { symbol: '$' },
    EUR: { symbol: '\u20AC' },
    TRY: { symbol: '\u20BA' },
    CAD: { symbol: 'C$' },
  };

  var PRIORITY_RANK = { essential: 1, high: 2, medium: 3, dream: 4 };

  var FALLBACK_CATALOG = {
    categories: [
      { id: 'hand-tools', order: 1, name: 'Hand Tools & Fastening' },
      { id: 'measurement', order: 2, name: 'Measurement & Inspection' },
      { id: 'power-tools', order: 3, name: 'Cordless & Handheld Power Tools' },
      { id: 'metal-fab', order: 4, name: 'Machining & Metal Fabrication' },
      { id: 'cnc-3d', order: 5, name: 'CNC, Laser & 3D Printing' },
      { id: 'electronics', order: 7, name: 'Electronics & Controls Lab' },
      { id: 'frc-systems', order: 8, name: 'FRC Drive, Control & Pit Kits' },
      { id: 'safety', order: 10, name: 'Safety & Shop Cleanup' },
    ],
    items: [
      {
        id: 'rivet-gun-heavy',
        name: 'Heavy-Duty Hand & Pneumatic Pop Riveter',
        category: 'hand-tools',
        priority: 'essential',
        unitPriceUsd: 95,
        defaultQty: 2,
        vendor: 'Harbor Freight / McMaster-Carr',
        model: '3/16 in Structural Riveter',
        specs: 'Pulls 1/8, 5/32, and 3/16 in aluminum and steel rivets',
        whyNeeded: 'Fast gusset and box-tube riveting for chassis and superstructures.',
        defaultStatus: 'need',
      },
      {
        id: 'mitutoyo-caliper-6',
        name: '6-inch / 150mm Digital Caliper',
        category: 'measurement',
        priority: 'essential',
        unitPriceUsd: 145,
        defaultQty: 2,
        vendor: 'McMaster-Carr',
        model: 'Mitutoyo 500-196-30 Absolute AOS',
        specs: '0.01mm / 0.0005 in resolution; metric and inch toggle',
        whyNeeded: 'Verifying shaft diameters, bearing fits, and CNC tolerances.',
        defaultStatus: 'need',
      },
      {
        id: 'robot-scale-150lb',
        name: 'Digital Competition Robot Scale (200 lb / 90 kg)',
        category: 'measurement',
        priority: 'essential',
        unitPriceUsd: 75,
        defaultQty: 1,
        vendor: 'AndyMark',
        model: 'Digital Platform Inspection Scale',
        specs: '0.1 lb resolution with remote readout display',
        whyNeeded: 'Required robot weight check before competition inspection.',
        defaultStatus: 'need',
      },
      {
        id: 'cordless-drill-impact',
        name: '20V Brushless Drill/Driver + Impact Combo Kit',
        category: 'power-tools',
        priority: 'essential',
        unitPriceUsd: 229,
        defaultQty: 2,
        vendor: 'Local Hardware',
        model: 'Brushless 1/2 in Drill + 1/4 in Impact + 2 Batteries',
        specs: 'Compact brushless motors with charger',
        whyNeeded: 'Daily tool for robot assembly, bumpers, and pit repairs.',
        defaultStatus: 'need',
      },
      {
        id: 'miter-saw-aluminum',
        name: '10-inch Aluminum Non-Ferrous Miter Saw + Blade',
        category: 'metal-fab',
        priority: 'essential',
        unitPriceUsd: 410,
        defaultQty: 1,
        vendor: 'Harbor Freight / McMaster-Carr',
        model: '10 in Miter Saw + 80T Non-Ferrous Blade',
        specs: 'Square cuts on 1x1 and 2x1 6061 aluminum box tubing',
        whyNeeded: 'Safe, repeatable structural frame cuts.',
        defaultStatus: 'need',
      },
      {
        id: '3d-printer-enclosed',
        name: 'High-Speed Enclosed CoreXY 3D Printer',
        category: 'cnc-3d',
        priority: 'high',
        unitPriceUsd: 799,
        defaultQty: 1,
        vendor: 'Bambu Lab',
        model: 'P1S Hardened Nozzle Edition',
        specs: 'Prints PETG, ABS, TPU rollers, and CF-Nylon brackets',
        whyNeeded: 'Fast prototyping for intake rollers and sensor mounts.',
        defaultStatus: 'need',
      },
      {
        id: 'soldering-station-hakko',
        name: 'Digital Temperature-Controlled Soldering Station',
        category: 'electronics',
        priority: 'essential',
        unitPriceUsd: 125,
        defaultQty: 2,
        vendor: 'Hakko / DigiKey',
        model: 'FX-888DX ESD-Safe Station',
        specs: '70W station for reliable CAN and sensor wiring',
        whyNeeded: 'Prevents intermittent wiring disconnects on the field.',
        defaultStatus: 'need',
      },
      {
        id: 'swerve-starter-kit',
        name: 'Competition Swerve Module Hardware Set (4x Modules)',
        category: 'frc-systems',
        priority: 'high',
        unitPriceUsd: 1150,
        defaultQty: 1,
        vendor: 'WestCoast Products (WCP) / REV Robotics',
        model: 'MK4i / MAXSwerve 4-Module Drivetrain Kit',
        specs: 'Multi-season omnidirectional drivetrain foundation',
        whyNeeded: 'Primary hardware ask for a title or subsystem sponsor.',
        defaultStatus: 'unreviewed',
      },
      {
        id: 'safety-glasses-pack',
        name: 'ANSI Z87.1 Safety Glasses (24-Pack) + Ear Protection',
        category: 'safety',
        priority: 'essential',
        unitPriceUsd: 88,
        defaultQty: 1,
        vendor: 'McMaster-Carr / Uline',
        model: 'Z87.1 Side-Shield Clear Glasses + 6x Muffs',
        specs: 'Required under FIRST shop and pit safety rules',
        whyNeeded: 'Mandatory safety gear for all students and visitors.',
        defaultStatus: 'need',
      },
    ],
  };

  var state = {
    categories: [],
    items: [],
    triage: {},
    prefs: {
      currency: cfg.defaultCurrency || 'USD',
      rates: Object.assign({ USD: 1, EUR: 0.92, TRY: 36.5, CAD: 1.38 }, cfg.fxRatesPerUsd || {}),
      viewMode: 'grid',
      budgetCap: 3000,
    },
    filters: {
      search: '',
      category: 'all',
      status: 'all',
      priority: 'all',
      sort: 'category',
      quick: 'all',
    },
    activeTab: 'catalog',
  };

  function el(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function loadStorage() {
    try {
      var savedTriage = JSON.parse(localStorage.getItem(STORAGE_TRIAGE) || '{}');
      if (savedTriage && typeof savedTriage === 'object') state.triage = savedTriage;
    } catch (e) {}
    try {
      var savedPrefs = JSON.parse(localStorage.getItem(STORAGE_PREFS) || '{}');
      if (savedPrefs && typeof savedPrefs === 'object') {
        state.prefs = Object.assign({}, state.prefs, savedPrefs);
        if (savedPrefs.rates) {
          state.prefs.rates = Object.assign({ USD: 1, EUR: 0.92, TRY: 36.5, CAD: 1.38 }, savedPrefs.rates);
        }
      }
    } catch (e) {}
  }

  function saveStorage() {
    try {
      localStorage.setItem(STORAGE_TRIAGE, JSON.stringify(state.triage));
      localStorage.setItem(STORAGE_PREFS, JSON.stringify(state.prefs));
    } catch (e) {}
  }

  function getItemEntry(item) {
    var rec = state.triage[item.id];
    return {
      status: (rec && rec.status) || item.defaultStatus || 'unreviewed',
      qty: Math.max(1, Number((rec && rec.qty) || item.defaultQty || 1)),
    };
  }

  function setItemEntry(id, patch) {
    var item = state.items.find(function (x) { return x.id === id; });
    var current = item ? getItemEntry(item) : { status: 'unreviewed', qty: 1 };
    state.triage[id] = Object.assign({}, current, patch);
    saveStorage();
    renderAll();
  }

  function convertFromUsd(usdAmount) {
    var rate = Number(state.prefs.rates[state.prefs.currency]) || 1;
    return Number(usdAmount || 0) * rate;
  }

  function formatMoney(usdAmount) {
    var cur = state.prefs.currency;
    var meta = CURRENCY_META[cur] || { symbol: cur + ' ' };
    var converted = convertFromUsd(usdAmount);
    return meta.symbol + Math.round(converted).toLocaleString('en-US');
  }

  function applyTeamLabels() {
    el('brandBadge').textContent = 'FRC ' + cfg.teamNumber;
    el('brandName').textContent = cfg.teamName;
    el('appTitle').textContent = 'FRC ' + cfg.teamNumber + ' Workshop Equipment Catalog';
    el('appSubtitle').textContent = cfg.location + ' | ' + cfg.seasonLabel;
    document.title = 'FRC ' + cfg.teamNumber + ' Workshop Equipment Catalog';

    el('printTeamTag').textContent = 'FRC TEAM ' + cfg.teamNumber + ' | ' + cfg.location.toUpperCase();
    el('printDocTitle').textContent = cfg.teamName + ': Robotics Workshop Equipment Proposal';
    el('printContactValue').textContent = cfg.contactEmail || '';
    el('printIntro').textContent = cfg.proposalIntro;
    el('printFooterNote').textContent =
      cfg.teamName + ' (FRC Team ' + cfg.teamNumber + '), ' + cfg.seasonLabel +
      (cfg.website ? ' | ' + cfg.website : '') +
      '. Unit prices represent estimated Fair Market Value (FMV) references.';
  }

  function categoryMap() {
    var map = {};
    state.categories.forEach(function (c) { map[c.id] = c; });
    return map;
  }

  function populateCategorySelect() {
    var sel = el('categoryFilter');
    sel.innerHTML = '<option value="all">All categories</option>' +
      state.categories
        .slice()
        .sort(function (a, b) { return (a.order || 99) - (b.order || 99); })
        .map(function (c) {
          return '<option value="' + escapeHtml(c.id) + '">' + escapeHtml(c.name) + '</option>';
        })
        .join('');
    sel.value = state.filters.category;
  }

  function getFilteredItems() {
    var q = state.filters.search.trim().toLowerCase();
    var cMap = categoryMap();

    var list = state.items.filter(function (item) {
      var entry = getItemEntry(item);
      if (state.filters.quick === 'need' && entry.status !== 'need') return false;
      if (state.filters.quick === 'essential' && item.priority !== 'essential') return false;
      if (state.filters.category !== 'all' && item.category !== state.filters.category) return false;
      if (state.filters.status !== 'all' && entry.status !== state.filters.status) return false;
      if (state.filters.priority !== 'all' && item.priority !== state.filters.priority) return false;

      if (q) {
        var hay = [item.name, item.vendor, item.model, item.specs, item.whyNeeded, (cMap[item.category] || {}).name]
          .join(' ')
          .toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    list.sort(function (a, b) {
      if (state.filters.sort === 'price-asc') return a.unitPriceUsd - b.unitPriceUsd;
      if (state.filters.sort === 'price-desc') return b.unitPriceUsd - a.unitPriceUsd;
      if (state.filters.sort === 'name') return a.name.localeCompare(b.name);
      if (state.filters.sort === 'priority') {
        return (PRIORITY_RANK[a.priority] || 9) - (PRIORITY_RANK[b.priority] || 9) || a.name.localeCompare(b.name);
      }
      var oa = (cMap[a.category] || {}).order || 99;
      var ob = (cMap[b.category] || {}).order || 99;
      return oa - ob || (PRIORITY_RANK[a.priority] || 9) - (PRIORITY_RANK[b.priority] || 9);
    });

    return list;
  }

  function renderCatalog() {
    var list = getFilteredItems();
    var cMap = categoryMap();
    var grid = el('catalogGrid');
    var tableWrap = el('catalogTableWrap');
    var tableBody = el('catalogTableBody');
    var empty = el('emptyState');

    var isGrid = state.prefs.viewMode !== 'table';
    el('viewGridBtn').classList.toggle('is-active', isGrid);
    el('viewGridBtn').setAttribute('aria-pressed', String(isGrid));
    el('viewTableBtn').classList.toggle('is-active', !isGrid);
    el('viewTableBtn').setAttribute('aria-pressed', String(!isGrid));

    if (!list.length) {
      grid.hidden = true;
      tableWrap.hidden = true;
      empty.hidden = false;
      return;
    }

    empty.hidden = true;
    grid.hidden = !isGrid;
    tableWrap.hidden = isGrid;

    if (isGrid) {
      grid.innerHTML = list.map(function (item) {
        var entry = getItemEntry(item);
        var catName = (cMap[item.category] || { name: item.category }).name;
        var lineUsd = item.unitPriceUsd * entry.qty;
        return (
          '<article class="item-card status-' + escapeHtml(entry.status) + '" data-id="' + escapeHtml(item.id) + '">' +
            '<div class="item-meta">' +
              '<span class="cat-label">' + escapeHtml(catName) + '</span>' +
              '<span class="prio-tag prio-' + escapeHtml(item.priority) + '">' + escapeHtml(item.priority) + '</span>' +
            '</div>' +
            '<h3>' + escapeHtml(item.name) + '</h3>' +
            '<div class="item-vendor">' + escapeHtml(item.vendor) + ' &middot; ' + escapeHtml(item.model) + '</div>' +
            '<p class="item-specs">' + escapeHtml(item.specs) + '</p>' +
            '<p class="item-why">' + escapeHtml(item.whyNeeded) + '</p>' +
            '<div class="item-pricing">' +
              '<div>' +
                '<div class="price-total mono">' + formatMoney(lineUsd) + '</div>' +
                '<div class="price-unit mono">' + formatMoney(item.unitPriceUsd) + ' each</div>' +
              '</div>' +
              '<label class="qty-control">Qty ' +
                '<input type="number" min="1" max="99" inputmode="numeric" class="qty-input" data-id="' + escapeHtml(item.id) + '" value="' + entry.qty + '">' +
              '</label>' +
            '</div>' +
            '<div class="triage-row">' +
              '<button type="button" class="triage-btn ' + (entry.status === 'have' ? 'is-have' : '') + '" data-action="status" data-status="have" data-id="' + escapeHtml(item.id) + '">Have</button>' +
              '<button type="button" class="triage-btn ' + (entry.status === 'need' ? 'is-need' : '') + '" data-action="status" data-status="need" data-id="' + escapeHtml(item.id) + '">Need</button>' +
              '<button type="button" class="triage-btn ' + (entry.status === 'skip' ? 'is-skip' : '') + '" data-action="status" data-status="skip" data-id="' + escapeHtml(item.id) + '">Skip</button>' +
            '</div>' +
          '</article>'
        );
      }).join('');
    } else {
      tableBody.innerHTML = list.map(function (item) {
        var entry = getItemEntry(item);
        var lineUsd = item.unitPriceUsd * entry.qty;
        return (
          '<tr>' +
            '<td><strong>' + escapeHtml(item.name) + '</strong><br><span class="muted">' + escapeHtml(item.specs) + '</span></td>' +
            '<td>' + escapeHtml(item.vendor) + '<br><span class="muted">' + escapeHtml(item.model) + '</span></td>' +
            '<td><span class="prio-tag prio-' + escapeHtml(item.priority) + '">' + escapeHtml(item.priority) + '</span></td>' +
            '<td class="num mono">' + formatMoney(item.unitPriceUsd) + '</td>' +
            '<td class="num"><input type="number" min="1" max="99" inputmode="numeric" class="qty-input" data-id="' + escapeHtml(item.id) + '" value="' + entry.qty + '"></td>' +
            '<td class="num mono"><strong>' + formatMoney(lineUsd) + '</strong></td>' +
            '<td class="no-print">' +
              '<div class="triage-row">' +
                '<button type="button" class="triage-btn ' + (entry.status === 'have' ? 'is-have' : '') + '" data-action="status" data-status="have" data-id="' + escapeHtml(item.id) + '">Have</button>' +
                '<button type="button" class="triage-btn ' + (entry.status === 'need' ? 'is-need' : '') + '" data-action="status" data-status="need" data-id="' + escapeHtml(item.id) + '">Need</button>' +
                '<button type="button" class="triage-btn ' + (entry.status === 'skip' ? 'is-skip' : '') + '" data-action="status" data-status="skip" data-id="' + escapeHtml(item.id) + '">Skip</button>' +
              '</div>' +
            '</td>' +
          '</tr>'
        );
      }).join('');
    }
  }

  function renderProposalAndStats() {
    var cMap = categoryMap();
    var haveCount = 0;
    var needItems = [];
    var totalNeedUsd = 0;

    state.items.forEach(function (item) {
      var entry = getItemEntry(item);
      if (entry.status === 'have') haveCount++;
      if (entry.status === 'need') {
        needItems.push({ item: item, qty: entry.qty, lineUsd: item.unitPriceUsd * entry.qty });
        totalNeedUsd += item.unitPriceUsd * entry.qty;
      }
    });

    needItems.sort(function (a, b) {
      var oa = (cMap[a.item.category] || {}).order || 99;
      var ob = (cMap[b.item.category] || {}).order || 99;
      return oa - ob || a.item.name.localeCompare(b.item.name);
    });

    el('tabCatalogBadge').textContent = String(state.items.length);
    el('tabProposalBadge').textContent = String(needItems.length);
    el('headerNeedTotal').textContent = formatMoney(totalNeedUsd);
    el('kpiTotal').textContent = String(state.items.length);
    el('kpiHave').textContent = String(haveCount);
    el('kpiNeed').textContent = String(needItems.length);
    el('kpiSponsorTotal').textContent = formatMoney(totalNeedUsd);
    el('proposalGrandTotal').textContent = formatMoney(totalNeedUsd);

    el('printDateValue').textContent = new Date().toISOString().slice(0, 10);
    el('printCurrencyValue').textContent = state.prefs.currency;
    el('budgetCurrencyLabel').textContent = state.prefs.currency;
    el('budgetCapInput').value = String(state.prefs.budgetCap);

    var convertedNeed = convertFromUsd(totalNeedUsd);
    var cap = Math.max(0, Number(state.prefs.budgetCap) || 0);
    var isOver = cap > 0 && convertedNeed > cap;
    var pct = cap > 0 ? Math.min(100, Math.round((convertedNeed / cap) * 100)) : 0;

    var fill = el('budgetBarFill');
    fill.style.width = pct + '%';
    fill.classList.toggle('over', isOver);

    var statusEl = el('budgetStatusText');
    statusEl.classList.toggle('over', isOver);
    statusEl.textContent =
      cap > 0
        ? !isOver
          ? pct + '% of budget cap (' + Math.round(cap - convertedNeed).toLocaleString('en-US') + ' ' + state.prefs.currency + ' remaining)'
          : 'Over budget cap by ' + Math.round(convertedNeed - cap).toLocaleString('en-US') + ' ' + state.prefs.currency
        : 'No budget cap set';

    var tbody = el('proposalTableBody');
    var empty = el('proposalEmpty');
    if (!needItems.length) {
      tbody.innerHTML = '';
      empty.hidden = false;
      return;
    }
    empty.hidden = true;
    tbody.innerHTML = needItems.map(function (row) {
      var catName = (cMap[row.item.category] || { name: row.item.category }).name;
      return (
        '<tr>' +
          '<td>' + escapeHtml(catName) + '</td>' +
          '<td><strong>' + escapeHtml(row.item.name) + '</strong><br><span class="muted">' + escapeHtml(row.item.whyNeeded) + '</span></td>' +
          '<td>' + escapeHtml(row.item.vendor) + '<br><span class="muted">' + escapeHtml(row.item.model) + '</span></td>' +
          '<td class="num mono">' + row.qty + '</td>' +
          '<td class="num mono">' + formatMoney(row.item.unitPriceUsd) + '</td>' +
          '<td class="num mono"><strong>' + formatMoney(row.lineUsd) + '</strong></td>' +
        '</tr>'
      );
    }).join('');
  }

  function renderCurrencyButtons() {
    document.querySelectorAll('.cur-btn').forEach(function (btn) {
      var active = btn.dataset.currency === state.prefs.currency;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    el('rateEurInput').value = state.prefs.rates.EUR;
    el('rateTryInput').value = state.prefs.rates.TRY;
    el('rateCadInput').value = state.prefs.rates.CAD;
  }

  function renderAll() {
    applyTeamLabels();
    renderCurrencyButtons();
    renderCatalog();
    renderProposalAndStats();
  }

  function switchTab(tab) {
    state.activeTab = tab;
    var isCat = tab === 'catalog';
    el('catalogView').hidden = !isCat;
    el('proposalView').hidden = isCat;
    el('tabCatalogBtn').classList.toggle('is-active', isCat);
    el('tabCatalogBtn').setAttribute('aria-selected', String(isCat));
    el('tabProposalBtn').classList.toggle('is-active', !isCat);
    el('tabProposalBtn').setAttribute('aria-selected', String(!isCat));
  }

  function csvCell(val) {
    var s = String(val == null ? '' : val);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function exportCsv() {
    var cMap = categoryMap();
    var rows = [['Category', 'Equipment', 'Vendor', 'Model', 'Priority', 'Qty', 'Unit_USD', 'Line_USD', 'Currency', 'Line_Local', 'Purpose']];
    state.items.forEach(function (item) {
      var entry = getItemEntry(item);
      if (entry.status !== 'need') return;
      var lineUsd = item.unitPriceUsd * entry.qty;
      rows.push([
        (cMap[item.category] || { name: item.category }).name,
        item.name,
        item.vendor,
        item.model,
        item.priority,
        entry.qty,
        item.unitPriceUsd,
        lineUsd,
        state.prefs.currency,
        Math.round(convertFromUsd(lineUsd)),
        item.whyNeeded,
      ]);
    });
    var csv = '\uFEFF' + rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n');
    downloadBlob(csv, 'text/csv;charset=utf-8', 'FRC-' + cfg.teamNumber + '-sponsor-equipment-list.csv');
  }

  function exportJson() {
    var payload = {
      teamNumber: cfg.teamNumber,
      exportedAt: new Date().toISOString(),
      prefs: state.prefs,
      triage: state.triage,
      categories: state.categories,
      items: state.items,
    };
    downloadBlob(JSON.stringify(payload, null, 2), 'application/json', 'FRC-' + cfg.teamNumber + '-equipment-catalog-backup.json');
  }

  function downloadBlob(text, mime, filename) {
    var blob = new Blob([text], { type: mime });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function bindEvents() {
    el('tabCatalogBtn').addEventListener('click', function () { switchTab('catalog'); });
    el('tabProposalBtn').addEventListener('click', function () { switchTab('proposal'); });

    document.querySelectorAll('.cur-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.prefs.currency = btn.dataset.currency;
        saveStorage();
        renderAll();
      });
    });

    el('fxToggleBtn').addEventListener('click', function () {
      var panel = el('fxPanel');
      panel.hidden = !panel.hidden;
      el('fxToggleBtn').setAttribute('aria-expanded', String(!panel.hidden));
    });
    el('fxCloseBtn').addEventListener('click', function () {
      el('fxPanel').hidden = true;
      el('fxToggleBtn').setAttribute('aria-expanded', 'false');
    });

    ['EUR', 'TRY', 'CAD'].forEach(function (code) {
      var input = el('rate' + code.charAt(0) + code.slice(1).toLowerCase() + 'Input');
      input.addEventListener('change', function () {
        var v = Number(input.value);
        if (v > 0) {
          state.prefs.rates[code] = v;
          saveStorage();
          renderAll();
        }
      });
    });

    el('fxResetBtn').addEventListener('click', function () {
      state.prefs.rates = Object.assign({ USD: 1, EUR: 0.92, TRY: 36.5, CAD: 1.38 }, cfg.fxRatesPerUsd || {});
      saveStorage();
      renderAll();
    });

    el('searchInput').addEventListener('input', function (e) {
      state.filters.search = e.target.value;
      renderCatalog();
    });
    el('categoryFilter').addEventListener('change', function (e) {
      state.filters.category = e.target.value;
      renderCatalog();
    });
    el('statusFilter').addEventListener('change', function (e) {
      state.filters.status = e.target.value;
      renderCatalog();
    });
    el('priorityFilter').addEventListener('change', function (e) {
      state.filters.priority = e.target.value;
      renderCatalog();
    });
    el('sortSelect').addEventListener('change', function (e) {
      state.filters.sort = e.target.value;
      renderCatalog();
    });

    document.querySelectorAll('.chip-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.filters.quick = btn.dataset.quick;
        document.querySelectorAll('.chip-btn').forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        renderCatalog();
      });
    });

    el('resetFiltersBtn').addEventListener('click', function () {
      state.filters = { search: '', category: 'all', status: 'all', priority: 'all', sort: 'category', quick: 'all' };
      el('searchInput').value = '';
      el('categoryFilter').value = 'all';
      el('statusFilter').value = 'all';
      el('priorityFilter').value = 'all';
      el('sortSelect').value = 'category';
      document.querySelectorAll('.chip-btn').forEach(function (b) {
        var active = b.dataset.quick === 'all';
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderCatalog();
    });

    el('bulkEssentialNeedBtn').addEventListener('click', function () {
      state.items.forEach(function (item) {
        var entry = getItemEntry(item);
        if (item.priority === 'essential' && entry.status === 'unreviewed') {
          state.triage[item.id] = { status: 'need', qty: entry.qty };
        }
      });
      saveStorage();
      renderAll();
    });

    el('viewGridBtn').addEventListener('click', function () {
      state.prefs.viewMode = 'grid';
      saveStorage();
      renderCatalog();
    });
    el('viewTableBtn').addEventListener('click', function () {
      state.prefs.viewMode = 'table';
      saveStorage();
      renderCatalog();
    });

    el('catalogView').addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-action="status"]');
      if (!btn) return;
      var id = btn.dataset.id;
      var targetStatus = btn.dataset.status;
      var item = state.items.find(function (x) { return x.id === id; });
      if (!item) return;
      var current = getItemEntry(item);
      setItemEntry(id, { status: current.status === targetStatus ? 'unreviewed' : targetStatus });
    });

    el('catalogView').addEventListener('change', function (e) {
      if (!e.target.classList.contains('qty-input')) return;
      var val = Math.max(1, Math.min(99, parseInt(e.target.value, 10) || 1));
      setItemEntry(e.target.dataset.id, { qty: val });
    });

    el('budgetCapInput').addEventListener('change', function (e) {
      state.prefs.budgetCap = Math.max(0, Number(e.target.value) || 0);
      saveStorage();
      renderProposalAndStats();
    });

    el('printPdfBtn').addEventListener('click', function () {
      switchTab('proposal');
      window.print();
    });
    el('exportCsvBtn').addEventListener('click', exportCsv);
    el('exportJsonBtn').addEventListener('click', exportJson);

    el('importJsonInput').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var data = JSON.parse(String(reader.result || '{}'));
          if (Array.isArray(data.categories)) state.categories = data.categories;
          if (Array.isArray(data.items)) state.items = data.items;
          if (data.triage && typeof data.triage === 'object') state.triage = data.triage;
          if (data.prefs && typeof data.prefs === 'object') state.prefs = Object.assign({}, state.prefs, data.prefs);
          saveStorage();
          populateCategorySelect();
          renderAll();
        } catch (err) {
          alert('Could not read JSON file: ' + err.message);
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        e.preventDefault();
        switchTab('catalog');
        el('searchInput').focus();
      }
    });
  }

  function initCatalog(data, usedFallback) {
    state.categories = data.categories || [];
    state.items = data.items || [];
    el('offlineNotice').hidden = !usedFallback;
    populateCategorySelect();
    renderAll();
  }

  loadStorage();
  bindEvents();

  fetch(cfg.catalogUrl)
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(function (data) { initCatalog(data, false); })
    .catch(function () { initCatalog(FALLBACK_CATALOG, true); });
})();
