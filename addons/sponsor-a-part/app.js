(function () {
  'use strict';

  var FALLBACK_DATA = {
    team: {
      number: '0000',
      name: 'Your FRC Team Name',
      location: 'City, State / Country',
      season: '2027 Season',
      currencySymbol: '$',
      currencyCode: 'USD',
      headline: 'Help our students build the next robot, one part at a time.',
      story:
        'Each season, our high-school students design, machine, wire, and program a competition robot in six weeks. Pick a component below to sponsor directly, or choose a season tier to support the whole workshop.',
      contactEmail: 'sponsors@team0000.org',
      donationPortalUrl: '',
      fiscalNote:
        'All donations and in-kind hardware pledges are coordinated through our school or booster organization and confirmed by our lead mentor.',
    },
    tiers: [
      { name: 'Pit Crew Supporter', amount: 100, summary: 'Covers fasteners, bumpers, or batteries. Listed on our season website.' },
      { name: 'Mechanism Partner', amount: 500, summary: 'Covers motors or sensors. Logo on team pit banner and shirts.' },
      { name: 'Subsystem Sponsor', amount: 1500, summary: 'Covers vision or swerve hardware. Medium logo on robot and banner.' },
      { name: 'Season Title Partner', amount: 5000, summary: 'Covers regional registration or major shop tools. Prominent robot logo.' },
    ],
    parts: [
      { id: 'battery-12v', name: '12V 18Ah Competition Robot Battery', subsystem: 'Controls & Power', unitCost: 65, totalQty: 6, fundedQty: 2, vendor: 'AndyMark / Interstate', impact: 'Powers the robot through back-to-back matches.' },
      { id: 'swerve-module', name: 'Single Swerve Drive Module', subsystem: 'Drivetrain', unitCost: 320, totalQty: 4, fundedQty: 1, vendor: 'WestCoast Products / REV', impact: 'Gives the robot omnidirectional movement on the field.' },
      { id: 'vision-camera', name: 'AprilTag Vision Tracking Camera', subsystem: 'Vision & Sensors', unitCost: 400, totalQty: 2, fundedQty: 0, vendor: 'Limelight / PhotonVision', impact: 'Supports autonomous field tracking and scoring alignment.' },
      { id: 'aluminum-stock', name: '6061 Aluminum Tubing & Plate Stock Pack', subsystem: 'Intake & Mechanisms', unitCost: 350, totalQty: 3, fundedQty: 1, vendor: 'Local Metal Supplier', impact: 'Raw structural aluminum machined by students into the chassis.' },
    ],
  };

  var appData = null;
  var activeSubsystem = 'All';
  var activePledge = null;

  function el(id) {
    return document.getElementById(id);
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function money(val) {
    var sym = (appData && appData.team && appData.team.currencySymbol) || '$';
    return sym + Math.round(Number(val) || 0).toLocaleString('en-US');
  }

  function cleanHeadline(text) {
    return String(text || '').replace(/\s*\u2014\s*/g, ', ');
  }

  function renderHeaderAndProgress() {
    var t = appData.team;
    document.title = 'Sponsor a Part | FRC Team ' + t.number + ' (' + t.name + ')';

    el('teamBadge').textContent = 'FRC ' + t.number;
    el('teamNameHeader').textContent = t.name;
    el('teamMetaHeader').textContent = t.location + ' | ' + t.season;
    el('heroEyebrow').textContent = 'FRC TEAM ' + t.number + ' | ' + t.season.toUpperCase();
    el('heroHeadline').textContent = cleanHeadline(t.headline);
    el('heroStory').textContent = t.story;
    el('fiscalNote').textContent = t.fiscalNote;
    el('contactEmailInline').textContent = t.contactEmail;

    if (t.donationPortalUrl) {
      el('portalCtaBtn').href = t.donationPortalUrl;
      el('portalCtaBtn').hidden = false;
    }

    var goalTotal = 0;
    var fundedTotal = 0;
    var qtyFunded = 0;
    var qtyRemaining = 0;

    appData.parts.forEach(function (p) {
      var funded = Math.min(p.totalQty, Math.max(0, p.fundedQty));
      goalTotal += p.unitCost * p.totalQty;
      fundedTotal += p.unitCost * funded;
      qtyFunded += funded;
      qtyRemaining += Math.max(0, p.totalQty - funded);
    });

    var pct = goalTotal > 0 ? Math.min(100, Math.round((fundedTotal / goalTotal) * 100)) : 0;
    el('fundedTotalDisplay').textContent = money(fundedTotal);
    el('goalTotalDisplay').textContent = 'of ' + money(goalTotal) + ' goal (' + pct + '%)';
    el('progressFill').style.width = pct + '%';
    el('progressTrack').setAttribute('aria-valuenow', String(pct));
    el('partsCountFunded').textContent = String(qtyFunded);
    el('partsCountRemaining').textContent = String(qtyRemaining);
  }

  function renderFilters() {
    var subs = ['All'];
    appData.parts.forEach(function (p) {
      if (subs.indexOf(p.subsystem) === -1) subs.push(p.subsystem);
    });
    el('subsystemFilters').innerHTML = subs.map(function (s) {
      var active = s === activeSubsystem;
      return '<button type="button" class="pill ' + (active ? 'is-active' : '') + '" aria-pressed="' + String(active) + '" data-sub="' + escapeHtml(s) + '">' + escapeHtml(s) + '</button>';
    }).join('');
  }

  function renderParts() {
    var list = appData.parts.filter(function (p) {
      return activeSubsystem === 'All' || p.subsystem === activeSubsystem;
    });

    el('partsGrid').innerHTML = list.map(function (p) {
      var funded = Math.min(p.totalQty, Math.max(0, p.fundedQty));
      var remaining = Math.max(0, p.totalQty - funded);
      var pct = p.totalQty > 0 ? Math.round((funded / p.totalQty) * 100) : 0;
      var done = remaining === 0;
      return (
        '<article class="part-card ' + (done ? 'is-funded' : '') + '">' +
          '<div class="part-top">' +
            '<span class="sub-tag">' + escapeHtml(p.subsystem) + '</span>' +
            '<span class="status-chip ' + (done ? 'funded' : '') + '">' + (done ? 'Funded' : remaining + ' of ' + p.totalQty + ' open') + '</span>' +
          '</div>' +
          '<h3>' + escapeHtml(p.name) + '</h3>' +
          '<p class="part-impact">' + escapeHtml(p.impact) + '</p>' +
          '<div class="part-vendor">Reference vendor: ' + escapeHtml(p.vendor) + '</div>' +
          '<div class="mini-bar" aria-hidden="true"><div class="mini-fill" style="width:' + pct + '%"></div></div>' +
          '<div class="part-foot">' +
            '<div class="part-price mono">' + money(p.unitCost) + '<small>per unit</small></div>' +
            '<button type="button" class="btn ' + (done ? 'btn-quiet' : 'btn-primary') + '" data-part-id="' + escapeHtml(p.id) + '" ' + (done ? 'disabled' : '') + '>' +
              (done ? 'Funded' : 'Sponsor part') +
            '</button>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  function renderTiers() {
    el('tiersGrid').innerHTML = (appData.tiers || []).map(function (tier, idx) {
      return (
        '<article class="tier-card">' +
          '<div class="tier-amount mono">' + money(tier.amount) + '+</div>' +
          '<h3>' + escapeHtml(tier.name) + '</h3>' +
          '<p>' + escapeHtml(tier.summary) + '</p>' +
          '<button type="button" class="btn btn-secondary" data-tier-idx="' + idx + '">Inquire about tier</button>' +
        '</article>'
      );
    }).join('');
  }

  function buildPledgeText(qty) {
    var t = appData.team;
    if (activePledge.kind === 'part') {
      var p = activePledge.item;
      var total = p.unitCost * qty;
      return (
        'Hello FRC Team ' + t.number + ' (' + t.name + '),\n\n' +
        'I would like to sponsor this robot component for your ' + t.season + ':\n' +
        '- Part: ' + p.name + ' (' + p.subsystem + ')\n' +
        '- Quantity: ' + qty + '\n' +
        '- Estimated value: ' + money(total) + ' ' + t.currencyCode + ' (cash or in-kind)\n\n' +
        'Please share your school or booster confirmation details so we can coordinate.\n\nBest regards,'
      );
    }
    var tier = activePledge.item;
    return (
      'Hello FRC Team ' + t.number + ' (' + t.name + '),\n\n' +
      'We are interested in supporting your ' + t.season + ' at the "' + tier.name + '" tier (' + money(tier.amount) + '+ ' + t.currencyCode + ').\n' +
      'Please connect us with your team lead and mentor with sponsorship details.\n\nBest regards,'
    );
  }

  function refreshDialogLinks() {
    var t = appData.team;
    var qty = activePledge.kind === 'part' ? Math.max(1, parseInt(el('dialogQtyInput').value, 10) || 1) : 1;
    var subject = activePledge.kind === 'part'
      ? '[Sponsor-a-Part] FRC ' + t.number + ': ' + activePledge.item.name + ' (x' + qty + ')'
      : '[Sponsorship Inquiry] FRC ' + t.number + ': ' + activePledge.item.name;
    var body = buildPledgeText(qty);

    el('dialogSummary').textContent =
      activePledge.kind === 'part'
        ? activePledge.item.name + ' x ' + qty + ' = ' + money(activePledge.item.unitCost * qty) + ' ' + t.currencyCode
        : activePledge.item.name + ' (' + money(activePledge.item.amount) + '+ ' + t.currencyCode + ')';

    el('dialogMailtoBtn').href =
      'mailto:' + encodeURIComponent(t.contactEmail) +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body);

    if (t.donationPortalUrl) {
      el('dialogPortalBtn').href = t.donationPortalUrl;
      el('dialogPortalBtn').hidden = false;
    } else {
      el('dialogPortalBtn').hidden = true;
    }
  }

  function openPledgeDialog(kind, item) {
    activePledge = { kind: kind, item: item };
    el('dialogCopiedNote').hidden = true;
    el('dialogTitle').textContent = kind === 'part' ? 'Sponsor: ' + item.name : 'Inquire: ' + item.name;
    el('dialogDesc').textContent = kind === 'part' ? item.impact : item.summary;

    if (kind === 'part') {
      var remaining = Math.max(1, item.totalQty - item.fundedQty);
      el('dialogQtyWrap').hidden = false;
      el('dialogQtyInput').max = String(remaining);
      el('dialogQtyInput').value = '1';
    } else {
      el('dialogQtyWrap').hidden = true;
    }

    refreshDialogLinks();
    el('pledgeDialog').showModal();
  }

  function bindEvents() {
    el('subsystemFilters').addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-sub]');
      if (!btn) return;
      activeSubsystem = btn.dataset.sub;
      renderFilters();
      renderParts();
    });

    el('partsGrid').addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-part-id]');
      if (!btn || btn.disabled) return;
      var part = appData.parts.find(function (p) { return p.id === btn.dataset.partId; });
      if (part) openPledgeDialog('part', part);
    });

    el('tiersGrid').addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-tier-idx]');
      if (!btn) return;
      var tier = appData.tiers[Number(btn.dataset.tierIdx)];
      if (tier) openPledgeDialog('tier', tier);
    });

    el('dialogQtyInput').addEventListener('change', refreshDialogLinks);

    el('dialogCopyBtn').addEventListener('click', function () {
      var qty = activePledge.kind === 'part' ? Math.max(1, parseInt(el('dialogQtyInput').value, 10) || 1) : 1;
      var text = buildPledgeText(qty);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          el('dialogCopiedNote').hidden = false;
        });
      } else {
        window.prompt('Copy this pledge message:', text);
      }
    });
  }

  function init(data) {
    appData = data;
    renderHeaderAndProgress();
    renderFilters();
    renderParts();
    renderTiers();
  }

  bindEvents();

  fetch('./data/parts.json')
    .then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    })
    .then(init)
    .catch(function () { init(FALLBACK_DATA); });
})();
