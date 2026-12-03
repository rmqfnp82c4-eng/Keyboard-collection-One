import { createContext, useContext, useState, useCallback, useEffect, useMemo, type ReactNode } from "react";

export type Locale = "ru" | "en" | "zh" | "ko";

export const LOCALES: { code: Locale; label: string; name: string }[] = [
  { code: "ru", label: "RU", name: "Русский" },
  { code: "en", label: "EN", name: "English" },
  { code: "zh", label: "中文", name: "简体中文" },
  { code: "ko", label: "한국어", name: "한국어" },
];

const HTML_LANG: Record<Locale, string> = { ru: "ru", en: "en", zh: "zh-CN", ko: "ko" };
const isLocale = (v: unknown): v is Locale => v === "ru" || v === "en" || v === "zh" || v === "ko";


const translations = {
  // ── Navigation ──
  "nav.dashboard": { en: "Dashboard", ru: "Дашборд", zh: "仪表盘", ko: "대시보드" },
  "nav.collection": { en: "Collection", ru: "Коллекция", zh: "收藏", ko: "컬렉션" },
  "nav.keebOfDay": { en: "Keeb of the Day", ru: "Борда дня", zh: "今日键盘", ko: "오늘의 키보드" },
  "nav.stats": { en: "Stats", ru: "Статистика", zh: "统计", ko: "통계" },

  // ── Dashboard ──
  "dash.title": { en: "Dashboard", ru: "Дашборд", zh: "仪表盘", ko: "대시보드" },
  "dash.subtitle": {
    en: "{kb} keyboards · {kc} keycap sets · {sw} switches",
    ru: "{kb} клавиатур · {kc} наборов кейкапов · {sw} свитчей",
    zh: "{kb} 把键盘 · {kc} 套键帽 · {sw} 款轴体",
    ko: "키보드 {kb}대 · 키캡 {kc}세트 · 스위치 {sw}종",
  },
  "dash.keyboards": { en: "Keyboards", ru: "Клавиатуры", zh: "键盘", ko: "키보드" },
  "dash.gmkSets": { en: "GMK Sets", ru: "GMK наборы", zh: "GMK 键帽", ko: "GMK 키캡" },
  "dash.switches": { en: "Switches", ru: "Свитчи", zh: "轴体", ko: "스위치" },
  "dash.needRotation": { en: "Need Rotation", ru: "Пора в ротацию", zh: "待轮换", ko: "로테이션 필요" },
  "dash.built": { en: "built", ru: "собрано", zh: "已组装", ko: "조립 완료" },
  "dash.gb": { en: "GB", ru: "ГБ", zh: "团购中", ko: "공구 중" },
  "dash.onBoard": { en: "on board", ru: "на борде", zh: "在用", ko: "장착 중" },
  "dash.inBox": { en: "in box", ru: "в коробке", zh: "在盒", ko: "보관 중" },
  "dash.brands": { en: "brands", ru: "брендов", zh: "个品牌", ko: "개 브랜드" },
  "dash.neverTracked": { en: "never been tracked", ru: "ещё не отслеживались", zh: "从未记录", ko: "기록 없음" },
  "dash.keyboardOfDay": { en: "Keyboard of the Day", ru: "Клавиатура дня", zh: "今日键盘", ko: "오늘의 키보드" },
  "dash.useToday": { en: "Use Today", ru: "Использовать", zh: "今天就用它", ko: "오늘 사용" },
  "dash.reroll": { en: "Reroll", ru: "Перевыбрать", zh: "重新抽取", ko: "다시 뽑기" },
  "dash.mostUsedKeycaps": { en: "Most Used Keycaps", ru: "Популярные кейкапы", zh: "最常用键帽", ko: "가장 많이 쓴 키캡" },
  "dash.mostUsedSwitches": { en: "Most Used Switches", ru: "Популярные свитчи", zh: "最常用轴体", ko: "가장 많이 쓴 스위치" },
  "dash.needsRotation": { en: "Needs Rotation — Never Tracked", ru: "Пора в ротацию — не использовались", zh: "待轮换 — 从未使用", ko: "로테이션 필요 — 사용 기록 없음" },
  "dash.viewAll": { en: "View All", ru: "Все", zh: "查看全部", ko: "전체 보기" },
  "dash.board": { en: "board", ru: "борда", zh: "把", ko: "대" },
  "dash.boards": { en: "boards", ru: "борд", zh: "把", ko: "대" },

  // ── Collection ──
  "coll.title": { en: "Collection", ru: "Коллекция", zh: "收藏", ko: "컬렉션" },
  "coll.keyboards": { en: "keyboards", ru: "клавиатур", zh: "把键盘", ko: "대의 키보드" },
  "coll.searchPlaceholder": { en: "Search by name, keycaps, switch...", ru: "Поиск по названию, кейкапам, свитчам...", zh: "按名称、键帽、轴体搜索…", ko: "이름, 키캡, 스위치로 검색..." },
  "coll.all": { en: "All", ru: "Все", zh: "全部", ko: "전체" },
  "coll.built": { en: "Built", ru: "Собранные", zh: "已组装", ko: "조립 완료" },
  "coll.groupBuy": { en: "Group Buy", ru: "Групбай", zh: "团购", ko: "공구" },
  "coll.unused": { en: "Unused", ru: "Не использ.", zh: "未使用", ko: "미사용" },
  "coll.caps": { en: "Caps", ru: "Кепы", zh: "键帽", ko: "키캡" },
  "coll.switch": { en: "Switch", ru: "Свитч", zh: "轴体", ko: "스위치" },
  "coll.used": { en: "Used", ru: "Исп.", zh: "上次使用", ko: "최근 사용" },
  "coll.neverTracked": { en: "Never tracked", ru: "Не отслеж.", zh: "从未记录", ko: "기록 없음" },
  "coll.use": { en: "Use", ru: "Исп.", zh: "使用", ko: "사용" },
  "coll.noKeyboards": { en: "No keyboards found", ru: "Клавиатуры не найдены", zh: "未找到键盘", ko: "키보드를 찾을 수 없습니다" },

  // ── Keyboard of the Day ──
  "kotd.title": { en: "Keyboard of the Day", ru: "Клавиатура дня", zh: "今日键盘", ko: "오늘의 키보드" },
  "kotd.subtitle": { en: "Let fate choose your daily driver", ru: "Пусть судьба выберет твою борду на сегодня", zh: "让命运决定你今天用哪把", ko: "오늘의 데일리 키보드는 운명에 맡기세요" },
  "kotd.dailyPick": { en: "Daily Pick", ru: "Выбор дня", zh: "每日推荐", ko: "오늘의 추천" },
  "kotd.random": { en: "Random", ru: "Случайная", zh: "随机", ko: "랜덤" },
  "kotd.keycaps": { en: "Keycaps", ru: "Кейкапы", zh: "键帽", ko: "키캡" },
  "kotd.switches": { en: "Switches", ru: "Свитчи", zh: "轴体", ko: "스위치" },
  "kotd.useThisBoard": { en: "Use This Board Today", ru: "Использовать сегодня", zh: "今天就用这把", ko: "오늘 이 키보드 사용" },
  "kotd.hitRandom": { en: "Hit Random to pick a board", ru: "Нажми «Случайная» для выбора", zh: "点击「随机」抽一把键盘", ko: "「랜덤」을 눌러 키보드를 뽑으세요" },
  "kotd.changesDaily": { en: "Changes daily at midnight. Same pick for everyone today.", ru: "Меняется ежедневно в полночь. Одинаковый выбор для всех.", zh: "每天午夜更新，今天所有人看到的都一样。", ko: "매일 자정에 바뀌며, 오늘은 모두에게 같은 키보드가 선택됩니다." },

  // ── Stats ──
  "stats.title": { en: "Collection Stats", ru: "Статистика коллекции", zh: "收藏统计", ko: "컬렉션 통계" },
  "stats.subtitle": { en: "Your keyboard journey in numbers", ru: "Твоё клавиатурное путешествие в цифрах", zh: "用数字回顾你的键盘之旅", ko: "숫자로 보는 나의 키보드 여정" },
  "stats.daysInHobby": { en: "Days in Hobby", ru: "Дней в хобби", zh: "入坑天数", ko: "입문 후 일수" },
  "stats.keyboards": { en: "Keyboards", ru: "Клавиатуры", zh: "键盘", ko: "키보드" },
  "stats.gmkSets": { en: "GMK Sets", ru: "GMK наборы", zh: "GMK 键帽", ko: "GMK 키캡" },
  "stats.switches": { en: "Switches", ru: "Свитчи", zh: "轴体", ko: "스위치" },
  "stats.layoutDist": { en: "Layout Distribution", ru: "Распределение по формату", zh: "配列分布", ko: "배열 분포" },
  "stats.keycapStatus": { en: "Keycap Status", ru: "Статус кейкапов", zh: "键帽状态", ko: "키캡 상태" },
  "stats.onKeyboard": { en: "On Keyboard", ru: "На борде", zh: "在用", ko: "장착 중" },
  "stats.inBox": { en: "In Box", ru: "В коробке", zh: "在盒", ko: "보관 중" },
  "stats.groupBuy": { en: "Group Buy", ru: "Групбай", zh: "团购", ko: "공구" },
  "stats.topSwitchBrands": { en: "Top Switch Brands", ru: "Топ брендов свитчей", zh: "热门轴体品牌", ko: "인기 스위치 브랜드" },
  "stats.keyboardColors": { en: "Keyboard Colors", ru: "Цвета клавиатур", zh: "键盘配色", ko: "키보드 색상" },
  "stats.allGmkSets": { en: "All GMK Sets", ru: "Все GMK наборы", zh: "全部 GMK 键帽", ko: "전체 GMK 키캡" },
  "stats.switchInventory": { en: "Switch Inventory", ru: "Инвентарь свитчей", zh: "轴体库存", ko: "스위치 보유 현황" },
  "stats.active": { en: "Active", ru: "Активен", zh: "在用", ko: "장착 중" },
  "stats.inBoxBadge": { en: "In Box", ru: "В коробке", zh: "在盒", ko: "보관 중" },
  "stats.gbBadge": { en: "GB", ru: "ГБ", zh: "团购", ko: "공구" },
  "stats.inUseBadge": { en: "In Use", ru: "На борде", zh: "在用", ko: "사용 중" },

  // ── Gallery ──
  "gallery.close": { en: "Close", ru: "Закрыть", zh: "关闭", ko: "닫기" },
  "gallery.prev": { en: "Previous photo", ru: "Предыдущее фото", zh: "上一张", ko: "이전 사진" },
  "gallery.next": { en: "Next photo", ru: "Следующее фото", zh: "下一张", ko: "다음 사진" },
  "gallery.photo": { en: "photo", ru: "фото", zh: "照片", ko: "사진" },
  "gallery.photos": { en: "photos", ru: "фото", zh: "照片", ko: "사진" },

  // ── Templated counts ──
  "dash.kbSub": { en: "{built} built · {gb} GB", ru: "{built} собрано · {gb} ГБ", zh: "已组装 {built} · 团购中 {gb}", ko: "조립 {built} · 공구 {gb}" },
  "dash.kcSub": { en: "{on} on board · {box} in box", ru: "{on} на борде · {box} в коробке", zh: "在用 {on} · 在盒 {box}", ko: "장착 {on} · 보관 {box}" },
  "dash.swSub": { en: "{n} brands", ru: "{n} брендов", zh: "{n} 个品牌", ko: "브랜드 {n}개" },
  "coll.count": { en: "{n} keyboards", ru: "{n} клавиатур", zh: "共 {n} 把键盘", ko: "키보드 {n}대" },
  "coll.usedOn": { en: "Used {date}", ru: "Исп. {date}", zh: "上次使用：{date}", ko: "최근 사용: {date}" },

  // ── Common / toasts ──
  "toast.marked": { en: "✅ Marked!", ru: "✅ Отмечено!", zh: "✅ 已记录！", ko: "✅ 기록 완료!" },
  "toast.kbToday": { en: "Keyboard is your board today", ru: "Клавиатура используется сегодня", zh: "今天就用这把键盘", ko: "오늘은 이 키보드를 사용합니다" },
  "toast.namedToday": { en: "{name} is your board today", ru: "{name} используется сегодня", zh: "今天使用 {name}", ko: "오늘은 {name}을(를) 사용합니다" },
  "dash.used": { en: "Used", ru: "Отмечено", zh: "已记录", ko: "기록됨" },
  "kotd.usedToday": { en: "Used Today", ru: "Используется сегодня", zh: "今天在用", ko: "오늘 사용 중" },

  // ── Plurals (board count) ──
  "plural.boards.one": { en: "{n} board", ru: "{n} борда", zh: "{n} 把", ko: "{n}대" },
  "plural.boards.few": { en: "{n} boards", ru: "{n} борды", zh: "{n} 把", ko: "{n}대" },
  "plural.boards.many": { en: "{n} boards", ru: "{n} борд", zh: "{n} 把", ko: "{n}대" },
  "plural.boards.other": { en: "{n} boards", ru: "{n} борды", zh: "{n} 把", ko: "{n}대" },

  // ── Not found ──
  "nf.title": { en: "404 Page Not Found", ru: "404 — страница не найдена", zh: "404 页面未找到", ko: "404 페이지를 찾을 수 없습니다" },
  "nf.desc": { en: "This page doesn't exist.", ru: "Такой страницы не существует.", zh: "该页面不存在。", ko: "존재하지 않는 페이지입니다." },
  "nf.back": { en: "Back to dashboard", ru: "На дашборд", zh: "返回仪表盘", ko: "대시보드로 돌아가기" },

  // ── A11y / chrome ──
  "a11y.lightMode": { en: "Switch to light mode", ru: "Светлая тема", zh: "切换到浅色模式", ko: "라이트 모드로 전환" },
  "a11y.darkMode": { en: "Switch to dark mode", ru: "Тёмная тема", zh: "切换到深色模式", ko: "다크 모드로 전환" },
  "a11y.openMenu": { en: "Open menu", ru: "Открыть меню", zh: "打开菜单", ko: "메뉴 열기" },
  "a11y.closeMenu": { en: "Close menu", ru: "Закрыть меню", zh: "关闭菜单", ko: "메뉴 닫기" },
  "a11y.scrollTop": { en: "Scroll to top", ru: "Наверх", zh: "回到顶部", ko: "맨 위로" },
  "a11y.language": { en: "Language", ru: "Язык", zh: "语言", ko: "언어" },

} satisfies Record<string, { en: string; ru: string; zh: string; ko: string }>;

type TranslationKey = keyof typeof translations;
type PluralBase = "boards";

interface I18nContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
  /** Pluralized string; zh/ko have no plural forms (always "other"). */
  tp: (base: PluralBase, n: number) => string;
  formatNumber: (n: number) => string;
  formatDate: (iso: string) => string;
}

const I18nContext = createContext<I18nContextType | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    try {
      const saved = localStorage.getItem("keebtracker-locale");
      if (isLocale(saved)) return saved;
    } catch {}
    // Default to Russian since it's a Russian user's site
    return "ru";
  });

  useEffect(() => {
    document.documentElement.lang = HTML_LANG[locale];
  }, [locale]);

  const setLocale = useCallback((newLocale: Locale) => {
    if (!isLocale(newLocale)) return;
    setLocaleState(newLocale);
    try {
      localStorage.setItem("keebtracker-locale", newLocale);
    } catch {}
  }, []);

  const t = useCallback(
    (key: TranslationKey, params?: Record<string, string | number>) => {
      const entry = translations[key] as Partial<Record<Locale, string>> | undefined;
      if (!entry) return key;
      let text = entry[locale] || entry.en || key;
      if (params) {
        for (const [k, v] of Object.entries(params)) {
          text = text.split(`{${k}}`).join(String(v));
        }
      }
      return text;
    },
    [locale]
  );

  const tp = useCallback(
    (base: PluralBase, n: number) => {
      let cat = "other";
      if (locale === "ru" || locale === "en") {
        try {
          cat = new Intl.PluralRules(HTML_LANG[locale]).select(n);
        } catch {}
      }
      const key = `plural.${base}.${cat}` as TranslationKey;
      const k = (key in translations ? key : `plural.${base}.other`) as TranslationKey;
      return t(k, { n });
    },
    [locale, t]
  );

  const formatNumber = useCallback(
    (n: number) => {
      try {
        return new Intl.NumberFormat(HTML_LANG[locale]).format(n);
      } catch {
        return String(n);
      }
    },
    [locale]
  );

  const formatDate = useCallback(
    (iso: string) => {
      const d = new Date(iso);
      if (isNaN(d.getTime())) return iso;
      try {
        return new Intl.DateTimeFormat(HTML_LANG[locale], { year: "numeric", month: "short", day: "numeric" }).format(d);
      } catch {
        return iso;
      }
    },
    [locale]
  );

  const value = useMemo(
    () => ({ locale, setLocale, t, tp, formatNumber, formatDate }),
    [locale, setLocale, t, tp, formatNumber, formatDate]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
