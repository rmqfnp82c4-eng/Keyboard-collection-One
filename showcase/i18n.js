// Языки витрины: ru / en / zh / ko. Выбор общий с каталогом (localStorage "keebtracker-locale").
(() => {
  const LANGS = [['ru', 'RU'], ['en', 'EN'], ['zh', '中文'], ['ko', '한국어']];
  const KEY = 'keebtracker-locale';
  const D = {
    title: { ru: 'H2O — Keyboard Collection · Cover Flow', en: 'H2O — Keyboard Collection · Cover Flow', zh: 'H2O — 键盘收藏 · Cover Flow', ko: 'H2O — 키보드 컬렉션 · Cover Flow' },
    desc: { ru: 'Коллекция кастомных механических клавиатур H2O в стиле Cover Flow', en: 'H2O’s custom mechanical keyboard collection in Cover Flow style', zh: 'H2O 的客制化机械键盘收藏 · Cover Flow 风格', ko: 'H2O의 커스텀 기계식 키보드 컬렉션 · Cover Flow 스타일' },
    nav: { ru: 'Навигация', en: 'Navigation', zh: '导航', ko: '탐색' },
    prev: { ru: 'Предыдущая', en: 'Previous', zh: '上一个', ko: '이전' },
    next: { ru: 'Следующая', en: 'Next', zh: '下一个', ko: '다음' },
    flip: { ru: 'Перевернуть', en: 'Flip', zh: '翻转', ko: '뒤집기' },
    search: { ru: 'Поиск', en: 'Search', zh: '搜索', ko: '검색' },
    searchAria: { ru: 'Поиск по коллекции', en: 'Search the collection', zh: '搜索收藏', ko: '컬렉션 검색' },
    filters: { ru: 'Фильтры', en: 'Filters', zh: '筛选', ko: '필터' },
    shelf: { ru: 'Полка', en: 'Shelf', zh: '分类', ko: '분류' },
    keyboards: { ru: 'Клавиатуры', en: 'Keyboards', zh: '键盘', ko: '키보드' },
    gmkSets: { ru: 'Сеты GMK', en: 'GMK sets', zh: 'GMK 键帽', ko: 'GMK 키캡' },
    catalog: { ru: 'Каталог', en: 'Catalog', zh: '目录', ko: '카탈로그' },
    flowAria: { ru: 'Обложки коллекции. Стрелки — листать, Enter — перевернуть', en: 'Collection covers. Arrows to browse, Enter to flip', zh: '收藏封面。方向键浏览，Enter 翻转', ko: '컬렉션 커버. 화살표로 넘기고 Enter로 뒤집기' },
    empty: { ru: 'Ничего не найдено', en: 'Nothing found', zh: '未找到结果', ko: '결과 없음' },
    back: { ru: 'Назад', en: 'Back', zh: '后退', ko: '뒤로' },
    fwd: { ru: 'Вперёд', en: 'Forward', zh: '前进', ko: '앞으로' },
    close: { ru: 'Закрыть', en: 'Close', zh: '关闭', ko: '닫기' },
    prevPhoto: { ru: 'Предыдущее фото', en: 'Previous photo', zh: '上一张', ko: '이전 사진' },
    nextPhoto: { ru: 'Следующее фото', en: 'Next photo', zh: '下一张', ko: '다음 사진' },
    lang: { ru: 'Язык', en: 'Language', zh: '语言', ko: '언어' },

    st_built: { ru: 'Собрана', en: 'Built', zh: '已组装', ko: '조립 완료' },
    st_gb: { ru: 'Групбай', en: 'Group buy', zh: '团购中', ko: '공구 중' },
    st_on_keyboard: { ru: 'На клавиатуре', en: 'On a keyboard', zh: '已上键盘', ko: '키보드에 장착' },
    st_in_box: { ru: 'В коробке', en: 'In box', zh: '未拆封', ko: '박스 보관' },
    f_all: { ru: 'Все', en: 'All', zh: '全部', ko: '전체' },
    f_built: { ru: 'Собраны', en: 'Built', zh: '已组装', ko: '조립 완료' },
    f_gb: { ru: 'ГБ', en: 'GB', zh: '团购', ko: '공구' },
    f_on_keyboard: { ru: 'На клавиатуре', en: 'On keyboard', zh: '已上键盘', ko: '장착' },
    f_in_box: { ru: 'В коробке', en: 'In box', zh: '未拆封', ko: '박스' },
    allFormats: { ru: 'Все форматы', en: 'All layouts', zh: '全部配列', ko: '전체 배열' },

    t_keyboard: { ru: 'Клавиатура', en: 'Keyboard', zh: '键盘', ko: '키보드' },
    t_color: { ru: 'Цвет', en: 'Color', zh: '颜色', ko: '색상' },
    t_keycaps: { ru: 'Кейкапы', en: 'Keycaps', zh: '键帽', ko: '키캡' },
    t_switches: { ru: 'Свитчи', en: 'Switches', zh: '轴体', ko: '스위치' },
    t_format: { ru: 'Формат', en: 'Layout', zh: '配列', ko: '배열' },
    t_status: { ru: 'Статус', en: 'Status', zh: '状态', ko: '상태' },
    t_set: { ru: 'Сет', en: 'Set', zh: '套装', ko: '세트' },
    t_profile: { ru: 'Профиль', en: 'Profile', zh: '高度', ko: '프로파일' },
    t_material: { ru: 'Материал', en: 'Material', zh: '材质', ko: '재질' },
    t_on: { ru: 'Стоит на', en: 'Mounted on', zh: '装在', ko: '장착 키보드' },
    onKb: { ru: 'на {x}', en: 'on {x}', zh: '装在 {x}', ko: '{x}에 장착' },
    renderBy: { ru: 'рендер: {x}', en: 'render: {x}', zh: '渲染图：{x}', ko: '렌더: {x}' },
    profile_cherry: { ru: 'Cherry profile', en: 'Cherry profile', zh: 'Cherry 高度', ko: '체리 프로파일' },
    profile_mtnu: { ru: 'MTNU profile', en: 'MTNU profile', zh: 'MTNU 高度', ko: 'MTNU 프로파일' },

    boxFrom: { ru: 'Коробка: {x}', en: 'Box: {x}', zh: '包装盒：{x}', ko: '박스: {x}' },
    boxDrawn: { ru: 'Коробка нарисована в цветах сета', en: 'Box illustrated in the set’s colors', zh: '包装盒为按套装配色绘制的示意图', ko: '세트 색상으로 그린 박스 일러스트' },
    renderNotMine: { ru: 'Рендер, не моё фото: {x}', en: 'Render, not my photo: {x}', zh: '渲染图，非本人拍摄：{x}', ko: '렌더 이미지, 직접 찍은 사진 아님: {x}' },
    officialRender: { ru: 'Официальный рендер', en: 'Official render', zh: '官方渲染图', ko: '공식 렌더' },
    noPhoto: { ru: 'Фото пока нет', en: 'No photos yet', zh: '暂无照片', ko: '아직 사진 없음' },
    viewRender: { ru: 'Смотреть рендер', en: 'View render', zh: '查看渲染图', ko: '렌더 보기' },
    viewPhotos: { ru: 'Смотреть фото', en: 'View photos', zh: '查看照片', ko: '사진 보기' },
    photoN: { ru: 'Фото {n}', en: 'Photo {n}', zh: '照片 {n}', ko: '사진 {n}' },
    photoOf: { ru: '{x} — фото {n}', en: '{x} — photo {n}', zh: '{x} — 照片 {n}', ko: '{x} — 사진 {n}' },

    sb_built: { ru: '{b} собрано · {g} в ГБ', en: '{b} built · {g} in GB', zh: '已组装 {b} · 团购中 {g}', ko: '조립 {b} · 공구 {g}' },
    sb_owned: { ru: '{o} на руках · {g} в ГБ', en: '{o} in hand · {g} in GB', zh: '到手 {o} · 团购中 {g}', ko: '보유 {o} · 공구 {g}' },
  };
  // Множественное число: ru — три формы, en — две, zh/ko — счётное слово без форм.
  const P = {
    kb: { ru: ['клавиатура', 'клавиатуры', 'клавиатур'], en: ['keyboard', 'keyboards'], zh: '{n} 把键盘', ko: '키보드 {n}대' },
    set: { ru: ['сет GMK', 'сета GMK', 'сетов GMK'], en: ['GMK set', 'GMK sets'], zh: '{n} 套 GMK 键帽', ko: 'GMK 키캡 {n}세트' },
    photo: { ru: ['фотография', 'фотографии', 'фотографий'], en: ['photo', 'photos'], zh: '{n} 张照片', ko: '사진 {n}장' },
  };

  const q = new URLSearchParams(location.search).get('lang');
  let lang = null;
  try { lang = q || localStorage.getItem(KEY); } catch {}
  if (!LANGS.some(([c]) => c === lang)) lang = 'ru';
  if (q) try { localStorage.setItem(KEY, lang); } catch {}

  const t = (k, p) => {
    let s = (D[k] && (D[k][lang] ?? D[k].en)) ?? k;
    if (p) for (const [a, v] of Object.entries(p)) s = s.replace(`{${a}}`, v);
    return s;
  };
  const n = (k, c) => {
    const f = P[k][lang] ?? P[k].en;
    if (typeof f === 'string') return f.replace('{n}', c);
    if (f.length === 2) return `${c} ${c === 1 ? f[0] : f[1]}`;
    const m10 = c % 10, m100 = c % 100;
    return `${c} ${m10 === 1 && m100 !== 11 ? f[0] : m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? f[1] : f[2]}`;
  };
  const set = (c) => { try { localStorage.setItem(KEY, c); } catch {} location.reload(); };

  window.I18N = { lang, t, n, LANGS, set };

  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
  const apply = () => {
    document.title = t('title');
    document.querySelector('meta[name=description]')?.setAttribute('content', t('desc'));
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
      el.dataset.i18nAttr.split(';').forEach((pair) => { const [a, k] = pair.split(':'); el.setAttribute(a, t(k)); });
    });
    const box = document.getElementById('langSeg');
    if (box) {
      box.setAttribute('aria-label', t('lang'));
      box.innerHTML = LANGS.map(([c, l]) => `<button type="button" data-lang="${c}" lang="${c}" class="${c === lang ? 'on' : ''}" aria-pressed="${c === lang}">${l}</button>`).join('');
      box.addEventListener('click', (e) => { const b = e.target.closest('button[data-lang]'); if (b && b.dataset.lang !== lang) set(b.dataset.lang); });
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
})();
