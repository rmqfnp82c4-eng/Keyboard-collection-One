(() => {
  const DATA = window.COLLECTION || { keyboards: [], keycaps: [] };
  const ALL = DATA.keyboards.slice();
  const $ = (id) => document.getElementById(id);
  const flow = $('flow'), stage = $('stage');

  const STATUS = { built: 'Собрана', gb: 'Групбай' };
  const plural = (n, f) => {
    const m10 = n % 10, m100 = n % 100;
    const w = m10 === 1 && m100 !== 11 ? f[0] : m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? f[1] : f[2];
    return `${n} ${w}`;
  };
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hue = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 360; };

  // ---------- state ----------
  let list = ALL.slice();
  let pos = 0;          // float position while dragging
  let cur = 0;          // integer index
  let flippedId = null;
  const filters = { status: 'all', format: 'all', q: '' };

  // ---------- status bar ----------
  (() => {
    const built = ALL.filter((k) => k.status === 'built').length;
    const gb = ALL.length - built;
    const kc = DATA.keycaps;
    const owned = kc.filter((k) => k.status !== 'gb').length;
    $('statusbar').innerHTML =
      `<span><b>${plural(ALL.length, ['клавиатура', 'клавиатуры', 'клавиатур'])}</b></span>` +
      `<span>${built} собрано · ${gb} в ГБ</span>` +
      `<span><b>${plural(kc.length, ['сет', 'сета', 'сетов'])} GMK</b> · ${owned} на руках · ${kc.length - owned} в ГБ</span>`;
  })();

  // ---------- format chips ----------
  (() => {
    const order = ['40%', '60%', '60% ISO', '65%', '70%', '75%', 'TKL', 'FRL TKL', '100%', 'Ergo/Alice', 'Ortho'];
    const fmts = [...new Set(ALL.map((k) => k.format).filter(Boolean))]
      .sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99));
    const seg = $('formatSeg');
    seg.innerHTML = `<button data-format="all" class="on">Все форматы</button>` +
      fmts.map((f) => `<button data-format="${esc(f)}">${esc(f)}</button>`).join('');
    seg.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      seg.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
      filters.format = b.dataset.format; apply();
    });
  })();
  $('statusSeg').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    $('statusSeg').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
    filters.status = b.dataset.status; apply();
  });
  let qTimer;
  $('search').addEventListener('input', (e) => {
    clearTimeout(qTimer);
    qTimer = setTimeout(() => { filters.q = e.target.value.trim().toLowerCase(); apply(); }, 120);
  });

  // ---------- build DOM ----------
  function sleeveHTML(k) {
    const h = hue(k.name);
    return `<div class="sleeve" style="--sleeve: linear-gradient(140deg, hsl(${h} 38% 30%), hsl(${(h + 40) % 360} 30% 12%))">
      <div class="sleeve-kicker">${esc(k.format || 'Custom')}</div>
      <div class="sleeve-name">${esc(k.name)}</div>
      <div class="sleeve-foot"><span>H2O Collection</span><span class="sleeve-stamp">${k.status === 'gb' ? 'GROUP BUY' : 'NO PHOTO'}</span></div>
    </div>`;
  }
  function backHTML(k) {
    const rows = [
      ['Клавиатура', k.name],
      ['Цвет', k.color],
      ['Кейкапы', k.keycaps],
      ['Свитчи', k.switchType],
      ['Формат', k.format],
      ['Статус', STATUS[k.status] || k.status],
    ];
    const n = k.photos.length;
    return `<div class="back-head"><div class="back-title">${esc(k.name)}</div><div class="back-cat">H2O · №${String(k.id).padStart(3, '0')}</div></div>
      <ol class="tracks">${rows.map((r, i) => `<li><span class="n">${i + 1}.</span><span class="k">${r[0]}</span><span class="v">${esc(r[1] || '—')}</span></li>`).join('')}</ol>
      <div class="back-foot"><small>${n ? plural(n, ['фотография', 'фотографии', 'фотографий']) : 'Фото пока нет'}</small>
      <button class="aqua-btn" data-gallery="${k.id}" ${n ? '' : 'disabled'}>Смотреть фото</button></div>`;
  }
  const nodes = new Map();
  ALL.forEach((k) => {
    const el = document.createElement('div');
    el.className = 'item';
    el.dataset.id = k.id;
    const front = k.cover
      ? `<img src="${esc(k.cover)}" alt="${esc(k.name)}" loading="lazy" decoding="async" draggable="false">`
      : sleeveHTML(k);
    el.innerHTML = `<div class="card"><div class="face front">${front}</div><div class="face back">${backHTML(k)}</div></div>
      <div class="reflect">${k.cover ? `<img src="${esc(k.cover)}" alt="" loading="lazy" decoding="async" draggable="false">` : sleeveHTML(k)}</div>`;
    nodes.set(k.id, el);
    flow.appendChild(el);
  });

  // ---------- layout ----------
  function coverW() { return nodes.values().next().value?.offsetWidth || 420; }
  function layout(p, animate = true) {
    const W = coverW();
    const side = W * 0.64, step = W * 0.21, depth = W * 0.62, ang = 72;
    const visible = new Set(list.map((k) => k.id));
    nodes.forEach((el) => { if (!visible.has(+el.dataset.id)) { el.style.visibility = 'hidden'; el.style.opacity = 0; } });
    list.forEach((k, i) => {
      const el = nodes.get(k.id);
      const d = i - p, a = Math.abs(d), s = Math.sign(d);
      let x, z, r;
      if (a < 1) { x = d * side; z = -a * depth; r = -d * ang; }
      else { x = s * (side + (a - 1) * step); z = -depth; r = -s * ang; }
      el.style.transition = animate ? '' : 'none';
      el.style.transform = `translate3d(${x}px,0,${z}px) rotateY(${r}deg)`;
      el.style.zIndex = String(500 - Math.round(a * 10));
      const hide = a > 10;
      el.style.visibility = hide ? 'hidden' : 'visible';
      el.style.opacity = hide ? 0 : a > 7 ? Math.max(0, 1 - (a - 7) / 3) : 1;
      if (flippedId === k.id && Math.round(p) !== i) { el.classList.remove('flipped'); flippedId = null; }
    });
  }

  function updateInfo() {
    const k = list[cur];
    const total = list.length;
    $('empty').hidden = total > 0;
    $('caption').style.visibility = total ? 'visible' : 'hidden';
    $('scroller').style.visibility = total > 1 ? 'visible' : 'hidden';
    $('lcdPos').textContent = total ? cur + 1 : 0;
    $('lcdTotal').textContent = total;
    $('lcdBar').style.width = total ? `${((cur + 1) / total) * 100}%` : '0';
    if (!k) { $('lcdTitle').textContent = 'H2O · Keyboard Collection'; $('lcdSub').innerHTML = '&nbsp;'; return; }
    $('lcdTitle').textContent = k.name;
    $('lcdSub').textContent = [k.keycaps, k.switchType].filter(Boolean).join(' — ') || (STATUS[k.status] || '');
    $('capTitle').textContent = k.name;
    const bits = [k.keycaps, k.switchType].filter(Boolean).map((x) => `<b>${esc(x)}</b>`);
    const meta = [k.format, STATUS[k.status]].filter(Boolean).join(' · ');
    $('capSub').innerHTML = (bits.length ? bits.join(' · ') + '<br>' : '') + esc(meta);
    const tw = $('scTrack').clientWidth, th = $('scThumb').offsetWidth;
    const thumbW = Math.max(34, Math.min(tw * 0.22, tw / Math.max(total, 1) * 4));
    $('scThumb').style.width = `${thumbW}px`;
    $('scThumb').style.left = `${total > 1 ? (cur / (total - 1)) * (tw - thumbW) : 0}px`;
    try { history.replaceState(null, '', `#${k.id}`); } catch (_) {}
  }

  function go(i, animate = true) {
    if (!list.length) { updateInfo(); return; }
    cur = Math.max(0, Math.min(list.length - 1, Math.round(i)));
    pos = cur;
    layout(pos, animate);
    updateInfo();
  }

  function apply() {
    const keepId = list[cur]?.id;
    list = ALL.filter((k) =>
      (filters.status === 'all' || k.status === filters.status) &&
      (filters.format === 'all' || k.format === filters.format) &&
      (!filters.q || [k.name, k.keycaps, k.switchType, k.color, k.format].filter(Boolean).join(' ').toLowerCase().includes(filters.q)));
    if (flippedId) { nodes.get(flippedId)?.classList.remove('flipped'); flippedId = null; }
    const idx = list.findIndex((k) => k.id === keepId);
    go(idx >= 0 ? idx : Math.min(cur, Math.max(0, Math.floor((list.length - 1) / 2))), true);
  }

  function flip() {
    const k = list[cur]; if (!k) return;
    const el = nodes.get(k.id);
    if (flippedId && flippedId !== k.id) nodes.get(flippedId)?.classList.remove('flipped');
    el.classList.toggle('flipped');
    flippedId = el.classList.contains('flipped') ? k.id : null;
  }

  // ---------- input ----------
  $('prevBtn').onclick = () => go(cur - 1);
  $('nextBtn').onclick = () => go(cur + 1);
  $('scPrev').onclick = () => go(cur - 1);
  $('scNext').onclick = () => go(cur + 1);
  $('flipBtn').onclick = flip;

  document.addEventListener('keydown', (e) => {
    if (!$('hud').hidden) {
      if (e.key === 'Escape') closeHud();
      else if (e.key === 'ArrowLeft') hudGo(hudIdx - 1);
      else if (e.key === 'ArrowRight') hudGo(hudIdx + 1);
      return;
    }
    if (e.target.tagName === 'INPUT') { if (e.key === 'Escape' || e.key === 'Enter') e.target.blur(); return; }
    if (e.key === 'ArrowLeft') { go(cur - 1); e.preventDefault(); }
    else if (e.key === 'ArrowRight') { go(cur + 1); e.preventDefault(); }
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(list.length - 1);
    else if (e.key === 'Enter' || e.key === ' ') { flip(); e.preventDefault(); }
    else if (e.key.toLowerCase() === 'g' || e.key.toLowerCase() === 'п') { const k = list[cur]; if (k?.photos.length) openHud(k, 0); }
  });

  let wheelAcc = 0, wheelT;
  stage.addEventListener('wheel', (e) => {
    if (e.target.closest('.scroller')) return;
    e.preventDefault();
    wheelAcc += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    const th = 50;
    while (Math.abs(wheelAcc) >= th) { go(cur + Math.sign(wheelAcc)); wheelAcc -= Math.sign(wheelAcc) * th; }
    clearTimeout(wheelT); wheelT = setTimeout(() => (wheelAcc = 0), 160);
  }, { passive: false });

  // drag / swipe on the flow
  let drag = null;
  flow.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.target.closest('.aqua-btn')) return;
    drag = { x: e.clientX, start: pos, moved: false, id: e.pointerId };
  });
  window.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) > 6) { drag.moved = true; flow.setPointerCapture?.(drag.id); }
    if (drag.moved && list.length) {
      const W = coverW() * 0.42;
      pos = Math.max(-0.4, Math.min(list.length - 0.6, drag.start - dx / W));
      layout(pos, false);
    }
  });
  window.addEventListener('pointerup', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    if (d.moved) { go(Math.round(pos)); return; }
    const item = e.target.closest('.item');
    if (!item) return;
    const idx = list.findIndex((k) => k.id === +item.dataset.id);
    if (idx === cur) flip(); else if (idx >= 0) go(idx);
  });

  flow.addEventListener('click', (e) => {
    const b = e.target.closest('.aqua-btn');
    if (b && !b.disabled) { e.stopPropagation(); const k = ALL.find((x) => x.id === +b.dataset.gallery); openHud(k, 0); }
  });
  flow.addEventListener('pointerup', (e) => { if (e.target.closest('.aqua-btn')) e.stopPropagation(); }, true);

  // scrollbar track
  const track = $('scTrack');
  function trackTo(clientX) {
    const r = track.getBoundingClientRect();
    const t = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
    go(t * (list.length - 1));
  }
  track.addEventListener('pointerdown', (e) => {
    track.setPointerCapture(e.pointerId); track.classList.add('dragging'); trackTo(e.clientX);
    const mv = (ev) => trackTo(ev.clientX);
    const up = () => { track.classList.remove('dragging'); track.removeEventListener('pointermove', mv); track.removeEventListener('pointerup', up); };
    track.addEventListener('pointermove', mv); track.addEventListener('pointerup', up);
  });

  window.addEventListener('resize', () => { layout(pos, false); updateInfo(); });

  // ---------- HUD gallery ----------
  let hudK = null, hudIdx = 0;
  function openHud(k, i) {
    hudK = k; $('hud').hidden = false;
    $('hudTitle').textContent = k.name;
    $('hudStrip').innerHTML = k.photos.map((p, j) => `<button data-i="${j}" aria-label="Фото ${j + 1}"><img src="${esc(p)}" alt="" loading="lazy"></button>`).join('');
    hudGo(i);
    $('hudClose').focus();
  }
  function hudGo(i) {
    if (!hudK) return;
    const n = hudK.photos.length;
    hudIdx = (i + n) % n;
    $('hudImg').src = hudK.photos[hudIdx];
    $('hudImg').alt = `${hudK.name} — фото ${hudIdx + 1}`;
    $('hudCount').textContent = `${hudIdx + 1} / ${n}`;
    $('hudStrip').querySelectorAll('button').forEach((b, j) => b.classList.toggle('on', j === hudIdx));
    $('hudStrip').children[hudIdx]?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    const multi = n > 1;
    $('hudPrev').style.display = $('hudNext').style.display = multi ? '' : 'none';
  }
  function closeHud() { $('hud').hidden = true; hudK = null; $('hudImg').removeAttribute('src'); flow.focus(); }
  $('hudClose').onclick = closeHud;
  $('hudPrev').onclick = () => hudGo(hudIdx - 1);
  $('hudNext').onclick = () => hudGo(hudIdx + 1);
  $('hudStrip').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) hudGo(+b.dataset.i); });
  $('hud').addEventListener('click', (e) => { if (e.target === $('hud')) closeHud(); });
  let hx = null;
  $('hudImg').addEventListener('pointerdown', (e) => (hx = e.clientX));
  $('hudImg').addEventListener('pointerup', (e) => { if (hx != null && Math.abs(e.clientX - hx) > 40) hudGo(hudIdx + (e.clientX < hx ? 1 : -1)); hx = null; });
  $('hudImg').draggable = false;

  // ---------- start ----------
  const fromHash = +location.hash.slice(1);
  const startIdx = list.findIndex((k) => k.id === fromHash);
  go(startIdx >= 0 ? startIdx : Math.floor(list.length / 2), false);
  requestAnimationFrame(() => flow.focus({ preventScroll: true }));
})();
