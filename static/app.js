(() => {
  'use strict';

  /* ------------------------------------------------------------------ *
   *  Data templat
   * ------------------------------------------------------------------ */

  const TEMPLATES = {
    blus: {
      key: 'blus',
      name: 'Blus Dasar',
      short: 'Blus',
      description: 'Badan depan, belakang, dan lengan untuk blus sehari-hari.',
      pieces: ['depan', 'belakang', 'lengan'],
      pieceLabels: { depan: 'Depan', belakang: 'Belakang', lengan: 'Lengan' },
      cardKeys: ['lingkar_dada', 'lingkar_pinggang', 'panjang_badan'],
      measurements: [
        { key: 'lingkar_dada', label: 'Lingkar dada', hint: 'Dada terbesar', abbr: 'LD', min: 60, max: 140, step: 0.5, default: 88 },
        { key: 'lingkar_pinggang', label: 'Lingkar pinggang', hint: 'Pinggang tersempit', abbr: 'LP', min: 50, max: 130, step: 0.5, default: 72 },
        { key: 'panjang_badan', label: 'Panjang badan', hint: 'Bahu sampai pinggul', abbr: 'PB', min: 40, max: 80, step: 0.5, default: 58 },
        { key: 'lebar_bahu', label: 'Lebar bahu', hint: 'Bahu kiri ke kanan', abbr: 'LB', min: 30, max: 52, step: 0.5, default: 38 },
        { key: 'lingkar_lengan', label: 'Lingkar lengan atas', hint: 'Lengan atas', abbr: 'LL', min: 20, max: 50, step: 0.5, default: 28 },
        { key: 'panjang_lengan', label: 'Panjang lengan', hint: 'Puncak bahu ke ujung lengan', abbr: 'PL', min: 15, max: 65, step: 0.5, default: 24 },
      ],
    },
    rok: {
      key: 'rok',
      name: 'Rok Dasar',
      short: 'Rok',
      description: 'Rok suai dengan potongan depan dan belakang berkupnat.',
      pieces: ['depan', 'belakang'],
      pieceLabels: { depan: 'Depan', belakang: 'Belakang' },
      cardKeys: ['lingkar_pinggang', 'lingkar_pinggul', 'panjang_rok'],
      measurements: [
        { key: 'lingkar_pinggang', label: 'Lingkar pinggang', hint: 'Pinggang tersempit', abbr: 'LP', min: 50, max: 130, step: 0.5, default: 72 },
        { key: 'lingkar_pinggul', label: 'Lingkar pinggul', hint: 'Pinggul terbesar', abbr: 'LPg', min: 70, max: 150, step: 0.5, default: 94 },
        { key: 'panjang_rok', label: 'Panjang rok', hint: 'Pinggang ke bawah', abbr: 'PR', min: 35, max: 100, step: 0.5, default: 62 },
        { key: 'tinggi_pinggul', label: 'Tinggi pinggul', hint: 'Pinggang ke pinggul', abbr: 'TP', min: 12, max: 28, step: 0.5, default: 20 },
      ],
    },
    lengan: {
      key: 'lengan',
      name: 'Lengan Dasar',
      short: 'Lengan',
      description: 'Pola lengan dengan puncak lengan yang bisa diatur.',
      pieces: ['lengan'],
      pieceLabels: { lengan: 'Lengan' },
      cardKeys: ['lingkar_lengan', 'panjang_lengan', 'lingkar_pergelangan'],
      measurements: [
        { key: 'lingkar_lengan', label: 'Lingkar lengan atas', hint: 'Lengan atas', abbr: 'LL', min: 20, max: 50, step: 0.5, default: 30 },
        { key: 'panjang_lengan', label: 'Panjang lengan', hint: 'Puncak ke ujung lengan', abbr: 'PL', min: 15, max: 65, step: 0.5, default: 55 },
        { key: 'lingkar_pergelangan', label: 'Lingkar pergelangan', hint: 'Pergelangan tangan', abbr: 'LPr', min: 14, max: 40, step: 0.5, default: 24 },
        { key: 'tinggi_puncak', label: 'Tinggi puncak lengan', hint: 'Puncak ke ketiak', abbr: 'TPu', min: 8, max: 22, step: 0.5, default: 14 },
      ],
    },
  };

  const TEMPLATE_KEYS = Object.keys(TEMPLATES);
  for (const t of Object.values(TEMPLATES)) {
    t.defaults = Object.fromEntries(t.measurements.map((m) => [m.key, m.default]));
  }

  /* ------------------------------------------------------------------ *
   *  Ikon
   * ------------------------------------------------------------------ */

  const icon = (body) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
  const ICONS = {
    plus: icon('<path d="M12 5v14M5 12h14"/>'),
    search: icon('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
    arrowRight: icon('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    arrowLeft: icon('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
    copy: icon('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>'),
    trash: icon('<path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 11v6M14 11v6"/>'),
    close: icon('<path d="M6 6l12 12M18 6 6 18"/>'),
    check: icon('<path d="m5 12 4.5 4.5L19 7"/>'),
    warning: icon('<path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 9v5M12 17.2v.2"/>'),
    clock: icon('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    grid: icon('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
  };

  const LOGO = `<span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 64 64" width="40" height="40"><rect width="64" height="64" rx="14" fill="#1E2B27"/><path d="M19 47c0-17 7-27 19-27 6 0 10 3 12 8" fill="none" stroke="#FFF8EE" stroke-width="4.5" stroke-linecap="round"/><path d="M22 39h15" fill="none" stroke="#E27A55" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="4 5"/><circle cx="19" cy="47" r="4" fill="#E27A55"/></svg></span>`;

  /* ------------------------------------------------------------------ *
   *  Pembantu umum
   * ------------------------------------------------------------------ */

  const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ESC_MAP[c]);
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const nf = (v) => String(Math.round(v * 100) / 100);
  const displayNum = (v) => Number(v).toLocaleString('id-ID', { maximumFractionDigits: 1 });
  const fmtInput = (v) => String(Math.round(Number(v) * 10) / 10);

  function fullDate(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
  }

  function timeAgo(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const seconds = Math.max(0, (Date.now() - d.getTime()) / 1000);
    if (seconds < 60) return 'baru saja';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} menit yang lalu`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} jam yang lalu`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days} hari yang lalu`;
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function mergeDefaults(t, values) {
    const out = { ...t.defaults };
    if (values) {
      for (const ms of t.measurements) {
        const v = Number(values[ms.key]);
        if (Number.isFinite(v)) out[ms.key] = clamp(v, ms.min, ms.max);
      }
    }
    return out;
  }

  function payloadOf(p) {
    return { name: p.name, template: p.template, notes: p.notes, measurements: p.measurements };
  }

  function snapshotOf(p) {
    return JSON.stringify(payloadOf(p));
  }

  /* ------------------------------------------------------------------ *
   *  Menggambar pola (SVG)
   * ------------------------------------------------------------------ */

  function grainPath(x, y1, y2) {
    const a = 0.85;
    const b = 1.15;
    return [
      `M ${nf(x)} ${nf(y1)} L ${nf(x)} ${nf(y2)}`,
      `M ${nf(x - a)} ${nf(y1 + b)} L ${nf(x)} ${nf(y1)} L ${nf(x + a)} ${nf(y1 + b)}`,
      `M ${nf(x - a)} ${nf(y2 - b)} L ${nf(x)} ${nf(y2)} L ${nf(x + a)} ${nf(y2 - b)}`,
    ].join(' ');
  }

  // Rok: potongan depan (lipat) dan belakang.
  function skirtPiece(m, isBack) {
    const W = m.lingkar_pinggang;
    const H = m.lingkar_pinggul;
    const L = m.panjang_rok;
    const hip = clamp(m.tinggi_pinggul, 8, L * 0.58);

    const waistW = W / 4 + (isBack ? 2.8 : 2.2);
    const hipW = H / 4 + 1.8;
    const hemW = hipW + 3.4;
    const topCenter = isBack ? 0.4 : 2.4;
    const topSide = 1.1;
    const waistCtrlY = isBack ? -0.35 : -0.45;

    const outline = [
      `M 0 ${nf(topCenter)}`,
      `Q ${nf(waistW * 0.55)} ${nf(waistCtrlY)} ${nf(waistW)} ${nf(topSide)}`,
      `C ${nf(waistW + 1.3)} ${nf(hip * 0.32)} ${nf(hipW)} ${nf(hip * 0.58)} ${nf(hipW)} ${nf(hip)}`,
      `C ${nf(hipW + 0.35)} ${nf(hip + (L - hip) * 0.32)} ${nf(hemW - 0.5)} ${nf(L - (L - hip) * 0.3)} ${nf(hemW)} ${nf(L)}`,
      `Q ${nf(hemW * 0.5)} ${nf(L + 1.15)} 0 ${nf(L + 0.55)}`,
      'Z',
    ].join(' ');

    const topY = 0.25 * topCenter + 0.5 * waistCtrlY + 0.25 * topSide;
    const darts = [];
    if (isBack) {
      const specs = [[0.3, 1.0, 3.4], [0.66, 1.1, 4.6]];
      for (const [pos, half, offset] of specs) {
        const dx = waistW * pos;
        const apexY = clamp(hip + offset, topY + 5, L - 9);
        darts.push(`M ${nf(dx - half)} ${nf(topY)} L ${nf(dx)} ${nf(apexY)} L ${nf(dx + half)} ${nf(topY)}`);
      }
    } else {
      const dx = waistW * 0.5;
      const half = 1.5;
      const apexY = clamp(hip + 4.5, topY + 5.5, L - 9);
      darts.push(`M ${nf(dx - half)} ${nf(topY)} L ${nf(dx)} ${nf(apexY)} L ${nf(dx + half)} ${nf(topY)}`);
    }

    const gx = hemW * 0.82;
    const gy1 = Math.min(hip + 5, L - 10);
    const gy2 = L - 6.5;
    const grain = gy2 - gy1 >= 2.5 ? grainPath(gx, gy1, gy2) : '';

    return {
      outline,
      guides: [],
      darts,
      grain,
      w: hemW,
      h: L + 0.9,
      label: isBack ? 'ROK BELAKANG' : 'ROK DEPAN',
      sublabel: isBack ? 'Potong 2×' : 'Potong 1× lipat',
      labelX: hemW * 0.42,
      labelY: L - 10.8,
      subY: L - 6.9,
    };
  }

  // Badan blus: depan dan belakang.
  function bodicePiece(m, isBack) {
    const C = m.lingkar_dada;
    const W = m.lingkar_pinggang;
    const L = m.panjang_badan;
    const S = m.lebar_bahu;

    const neckW = C / 20 + 2.4;
    const shoulderX = S / 2 + 0.6;
    const shoulderY = isBack ? 2.8 : 3.4;
    const waistY = clamp(L * 0.58, 20, L - 5);
    const armDepth = Math.min(C / 8 + 8.0, waistY - 6.5);

    const bustW = C / 4 + 2.5;
    const waistW = W / 4 + 2.6;
    let hemW = W / 4 + 5.0;
    if (hemW < waistW + 1.8) hemW = waistW + 1.8;
    const maxW = Math.max(bustW, waistW, hemW, shoulderX);
    const neckDrop = isBack ? 2.0 : neckW * 0.96;

    const outline = [
      `M 0 ${nf(neckDrop)}`,
      `C ${nf(neckW * 0.45)} ${nf(neckDrop * 1.02)} ${nf(neckW * 0.82)} ${nf(neckDrop * 0.34)} ${nf(neckW)} 0`,
      `L ${nf(shoulderX)} ${nf(shoulderY)}`,
      `C ${nf(shoulderX - 0.4)} ${nf((shoulderY + armDepth) * 0.5)} ${nf(bustW - 2.4)} ${nf(armDepth * 0.74)} ${nf(bustW)} ${nf(armDepth)}`,
      `C ${nf(bustW - 0.15)} ${nf(armDepth + (waistY - armDepth) * 0.42)} ${nf(waistW + 0.25)} ${nf(waistY - 3)} ${nf(waistW)} ${nf(waistY)}`,
      `C ${nf(waistW + 0.2)} ${nf(waistY + (L - waistY) * 0.3)} ${nf(hemW - 0.5)} ${nf(L - 4.2)} ${nf(hemW)} ${nf(L)}`,
      `Q ${nf(hemW * 0.5)} ${nf(L + 1.15)} 0 ${nf(L + 0.55)}`,
      'Z',
    ].join(' ');

    const guides = [
      `M 0 ${nf(armDepth)} H ${nf(bustW)}`,
      `M 0 ${nf(waistY)} H ${nf(waistW)}`,
    ];

    const darts = [];
    if (isBack) {
      const specs = [[0.3, 1.0, 3.4], [0.66, 1.15, 4.6]];
      for (const [pos, half, offset] of specs) {
        const dx = waistW * pos;
        const apexY = Math.min(armDepth + offset, waistY - 5.2);
        darts.push(`M ${nf(dx - half)} ${nf(waistY)} L ${nf(dx)} ${nf(apexY)} L ${nf(dx + half)} ${nf(waistY)}`);
      }
    } else {
      const dx = waistW * 0.52;
      const half = 1.4;
      const apexY = Math.min(armDepth + 4.2, waistY - 5.5);
      darts.push(`M ${nf(dx - half)} ${nf(waistY)} L ${nf(dx)} ${nf(apexY)} L ${nf(dx + half)} ${nf(waistY)}`);
    }

    const narrowest = Math.min(bustW, waistW, hemW);
    const gx = narrowest * 0.8;
    const gy1 = armDepth + 4.5;
    const gy2 = L - 13.2;
    const grain = gy2 - gy1 >= 2.5 ? grainPath(gx, gy1, gy2) : '';

    return {
      outline,
      guides,
      darts,
      grain,
      w: maxW,
      h: L + 0.95,
      label: isBack ? 'BADAN BELAKANG' : 'BADAN DEPAN',
      sublabel: isBack ? 'Potong 2×' : 'Potong 1× lipat',
      labelX: maxW * 0.44,
      labelY: L - 10.2,
      subY: L - 6.3,
    };
  }

  // Lengan: dipakai oleh templat blus (puncak otomatis) dan lengan (puncak diatur).
  function sleevePiece(m, opts) {
    const usePeak = !!(opts && opts.usePeak);
    const A = m.lingkar_lengan;
    const SL = m.panjang_lengan;

    const bicepW = A / 2 + 3.0;
    const center = bicepW / 2;
    const capH = usePeak
      ? clamp(m.tinggi_puncak, 4.5, SL * 0.58)
      : clamp(A / 4 + 3.0, 4.5, SL * 0.5);

    let cuffW;
    if (usePeak) {
      cuffW = clamp(m.lingkar_pergelangan / 2 + 2.0, 6, bicepW);
    } else {
      cuffW = bicepW * (0.94 - 0.22 * clamp((SL - 20) / 40, 0, 1));
    }
    cuffW = clamp(cuffW, Math.min(bicepW, 6), bicepW);

    const totalH = capH + SL;
    const left = (bicepW - cuffW) / 2;
    const right = left + cuffW;

    const outline = [
      `M 0 ${nf(capH)}`,
      `C 0 ${nf(capH * 0.58)} ${nf(center - bicepW * 0.32)} 0 ${nf(center)} 0`,
      `C ${nf(center + bicepW * 0.32)} 0 ${nf(bicepW)} ${nf(capH * 0.58)} ${nf(bicepW)} ${nf(capH)}`,
      `L ${nf(right)} ${nf(totalH)}`,
      `L ${nf(left)} ${nf(totalH)}`,
      'Z',
    ].join(' ');

    const gy1 = capH + 1.8;
    const gy2 = totalH - 11.8;
    const grain = gy2 - gy1 >= 2 ? grainPath(center, gy1, gy2) : '';

    return {
      outline,
      guides: [`M 0 ${nf(capH)} H ${nf(bicepW)}`],
      darts: [],
      grain,
      w: bicepW,
      h: totalH,
      label: 'LENGAN',
      sublabel: 'Potong 2×',
      labelX: center,
      labelY: totalH - 8.4,
      subY: totalH - 4.8,
    };
  }

  function buildAllPieces(templateKey, m) {
    if (templateKey === 'blus') {
      return {
        depan: bodicePiece(m, false),
        belakang: bodicePiece(m, true),
        lengan: sleevePiece(m, { usePeak: false }),
      };
    }
    if (templateKey === 'rok') {
      return { depan: skirtPiece(m, false), belakang: skirtPiece(m, true) };
    }
    return { lengan: sleevePiece(m, { usePeak: true }) };
  }

  function pieceMarkup(p, fsTitle, fsSub, showSub) {
    let out = `<g transform="translate(${nf(p.x)} ${nf(p.y)})">`;
    out += `<path class="piece-fill" d="${p.outline}"/>`;
    for (const d of p.guides) out += `<path class="guide-line" d="${d}"/>`;
    for (const d of p.darts) out += `<path class="dart-line" d="${d}"/>`;
    if (p.grain) out += `<path class="grain-line" d="${p.grain}"/>`;
    out += `<text class="piece-title" x="${nf(p.labelX)}" y="${nf(p.labelY)}" text-anchor="middle" font-size="${nf(fsTitle)}">${p.label}</text>`;
    if (showSub && p.sublabel) {
      out += `<text class="piece-sub" x="${nf(p.labelX)}" y="${nf(p.subY)}" text-anchor="middle" font-size="${nf(fsSub)}">${p.sublabel}</text>`;
    }
    out += '</g>';
    return out;
  }

  function patternSVG(templateKey, values, options = {}) {
    const t = TEMPLATES[templateKey];
    if (!t) return '';
    const m = mergeDefaults(t, values);
    const thumb = !!options.thumb;
    const all = buildAllPieces(templateKey, m);
    const pad = 6;

    let active = options.active || 'all';
    if (active !== 'all' && !all[active]) active = 'all';

    let placed = [];
    let vbW = 0;
    let vbH = 0;

    if (active !== 'all' || t.pieces.length === 1) {
      const p = all[t.pieces.length === 1 ? t.pieces[0] : active];
      vbH = p.h + pad * 2;
      vbW = Math.max(p.w + pad * 2, vbH * 1.12);
      placed = [{ ...p, x: (vbW - p.w) / 2, y: pad }];
    } else if (templateKey === 'blus') {
      const front = all.depan;
      const back = all.belakang;
      const slv = all.lengan;
      const g1 = 10;
      const g2 = 11;
      const off = 7;
      const totalH = Math.max(front.h, back.h, slv.h + off);
      const totalW = front.w + g1 + back.w + g2 + slv.w;
      vbW = totalW + pad * 2;
      vbH = totalH + pad * 2;
      placed = [
        { ...front, x: pad, y: pad },
        { ...back, x: pad + front.w + g1, y: pad },
        { ...slv, x: pad + front.w + g1 + back.w + g2, y: pad + off },
      ];
    } else {
      const front = all.depan;
      const back = all.belakang;
      const g = 9;
      const totalH = Math.max(front.h, back.h);
      const totalW = front.w + g + back.w;
      vbW = totalW + pad * 2;
      vbH = totalH + pad * 2;
      placed = [
        { ...front, x: pad, y: pad },
        { ...back, x: pad + front.w + g, y: pad },
      ];
    }

    const fsTitle = thumb ? clamp(vbW * 0.038, 2.2, 3.4) : clamp(vbW * 0.028, 1.75, 2.9);
    const fsSub = fsTitle * 0.6;

    let inner = '';
    for (const p of placed) inner += pieceMarkup(p, fsTitle, fsSub, !thumb);

    const attrs = thumb
      ? 'aria-hidden="true" focusable="false"'
      : `role="img" aria-label="Pratinjau pola ${esc(t.name)}"`;
    return `<svg class="pattern-svg${thumb ? ' thumb-svg' : ''}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${nf(vbW)} ${nf(vbH)}" preserveAspectRatio="xMidYMid meet" ${attrs}>${inner}</svg>`;
  }

  /* ------------------------------------------------------------------ *
   *  State dan API
   * ------------------------------------------------------------------ */

  const S = {
    view: 'loading',
    patterns: [],
    filter: 'semua',
    query: '',
    current: null,
    saved: null,
    editorId: null,
    activePiece: 'all',
    modal: null,
    pendingLeave: null,
    saving: false,
    duplicating: null,
  };

  let loadSeq = 0;
  let lastFocus = null;

  async function api(path, options = {}) {
    const opts = { ...options, headers: { ...(options.headers || {}) } };
    if (options.body) opts.headers['Content-Type'] = 'application/json';
    let res;
    try {
      res = await fetch(path, opts);
    } catch (err) {
      throw new Error('Tidak dapat terhubung ke server. Periksa apakah aplikasi masih berjalan.');
    }
    const text = await res.text();
    let data = null;
    if (text) {
      try { data = JSON.parse(text); } catch (err) { data = null; }
    }
    if (!res.ok) {
      throw new Error((data && data.error) || `Permintaan gagal (${res.status}).`);
    }
    return data;
  }

  const isDirty = () => S.view === 'editor' && !!S.current && snapshotOf(S.current) !== S.saved;

  /* ------------------------------------------------------------------ *
   *  Toast dan modal
   * ------------------------------------------------------------------ */

  function showToast(message, tone = 'success') {
    const region = document.getElementById('toastRegion');
    if (!region) return;
    const el = document.createElement('div');
    el.className = `toast toast--${tone}`;
    el.setAttribute('role', tone === 'error' ? 'alert' : 'status');
    el.innerHTML = tone === 'error' ? ICONS.warning : ICONS.check;
    const span = document.createElement('span');
    span.textContent = message;
    el.appendChild(span);
    region.appendChild(el);
    requestAnimationFrame(() => el.classList.add('is-visible'));
    setTimeout(() => {
      el.classList.remove('is-visible');
      setTimeout(() => el.remove(), 280);
    }, 3400);
  }

  function openModalShell() {
    const root = document.getElementById('modalRoot');
    root.hidden = false;
    document.body.classList.add('modal-open');
    requestAnimationFrame(() => {
      const modal = root.querySelector('.modal');
      if (!modal) return;
      const target = modal.querySelector('[data-autofocus]') || modal.querySelector('button, input, textarea, a[href]');
      if (target) {
        target.focus();
        if (target.dataset.autofocus === 'select' && typeof target.select === 'function') target.select();
      }
    });
  }

  function closeModal(skipFocus = false) {
    if (!S.modal) return;
    const type = S.modal.type;
    S.modal = null;
    if (type === 'leave') S.pendingLeave = null;
    const root = document.getElementById('modalRoot');
    root.hidden = true;
    root.innerHTML = '';
    document.body.classList.remove('modal-open');
    if (!skipFocus && lastFocus && document.contains(lastFocus)) {
      lastFocus.focus();
    }
  }

  function showModalError(message) {
    const el = document.getElementById('modalError');
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
  }

  function clearModalError() {
    const el = document.getElementById('modalError');
    if (!el) return;
    el.textContent = '';
    el.hidden = true;
  }

  function setModalBusy(busy, label) {
    const btn = document.getElementById('createBtn') || document.getElementById('confirmDeleteBtn');
    if (btn) {
      if (busy) {
        btn.dataset.label = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = `<span class="btn-spinner" aria-hidden="true"></span>${esc(label || 'Memproses...')}`;
      } else if (btn.dataset.label) {
        btn.innerHTML = btn.dataset.label;
        delete btn.dataset.label;
        btn.disabled = false;
      }
    }
    document.querySelectorAll('#modalRoot [data-action="close-modal"]').forEach((el) => {
      el.disabled = busy;
    });
  }

  function trapFocus(e) {
    const modal = document.querySelector('#modalRoot .modal');
    if (!modal) return;
    const nodes = Array.from(modal.querySelectorAll('button:not([disabled]), input:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'))
      .filter((el) => el.offsetParent !== null);
    if (nodes.length === 0) {
      e.preventDefault();
      return;
    }
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    const current = document.activeElement;
    if (e.shiftKey && (current === first || !modal.contains(current))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (current === last || !modal.contains(current))) {
      e.preventDefault();
      first.focus();
    }
  }

  /* ------------------------------------------------------------------ *
   *  Topbar dan tampilan daftar
   * ------------------------------------------------------------------ */

  function topbarHTML() {
    return `<header class="topbar">
      <div class="topbar-inner">
        <a class="brand" href="/" data-action="home" aria-label="Jelujur, kembali ke daftar pola">
          ${LOGO}
          <span class="brand-name">Jelujur</span>
          <span class="brand-tag">Studio pola baju</span>
        </a>
        <a class="nav-home" href="/" data-action="home">
          ${ICONS.grid}<span>Daftar Pola</span><span class="count-badge">${S.patterns.length}</span>
        </a>
      </div>
    </header>`;
  }

  function renderLoading() {
    document.getElementById('app').innerHTML = `<div class="boot" role="status"><span class="spinner" aria-hidden="true"></span><p>Menyiapkan meja kerja...</p></div>`;
  }

  function renderListError(message) {
    document.title = 'Gagal memuat — Jelujur';
    document.getElementById('app').innerHTML = `${topbarHTML()}
      <main class="page" id="konten">
        <div class="state-panel">
          <div class="state-icon state-icon--warn">${ICONS.warning}</div>
          <h1>Daftar pola gagal dimuat</h1>
          <p>${esc(message)}</p>
          <button class="btn btn-primary" type="button" data-action="retry-list">Coba lagi</button>
        </div>
      </main>`;
  }

  function renderEditorError(message) {
    document.title = 'Pola tidak bisa dibuka — Jelujur';
    document.getElementById('app').innerHTML = `${topbarHTML()}
      <main class="page" id="konten">
        <div class="state-panel">
          <div class="state-icon state-icon--warn">${ICONS.warning}</div>
          <h1>Pola tidak bisa dibuka</h1>
          <p>${esc(message)}</p>
          <a class="btn btn-primary" href="/" data-action="back">${ICONS.arrowLeft} Kembali ke Daftar Pola</a>
        </div>
      </main>`;
  }

  function renderList() {
    S.view = 'list';
    document.title = 'Jelujur — Studio Pola Baju';
    document.getElementById('app').innerHTML = `${topbarHTML()}
      <main class="page" id="konten">
        <section class="hero" aria-labelledby="heroTitle">
          <div class="hero-copy">
            <p class="eyebrow">Meja kerja</p>
            <h1 id="heroTitle">Setiap jahitan dimulai dari <em>pola yang tepat.</em></h1>
            <p class="hero-text">Rancang pola baju Anda sendiri, simpan semuanya di satu tempat, dan ubah ukurannya kapan pun kebutuhan berubah.</p>
          </div>
          <div class="hero-cta">
            <button class="btn btn-primary btn-lg" type="button" data-action="new">${ICONS.plus} Pola Baru</button>
            <span class="hero-note">Mulai dari templat blus, rok, atau lengan.</span>
          </div>
        </section>

        <section class="library" aria-labelledby="libraryTitle">
          <div class="library-head">
            <h2 id="libraryTitle">Daftar Pola</h2>
            <label class="search-box">
              <span class="sr-only">Cari pola</span>
              ${ICONS.search}
              <input id="searchInput" type="search" placeholder="Cari nama pola atau catatan..." autocomplete="off" value="${esc(S.query)}">
            </label>
          </div>
          <div class="chips" id="filterChips" role="group" aria-label="Saring berdasarkan jenis pola"></div>
          <div class="grid-head">
            <p id="listSummary" aria-live="polite"></p>
            <span class="sort-note">${ICONS.clock} Diurutkan dari yang terbaru</span>
          </div>
          <div id="patternGrid" class="pattern-grid"></div>
        </section>
      </main>`;

    renderChips();
    renderGrid();
    const input = document.getElementById('searchInput');
    input.addEventListener('input', () => {
      S.query = input.value;
      renderGrid();
    });
  }

  function renderChips() {
    const wrap = document.getElementById('filterChips');
    if (!wrap) return;
    const options = [{ key: 'semua', label: 'Semua' }].concat(TEMPLATE_KEYS.map((key) => ({ key, label: TEMPLATES[key].short })));
    wrap.innerHTML = options.map((opt) => {
      const count = opt.key === 'semua' ? S.patterns.length : S.patterns.filter((p) => p.template === opt.key).length;
      const active = S.filter === opt.key;
      return `<button class="chip" type="button" data-action="filter" data-filter="${opt.key}" aria-pressed="${active}">${esc(opt.label)}<span class="chip-count">${count}</span></button>`;
    }).join('');
  }

  function filteredPatterns() {
    const q = S.query.trim().toLowerCase();
    const tokens = q ? q.split(/\s+/) : [];
    return S.patterns.filter((p) => {
      if (S.filter !== 'semua' && p.template !== S.filter) return false;
      if (tokens.length === 0) return true;
      const t = TEMPLATES[p.template];
      const hay = `${p.name} ${p.notes || ''} ${t ? t.name : p.template}`.toLowerCase();
      return tokens.every((tok) => hay.includes(tok));
    });
  }

  function cardHTML(p) {
    const t = TEMPLATES[p.template];
    if (!t) return '';
    const href = `/pola/${encodeURIComponent(p.id)}`;
    const meta = t.cardKeys.map((key) => {
      const ms = t.measurements.find((m) => m.key === key);
      const value = p.measurements ? p.measurements[key] : undefined;
      return `${ms.abbr} ${value === undefined ? '—' : displayNum(value)}`;
    }).join(' · ');
    return `<article class="pattern-card t-${t.key}">
      <a class="card-link" href="${href}" data-link aria-label="Edit pola ${esc(p.name)}">
        <div class="thumb">
          ${patternSVG(t.key, p.measurements, { active: 'all', thumb: true })}
          <span class="template-badge">${esc(t.short)}</span>
          <span class="piece-badge">${t.pieces.length} potongan</span>
        </div>
        <div class="card-body">
          <h3 class="card-title">${esc(p.name)}</h3>
          <p class="card-meta">${esc(meta)}</p>
          <p class="card-date">${ICONS.clock}<span>Diperbarui <time datetime="${esc(p.updatedAt)}" title="${esc(fullDate(p.updatedAt))}">${timeAgo(p.updatedAt)}</time></span></p>
        </div>
      </a>
      <div class="card-actions">
        <a class="btn btn-edit" href="${href}" data-link>Edit pola ${ICONS.arrowRight}</a>
        <button class="icon-btn" type="button" data-action="duplicate" data-id="${esc(p.id)}" aria-label="Duplikat pola ${esc(p.name)}" title="Duplikat pola">${ICONS.copy}</button>
        <button class="icon-btn icon-btn--danger" type="button" data-action="delete" data-id="${esc(p.id)}" aria-label="Hapus pola ${esc(p.name)}" title="Hapus pola">${ICONS.trash}</button>
      </div>
    </article>`;
  }

  function renderGrid() {
    const root = document.getElementById('patternGrid');
    if (!root) return;
    const list = filteredPatterns();
    const summary = document.getElementById('listSummary');

    if (S.patterns.length === 0) {
      summary.textContent = '0 pola';
      root.innerHTML = `<div class="empty">
        <div class="empty-art t-rok">${patternSVG('rok', TEMPLATES.rok.defaults, { active: 'all', thumb: true })}</div>
        <h3>Belum ada pola</h3>
        <p>Mulai dari templat siap pakai, lalu sesuaikan ukurannya dengan tubuh Anda.</p>
        <button class="btn btn-primary" type="button" data-action="new">${ICONS.plus} Buat pola pertama</button>
      </div>`;
      return;
    }

    const total = S.patterns.length;
    summary.textContent = list.length === total ? `${total} pola` : `${list.length} dari ${total} pola`;

    if (list.length === 0) {
      root.innerHTML = `<div class="empty">
        <div class="empty-icon">${ICONS.search}</div>
        <h3>Tidak ada pola yang cocok</h3>
        <p>Coba kata kunci lain atau hapus filter yang sedang aktif.</p>
        <button class="btn btn-soft" type="button" data-action="clear-filter">Hapus pencarian &amp; filter</button>
      </div>`;
      return;
    }

    root.innerHTML = list.map(cardHTML).join('');
  }

  async function loadList() {
    const seq = ++loadSeq;
    S.current = null;
    S.saved = null;
    S.activePiece = 'all';
    S.view = 'loading';
    renderLoading();
    try {
      const data = await api('/api/patterns');
      if (seq !== loadSeq) return;
      S.patterns = Array.isArray(data) ? data : [];
      renderList();
      window.scrollTo(0, 0);
    } catch (err) {
      if (seq !== loadSeq) return;
      S.view = 'list-error';
      renderListError(err.message);
    }
  }

  /* ------------------------------------------------------------------ *
   *  Editor pola
   * ------------------------------------------------------------------ */

  function measureRowHTML(ms, value) {
    const v = clamp(Number.isFinite(Number(value)) ? Number(value) : ms.default, ms.min, ms.max);
    return `<div class="measure-row">
      <div class="measure-head">
        <label for="num-${ms.key}">${esc(ms.label)}</label>
        <span class="measure-hint">${esc(ms.hint)}</span>
      </div>
      <div class="measure-controls">
        <input class="range" type="range" min="${ms.min}" max="${ms.max}" step="${ms.step}" value="${fmtInput(v)}" data-range="${ms.key}" aria-label="Atur ${esc(ms.label)}">
        <div class="number-wrap">
          <input class="num-input" id="num-${ms.key}" type="number" inputmode="decimal" min="${ms.min}" max="${ms.max}" step="0.1" value="${fmtInput(v)}" data-number="${ms.key}">
          <span class="unit">cm</span>
        </div>
      </div>
      <p class="field-error" id="err-${ms.key}" role="alert" hidden></p>
    </div>`;
  }

  function editorHTML() {
    const p = S.current;
    const t = TEMPLATES[p.template];
    return `${topbarHTML()}
      <main class="editor" id="konten">
        <div class="editor-head">
          <div class="editor-head-main">
            <a class="back-link" href="/" data-action="back">${ICONS.arrowLeft} Daftar Pola</a>
            <p class="eyebrow">Editor pola · ${esc(t.name)}</p>
            <h1 id="editorTitle">${esc(p.name.trim() || 'Pola tanpa nama')}</h1>
          </div>
          <div class="editor-head-actions">
            <span class="save-status" id="saveStatus" role="status" aria-live="polite"><span class="dot"></span><span id="saveStatusText"></span></span>
            <button class="btn btn-primary" type="button" id="saveBtn" data-action="save">Simpan Perubahan</button>
          </div>
        </div>

        <div class="editor-grid">
          <section class="form-panel" aria-label="Isian pola">
            <div class="form-section">
              <div class="section-title"><span class="num">01</span><h2>Identitas Pola</h2></div>
              <label class="field">
                <span class="field-label">Nama pola</span>
                <input class="text-input" id="nameInput" type="text" maxlength="80" value="${esc(p.name)}" autocomplete="off" spellcheck="false">
                <span class="field-error" id="nameError" role="alert" hidden></span>
              </label>
              <label class="field">
                <span class="field-label">Catatan <span class="field-optional">opsional</span></span>
                <textarea class="text-area" id="notesInput" maxlength="500" rows="3" placeholder="Contoh: bahan katun, tambahkan ritsleting di tengah belakang...">${esc(p.notes)}</textarea>
              </label>
            </div>

            <div class="form-section">
              <div class="section-title-row">
                <div class="section-title"><span class="num">02</span><h2>Ukuran Pola</h2></div>
                <button class="text-btn" type="button" data-action="reset-measure" title="Kembalikan semua ukuran ke nilai awal templat">Reset ukuran</button>
              </div>
              <p class="section-note">Geser atau ketik nilai dalam sentimeter. Bentuk pola di samping langsung menyesuaikan.</p>
              ${t.measurements.map((ms) => measureRowHTML(ms, p.measurements[ms.key])).join('')}
            </div>

            <div class="form-section form-section--last">
              <div class="panel-footer">
                <p class="panel-hint">Tekan <kbd>Ctrl</kbd> + <kbd>S</kbd> untuk menyimpan dengan cepat.</p>
                <button class="link-danger" type="button" data-action="delete-current">${ICONS.trash} Hapus pola</button>
              </div>
            </div>
          </section>

          <section class="preview-panel t-${t.key}" id="previewPanel" aria-label="Pratinjau pola">
            <div class="preview-head">
              <div class="preview-title">
                <span class="eyebrow">Pratinjau</span>
                <h2>Bentuk Pola</h2>
              </div>
              <div class="preview-tabs" id="previewTabs" role="group" aria-label="Pilih potongan yang ditampilkan"></div>
            </div>
            <div class="preview-stage" id="previewStage"></div>
            <div class="preview-foot">
              <div class="legend" aria-label="Keterangan gambar">
                <span class="legend-item"><span class="swatch swatch-cut"></span>Garis potong</span>
                <span class="legend-item"><span class="swatch swatch-guide"></span>Garis bantu &amp; kupnat</span>
                <span class="legend-item"><span class="swatch swatch-grain"></span>Arah serat kain</span>
              </div>
              <span class="preview-scale">Semua ukuran dalam cm</span>
            </div>
          </section>
        </div>

        <div class="mobile-savebar" id="mobileSavebar">
          <span class="save-status" id="saveStatusMobile" role="status" aria-live="polite"><span class="dot"></span><span id="saveStatusTextMobile"></span></span>
          <button class="btn btn-primary" type="button" id="saveBtnMobile" data-action="save">Simpan Perubahan</button>
        </div>
      </main>`;
  }

  function setRangeFill(range) {
    const min = Number(range.min);
    const max = Number(range.max);
    const value = Number(range.value);
    const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;
    range.style.setProperty('--fill', `${clamp(pct, 0, 100)}%`);
  }

  function setMeasureValue(key, value) {
    const t = TEMPLATES[S.current.template];
    const ms = t.measurements.find((m) => m.key === key);
    if (!ms) return;
    S.current.measurements[key] = value;
    const range = document.querySelector(`[data-range="${key}"]`);
    const number = document.querySelector(`[data-number="${key}"]`);
    if (range) {
      range.value = fmtInput(value);
      setRangeFill(range);
    }
    if (number && document.activeElement !== number) {
      number.value = fmtInput(value);
    }
    clearMeasureError(key);
  }

  function clearMeasureError(key) {
    const number = document.querySelector(`[data-number="${key}"]`);
    const error = document.getElementById(`err-${key}`);
    if (number) number.removeAttribute('aria-invalid');
    if (error) {
      error.hidden = true;
      error.textContent = '';
    }
  }

  function clearAllFieldErrors() {
    const nameError = document.getElementById('nameError');
    if (nameError) {
      nameError.hidden = true;
      nameError.textContent = '';
    }
    const nameInput = document.getElementById('nameInput');
    if (nameInput) nameInput.removeAttribute('aria-invalid');
    for (const key of Object.keys(TEMPLATES[S.current ? S.current.template : 'blus'].defaults)) {
      clearMeasureError(key);
    }
  }

  function syncMeasureFields() {
    const t = TEMPLATES[S.current.template];
    for (const ms of t.measurements) {
      const value = S.current.measurements[ms.key];
      const range = document.querySelector(`[data-range="${ms.key}"]`);
      const number = document.querySelector(`[data-number="${ms.key}"]`);
      if (range) {
        range.value = fmtInput(value);
        setRangeFill(range);
      }
      if (number) number.value = fmtInput(value);
    }
  }

  function syncEditorFields() {
    if (!S.current) return;
    const nameInput = document.getElementById('nameInput');
    const notesInput = document.getElementById('notesInput');
    if (nameInput) nameInput.value = S.current.name;
    if (notesInput) notesInput.value = S.current.notes;
    syncMeasureFields();
    updateEditorTitle();
  }

  function updateEditorTitle() {
    if (!S.current) return;
    const title = S.current.name.trim() || 'Pola tanpa nama';
    const el = document.getElementById('editorTitle');
    if (el) el.textContent = title;
    document.title = `${title} — Jelujur`;
  }

  function updateSaveStatus() {
    const statuses = [
      [document.getElementById('saveStatus'), document.getElementById('saveStatusText')],
      [document.getElementById('saveStatusMobile'), document.getElementById('saveStatusTextMobile')],
    ];
    const buttons = [document.getElementById('saveBtn'), document.getElementById('saveBtnMobile')].filter(Boolean);
    if (!statuses[0][0]) return;

    const dirty = isDirty();
    let label = 'Semua perubahan sudah tersimpan';
    let stateClass = '';
    if (S.saving) {
      label = 'Menyimpan perubahan...';
      stateClass = 'is-saving';
    } else if (dirty) {
      label = 'Ada perubahan yang belum disimpan';
      stateClass = 'is-dirty';
    }
    for (const [status, text] of statuses) {
      if (!status || !text) continue;
      status.classList.remove('is-dirty', 'is-saving');
      if (stateClass) status.classList.add(stateClass);
      text.textContent = label;
    }
    for (const btn of buttons) {
      btn.disabled = S.saving || !dirty;
      btn.innerHTML = S.saving ? '<span class="btn-spinner" aria-hidden="true"></span>Menyimpan...' : 'Simpan Perubahan';
    }
  }

  function setEditorBusy(busy) {
    document.querySelectorAll('.form-panel input, .form-panel textarea, .form-panel button').forEach((el) => {
      el.disabled = busy;
    });
    const mobileBtn = document.getElementById('saveBtnMobile');
    if (mobileBtn) mobileBtn.disabled = busy;
  }

  function renderPreviewTabs() {
    const wrap = document.getElementById('previewTabs');
    if (!wrap) return;
    const t = TEMPLATES[S.current.template];
    const options = t.pieces.length > 1
      ? [{ id: 'all', label: 'Semua' }].concat(t.pieces.map((id) => ({ id, label: t.pieceLabels[id] })))
      : [];
    wrap.hidden = options.length === 0;
    wrap.innerHTML = options.map((opt) => `<button class="preview-tab" type="button" data-action="piece-tab" data-piece="${opt.id}" aria-pressed="${S.activePiece === opt.id}">${esc(opt.label)}</button>`).join('');
  }

  function updatePreview() {
    const stage = document.getElementById('previewStage');
    if (!stage || !S.current) return;
    const t = TEMPLATES[S.current.template];
    stage.innerHTML = patternSVG(t.key, S.current.measurements, { active: S.activePiece });
    const panel = document.getElementById('previewPanel');
    if (panel) panel.className = `preview-panel t-${t.key}`;
    document.querySelectorAll('.preview-tab').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.piece === S.activePiece));
    });
  }

  function renderEditor() {
    document.getElementById('app').innerHTML = editorHTML();
    document.title = `${S.current.name.trim() || 'Pola tanpa nama'} — Jelujur`;

    document.querySelectorAll('.range').forEach(setRangeFill);

    const nameInput = document.getElementById('nameInput');
    nameInput.addEventListener('input', () => {
      S.current.name = nameInput.value;
      if (nameInput.value.trim()) {
        nameInput.removeAttribute('aria-invalid');
        const err = document.getElementById('nameError');
        if (err) { err.hidden = true; err.textContent = ''; }
      }
      updateEditorTitle();
      updateSaveStatus();
    });

    const notesInput = document.getElementById('notesInput');
    notesInput.addEventListener('input', () => {
      S.current.notes = notesInput.value;
      updateSaveStatus();
    });

    document.querySelectorAll('[data-range]').forEach((range) => {
      range.addEventListener('input', () => {
        if (!S.current) return;
        const key = range.dataset.range;
        const value = Number(range.value);
        S.current.measurements[key] = value;
        const number = document.querySelector(`[data-number="${key}"]`);
        if (number) number.value = fmtInput(value);
        setRangeFill(range);
        clearMeasureError(key);
        updatePreview();
        updateSaveStatus();
      });
    });

    document.querySelectorAll('[data-number]').forEach((number) => {
      number.addEventListener('input', () => {
        if (!S.current) return;
        const key = number.dataset.number;
        const t = TEMPLATES[S.current.template];
        const ms = t.measurements.find((m) => m.key === key);
        if (!ms) return;
        const raw = number.value;
        if (raw === '') return;
        const v = Number(raw);
        if (!Number.isFinite(v)) return;
        const value = clamp(v, ms.min, ms.max);
        S.current.measurements[key] = value;
        const range = document.querySelector(`[data-range="${key}"]`);
        if (range) {
          range.value = fmtInput(value);
          setRangeFill(range);
        }
        clearMeasureError(key);
        updatePreview();
        updateSaveStatus();
      });
      number.addEventListener('blur', () => {
        if (!S.current) return;
        const key = number.dataset.number;
        number.value = fmtInput(S.current.measurements[key]);
      });
    });

    renderPreviewTabs();
    updatePreview();
    updateSaveStatus();
  }

  async function loadEditor(id) {
    const seq = ++loadSeq;
    S.view = 'loading';
    S.editorId = id;
    S.current = null;
    S.saved = null;
    S.saving = false;
    renderLoading();
    try {
      const pattern = await api(`/api/patterns/${encodeURIComponent(id)}`);
      const all = await api('/api/patterns').catch(() => null);
      if (seq !== loadSeq) return;
      if (all) S.patterns = Array.isArray(all) ? all : [];

      const t = TEMPLATES[pattern.template];
      if (!t) throw new Error('Jenis pola pada data ini tidak dikenal.');
      const measurements = mergeDefaults(t, pattern.measurements);
      S.current = {
        id: pattern.id,
        name: pattern.name || '',
        template: pattern.template,
        notes: pattern.notes || '',
        measurements,
        createdAt: pattern.createdAt,
        updatedAt: pattern.updatedAt,
      };
      S.saved = snapshotOf(S.current);
      S.activePiece = t.pieces.length > 1 ? 'all' : t.pieces[0];
      S.view = 'editor';
      renderEditor();
      window.scrollTo(0, 0);
    } catch (err) {
      if (seq !== loadSeq) return;
      S.view = 'editor-error';
      renderEditorError(err.message);
    }
  }

  function resetMeasurements() {
    if (!S.current || S.saving || S.view !== 'editor') return;
    const t = TEMPLATES[S.current.template];
    const changed = t.measurements.some((ms) => S.current.measurements[ms.key] !== ms.default);
    if (!changed) {
      showToast('Ukuran sudah sesuai nilai awal templat.');
      return;
    }
    S.current.measurements = { ...t.defaults };
    t.measurements.forEach((ms) => clearMeasureError(ms.key));
    syncMeasureFields();
    updatePreview();
    updateSaveStatus();
    showToast('Ukuran dikembalikan ke nilai awal. Simpan untuk menerapkan.');
  }

  async function saveCurrent() {
    if (S.view !== 'editor' || !S.current || S.saving) return;
    const p = S.current;
    const t = TEMPLATES[p.template];
    clearAllFieldErrors();

    let firstInvalid = null;
    const name = p.name.trim();
    if (!name) {
      const err = document.getElementById('nameError');
      const input = document.getElementById('nameInput');
      if (err) { err.textContent = 'Nama pola wajib diisi.'; err.hidden = false; }
      if (input) input.setAttribute('aria-invalid', 'true');
      firstInvalid = input;
    }

    for (const ms of t.measurements) {
      const value = Number(p.measurements[ms.key]);
      if (!Number.isFinite(value) || value < ms.min || value > ms.max) {
        const number = document.querySelector(`[data-number="${ms.key}"]`);
        const err = document.getElementById(`err-${ms.key}`);
        const msg = `${ms.label} harus antara ${displayNum(ms.min)} dan ${displayNum(ms.max)} cm.`;
        if (number) number.setAttribute('aria-invalid', 'true');
        if (err) { err.textContent = msg; err.hidden = false; }
        if (!firstInvalid) firstInvalid = number;
      }
    }

    if (firstInvalid) {
      firstInvalid.focus();
      firstInvalid.scrollIntoView({ block: 'center', behavior: 'smooth' });
      showToast('Periksa kembali isian yang ditandai.', 'error');
      return;
    }

    if (!isDirty()) {
      syncEditorFields();
      updateSaveStatus();
      return;
    }

    const payload = {
      name,
      template: p.template,
      notes: p.notes.trim(),
      measurements: Object.fromEntries(t.measurements.map((ms) => [ms.key, Math.round(Number(p.measurements[ms.key]) * 10) / 10])),
    };

    S.saving = true;
    setEditorBusy(true);
    updateSaveStatus();

    try {
      const saved = await api(`/api/patterns/${encodeURIComponent(p.id)}`, { method: 'PUT', body: JSON.stringify(payload) });
      S.current = {
        ...S.current,
        name: saved.name,
        notes: saved.notes || '',
        template: saved.template,
        measurements: mergeDefaults(t, saved.measurements),
        updatedAt: saved.updatedAt,
      };
      S.saved = snapshotOf(S.current);
      S.saving = false;
      setEditorBusy(false);
      syncEditorFields();
      updatePreview();
      updateSaveStatus();
      showToast('Perubahan pola sudah disimpan.');
    } catch (err) {
      S.saving = false;
      setEditorBusy(false);
      updateSaveStatus();
      showToast(err.message, 'error');
    }
  }

  /* ------------------------------------------------------------------ *
   *  Modal: pola baru, hapus, tinggalkan perubahan
   * ------------------------------------------------------------------ */

  function suggestName(templateKey) {
    const base = TEMPLATES[templateKey].name;
    const names = new Set(S.patterns.map((p) => String(p.name).toLowerCase()));
    if (!names.has(base.toLowerCase())) return base;
    for (let i = 2; i < 1000; i += 1) {
      const candidate = `${base} ${i}`;
      if (!names.has(candidate.toLowerCase())) return candidate;
    }
    return `${base} ${Date.now()}`;
  }

  function uniqueCopyName(name) {
    const names = new Set(S.patterns.map((p) => String(p.name).toLowerCase()));
    const maxBase = 80 - ' (Salinan)'.length;
    const base = name.length > maxBase ? name.slice(0, maxBase).trimEnd() : name;
    let candidate = `${base} (Salinan)`;
    for (let i = 2; i < 1000 && names.has(candidate.toLowerCase()); i += 1) {
      const suffix = ` (Salinan ${i})`;
      const head = name.length > 80 - suffix.length ? name.slice(0, 80 - suffix.length).trimEnd() : name;
      candidate = `${head}${suffix}`;
    }
    return candidate;
  }

  function tplOptionHTML(key) {
    const t = TEMPLATES[key];
    const selected = S.modal.template === key;
    return `<button class="tpl-option t-${key}" type="button" role="radio" aria-checked="${selected}" data-action="pick-template" data-template="${key}">
      <span class="tpl-preview">${patternSVG(key, t.defaults, { active: 'all', thumb: true })}<span class="tpl-check">${ICONS.check}</span></span>
      <span class="tpl-name">${esc(t.name)}</span>
      <span class="tpl-desc">${esc(t.description)}</span>
    </button>`;
  }

  function openNewModal() {
    if (S.modal) return;
    const template = 'blus';
    S.modal = { type: 'new', template, name: suggestName(template), nameTouched: false, busy: false };
    lastFocus = document.activeElement;
    const root = document.getElementById('modalRoot');
    root.innerHTML = `
      <div class="modal-backdrop" data-action="close-modal"></div>
      <div class="modal modal--wide" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
        <div class="modal-head">
          <div>
            <p class="eyebrow">Pola baru</p>
            <h2 id="modalTitle">Mulai dari templat</h2>
            <p class="modal-lead">Pilih jenis pola. Ukuran awal bisa Anda ubah kapan pun setelah pola dibuat.</p>
          </div>
          <button class="modal-close" type="button" data-action="close-modal" aria-label="Tutup">${ICONS.close}</button>
        </div>

        <div class="tpl-options" role="radiogroup" aria-label="Jenis pola">
          ${TEMPLATE_KEYS.map(tplOptionHTML).join('')}
        </div>

        <label class="field modal-name-field">
          <span class="field-label">Nama pola</span>
          <input class="text-input" id="newName" data-autofocus="select" type="text" maxlength="80" value="${esc(S.modal.name)}" placeholder="Contoh: Blus Kerja" autocomplete="off">
          <span class="field-hint">Beri nama yang mudah Anda ingat.</span>
        </label>

        <p class="form-error" id="modalError" role="alert" hidden></p>

        <div class="modal-actions">
          <button class="btn btn-ghost" type="button" data-action="close-modal">Batal</button>
          <button class="btn btn-primary" type="button" id="createBtn" data-action="create-pattern">Buat &amp; Mulai Merancang ${ICONS.arrowRight}</button>
        </div>
      </div>`;
    openModalShell();

    const nameInput = document.getElementById('newName');
    nameInput.addEventListener('input', () => {
      if (!S.modal) return;
      S.modal.name = nameInput.value;
      S.modal.nameTouched = true;
      clearModalError();
    });
  }

  function selectModalTemplate(key) {
    if (!S.modal || S.modal.type !== 'new' || S.modal.busy) return;
    if (!TEMPLATES[key]) return;
    S.modal.template = key;
    document.querySelectorAll('.tpl-option').forEach((btn) => {
      btn.setAttribute('aria-checked', String(btn.dataset.template === key));
    });
    if (!S.modal.nameTouched) {
      const next = suggestName(key);
      S.modal.name = next;
      const input = document.getElementById('newName');
      if (input) input.value = next;
    }
    clearModalError();
  }

  async function createPattern() {
    if (!S.modal || S.modal.type !== 'new' || S.modal.busy) return;
    const nameInput = document.getElementById('newName');
    const name = nameInput.value.trim().replace(/\s+/g, ' ');
    if (!name) {
      showModalError('Nama pola wajib diisi.');
      nameInput.focus();
      return;
    }

    S.modal.busy = true;
    setModalBusy(true, 'Membuat pola...');
    try {
      const t = TEMPLATES[S.modal.template];
      const created = await api('/api/patterns', {
        method: 'POST',
        body: JSON.stringify({ name, template: t.key, notes: '', measurements: { ...t.defaults } }),
      });
      closeModal(true);
      await navigateTo(`/pola/${encodeURIComponent(created.id)}`);
      showToast('Pola baru dibuat. Atur ukurannya sesuai kebutuhan.');
    } catch (err) {
      if (S.modal) {
        S.modal.busy = false;
        setModalBusy(false);
        showModalError(err.message);
      }
    }
  }

  function openDeleteModal(id) {
    if (S.modal) return;
    const inEditor = S.view === 'editor' && S.current && S.current.id === id;
    const p = inEditor ? S.current : S.patterns.find((item) => item.id === id);
    if (!p) return;
    S.modal = { type: 'delete', id, name: p.name, busy: false };
    lastFocus = document.activeElement;
    const root = document.getElementById('modalRoot');
    root.innerHTML = `
      <div class="modal-backdrop" data-action="close-modal"></div>
      <div class="modal modal--narrow" role="alertdialog" aria-modal="true" aria-labelledby="modalTitle" aria-describedby="deleteDesc">
        <div class="confirm-icon">${ICONS.trash}</div>
        <h2 id="modalTitle">Hapus pola ini?</h2>
        <p class="modal-lead" id="deleteDesc">Pola <strong>${esc(p.name)}</strong> akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.</p>
        <p class="form-error" id="modalError" role="alert" hidden></p>
        <div class="modal-actions">
          <button class="btn btn-ghost" type="button" data-action="close-modal" data-autofocus>Batal</button>
          <button class="btn btn-danger" type="button" id="confirmDeleteBtn" data-action="confirm-delete">${ICONS.trash} Hapus pola</button>
        </div>
      </div>`;
    openModalShell();
  }

  async function confirmDelete() {
    if (!S.modal || S.modal.type !== 'delete' || S.modal.busy) return;
    const { id, name } = S.modal;
    S.modal.busy = true;
    setModalBusy(true, 'Menghapus...');
    try {
      await api(`/api/patterns/${encodeURIComponent(id)}`, { method: 'DELETE' });
      const wasEditor = S.view === 'editor' && S.current && S.current.id === id;
      closeModal(true);
      showToast(`Pola "${name}" sudah dihapus.`);
      if (wasEditor) {
        await navigateTo('/');
      } else {
        await loadList();
      }
    } catch (err) {
      if (S.modal) {
        S.modal.busy = false;
        setModalBusy(false);
        showModalError(err.message);
      }
    }
  }

  async function duplicatePattern(id) {
    if (S.duplicating) return;
    const p = S.patterns.find((item) => item.id === id);
    if (!p) return;
    S.duplicating = id;
    try {
      const name = uniqueCopyName(p.name);
      await api('/api/patterns', {
        method: 'POST',
        body: JSON.stringify({ name, template: p.template, notes: p.notes || '', measurements: p.measurements }),
      });
      S.duplicating = null;
      await loadList();
      showToast(`"${name}" ditambahkan ke daftar.`);
    } catch (err) {
      S.duplicating = null;
      showToast(err.message, 'error');
    }
  }

  function openLeaveModal(onConfirm) {
    if (S.modal) return;
    S.modal = { type: 'leave', busy: false };
    S.pendingLeave = onConfirm;
    lastFocus = document.activeElement;
    const root = document.getElementById('modalRoot');
    root.innerHTML = `
      <div class="modal-backdrop" data-action="close-modal"></div>
      <div class="modal modal--narrow" role="alertdialog" aria-modal="true" aria-labelledby="modalTitle" aria-describedby="leaveDesc">
        <div class="confirm-icon confirm-icon--amber">${ICONS.warning}</div>
        <h2 id="modalTitle">Tinggalkan perubahan?</h2>
        <p class="modal-lead" id="leaveDesc">Ada perubahan yang belum disimpan. Jika Anda pergi sekarang, perubahan itu akan hilang.</p>
        <div class="modal-actions">
          <button class="btn btn-ghost" type="button" data-action="close-modal" data-autofocus>Batal</button>
          <button class="btn btn-danger" type="button" data-action="confirm-leave">Tinggalkan</button>
        </div>
      </div>`;
    openModalShell();
  }

  function confirmLeave() {
    if (!S.modal || S.modal.type !== 'leave') return;
    const next = S.pendingLeave;
    closeModal(true);
    if (typeof next === 'function') next();
  }

  /* ------------------------------------------------------------------ *
   *  Navigasi dan events
   * ------------------------------------------------------------------ */

  function parseRoute() {
    const match = location.pathname.match(/^\/pola\/([^/]+)\/?$/);
    if (match) {
      try { return { name: 'editor', id: decodeURIComponent(match[1]) }; } catch (err) { return { name: 'list' }; }
    }
    return { name: 'list' };
  }

  async function resolveRoute() {
    const route = parseRoute();
    if (route.name === 'editor') {
      await loadEditor(route.id);
      return;
    }
    if (location.pathname !== '/') history.replaceState({}, '', '/');
    await loadList();
  }

  async function navigateTo(path) {
    if (location.pathname !== path) history.pushState({}, '', path);
    await resolveRoute();
  }

  async function handleHome() {
    if (S.view === 'editor') {
      if (isDirty()) {
        openLeaveModal(() => { navigateTo('/'); });
        return;
      }
      await navigateTo('/');
      return;
    }
    if (S.view === 'list') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (S.view === 'list-error' || S.view === 'editor-error') {
      await navigateTo('/');
      return;
    }
    if (location.pathname !== '/') {
      history.replaceState({}, '', '/');
      await loadList();
    }
  }

  function onPopState() {
    if (S.view === 'editor' && S.current && isDirty()) {
      const editorPath = `/pola/${encodeURIComponent(S.current.id)}`;
      const target = location.pathname === editorPath ? '/' : location.pathname;
      history.pushState({}, '', editorPath);
      if (S.modal && S.modal.type === 'leave') return;
      openLeaveModal(async () => {
        history.replaceState({}, '', target || '/');
        await resolveRoute();
      });
      return;
    }
    resolveRoute();
  }

  function onDocumentClick(e) {
    const actionEl = e.target.closest('[data-action]');
    if (actionEl) {
      if (actionEl.tagName === 'A') e.preventDefault();
      const action = actionEl.dataset.action;
      switch (action) {
        case 'home':
        case 'back':
          handleHome();
          break;
        case 'new':
          openNewModal();
          break;
        case 'filter':
          S.filter = actionEl.dataset.filter || 'semua';
          renderChips();
          renderGrid();
          break;
        case 'clear-filter': {
          S.filter = 'semua';
          S.query = '';
          const input = document.getElementById('searchInput');
          if (input) input.value = '';
          renderChips();
          renderGrid();
          break;
        }
        case 'duplicate':
          duplicatePattern(actionEl.dataset.id);
          break;
        case 'delete':
          openDeleteModal(actionEl.dataset.id);
          break;
        case 'delete-current':
          if (S.current) openDeleteModal(S.current.id);
          break;
        case 'close-modal':
          if (S.modal && S.modal.busy) break;
          closeModal();
          break;
        case 'pick-template':
          selectModalTemplate(actionEl.dataset.template);
          break;
        case 'create-pattern':
          createPattern();
          break;
        case 'confirm-delete':
          confirmDelete();
          break;
        case 'confirm-leave':
          confirmLeave();
          break;
        case 'save':
          saveCurrent();
          break;
        case 'reset-measure':
          resetMeasurements();
          break;
        case 'piece-tab':
          if (S.current) {
            S.activePiece = actionEl.dataset.piece || 'all';
            updatePreview();
          }
          break;
        case 'retry-list':
          loadList();
          break;
        default:
          break;
      }
      return;
    }

    const link = e.target.closest('a[data-link]');
    if (link && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      navigateTo(link.getAttribute('href'));
    }
  }

  function onKeyDown(e) {
    if (S.modal) {
      if (e.key === 'Escape') {
        if (!S.modal.busy) closeModal();
        return;
      }
      if (e.key === 'Tab') trapFocus(e);
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's' && S.view === 'editor') {
      e.preventDefault();
      saveCurrent();
    }
  }

  function init() {
    document.addEventListener('click', onDocumentClick);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('popstate', onPopState);
    window.addEventListener('beforeunload', (e) => {
      if (isDirty()) {
        e.preventDefault();
        e.returnValue = '';
      }
    });
    resolveRoute();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
